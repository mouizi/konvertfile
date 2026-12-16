import React, { useState } from 'react';
import { ScanText, Copy, Download, Check } from 'lucide-react';
import ToolFrame from './ToolFrame';
import type { Lang } from '../../data/tools';

const TXT: Record<Lang, {
  select: string;
  hint: string;
  docLang: string;
  start: string;
  scanning: string;
  copy: string;
  copied: string;
  downloadTxt: string;
}> = {
  en: {
    select: 'Select scanned PDF or image',
    hint: 'Extract text from scanned PDFs, screenshots, or photos locally',
    docLang: 'Document language',
    start: 'Extract Text (OCR)',
    scanning: 'Scanning...',
    copy: 'Copy Text',
    copied: 'Copied!',
    downloadTxt: 'Download .txt',
  },
  fr: {
    select: 'Choisir un PDF scanné ou image',
    hint: 'Extrayez le texte des PDF scannés ou photos localement',
    docLang: 'Langue du document',
    start: 'Extraire le texte (OCR)',
    scanning: 'Analyse...',
    copy: 'Copier le texte',
    copied: 'Copié !',
    downloadTxt: 'Télécharger .txt',
  },
  ar: {
    select: 'اختر PDF ممسوح ضوئياً أو صورة',
    hint: 'استخراج النصوص من الصور وملفات PDF المصورة محلياً',
    docLang: 'لغة المستند',
    start: 'استخراج النص (OCR)',
    scanning: 'جاري المسح...',
    copy: 'نسخ النص',
    copied: 'تم النسخ!',
    downloadTxt: 'تنزيل .txt',
  },
  ru: {
    select: 'Выбрать скан PDF или фото',
    hint: 'Распознавание текста (OCR) с фото и сканов PDF локально',
    docLang: 'Язык текста',
    start: 'Распознать текст (OCR)',
    scanning: 'Распознавание...',
    copy: 'Копировать текст',
    copied: 'Скопировано!',
    downloadTxt: 'Скачать .txt',
  },
};

const DEFAULT_OCR_LANG: Record<Lang, string> = {
  en: 'eng',
  fr: 'fra',
  ar: 'ara',
  ru: 'rus',
};

export default function OcrPdf({ lang = 'en' }: { lang?: Lang }) {
  const t = TXT[lang] ?? TXT.en;
  const [file, setFile] = useState<File | null>(null);
  const [ocrLang, setOcrLang] = useState(DEFAULT_OCR_LANG[lang] || 'eng');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  async function runOcr() {
    if (!file) return;
    setBusy(true);
    setError('');
    setText('');

    try {
      setStatus('Loading OCR engine...');
      const { createWorker } = await import('tesseract.js');
      const worker = await createWorker(ocrLang);

      if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
        const pdfjsLib = await import('pdfjs-dist');
        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
        const doc = await pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;

        let combined = '';
        for (let i = 1; i <= doc.numPages; i++) {
          setStatus(`${t.scanning} ${i} / ${doc.numPages}`);
          const page = await doc.getPage(i);
          const vp = page.getViewport({ scale: 2.0 });
          const canvas = document.createElement('canvas');
          canvas.width = vp.width;
          canvas.height = vp.height;
          const ctx = canvas.getContext('2d', { alpha: false })!;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport: vp, canvas } as any).promise;

          const ret = await worker.recognize(canvas);
          combined += (i > 1 ? `\n\n--- Page ${i} ---\n\n` : '') + ret.data.text.trim();
          canvas.width = 1;
          canvas.height = 1;
        }
        setText(combined.trim());
      } else {
        setStatus(t.scanning);
        const ret = await worker.recognize(file);
        setText(ret.data.text.trim());
      }

      await worker.terminate();
      setStatus('');
    } catch {
      setError('OCR failed. Try a clearer image or smaller PDF.');
    } finally {
      setBusy(false);
    }
  }

  function copyOut() {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function downloadTxt() {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${file?.name.replace(/\.[^/.]+$/, '') || 'ocr'}-text.txt`;
    a.click();
  }

  return (
    <ToolFrame engineLabel="tesseract-ocr.local" accent="teal" lang={lang}>
      <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-300 bg-zinc-50/70 hover:border-teal-500 hover:bg-teal-50/30 py-10 px-4 cursor-pointer transition">
        <div className="w-11 h-11 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center mb-3">
          <ScanText className="w-5 h-5" />
        </div>
        <span className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium rounded-lg mb-2 transition">
          {t.select}
        </span>
        <span className="text-xs text-zinc-500 text-center">
          {file ? file.name : t.hint}
        </span>
        <input
          type="file"
          accept="application/pdf,.pdf,image/*"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.[0]) { setFile(e.target.files[0]); setText(''); setError(''); }
          }}
        />
      </label>

      {file && (
        <div className="mt-5 pt-5 border-t border-zinc-100 space-y-4">
          <div className="flex flex-wrap items-center gap-4">
            <label className="text-xs font-medium text-zinc-600 flex items-center gap-2">
              <span>{t.docLang}:</span>
              <select
                value={ocrLang}
                onChange={(e) => setOcrLang(e.target.value)}
                className="px-3 py-1.5 text-sm border border-zinc-300 rounded-lg bg-white text-zinc-900"
              >
                <option value="eng">English</option>
                <option value="fra">Français</option>
                <option value="ara">العربية</option>
                <option value="rus">Русский</option>
              </select>
            </label>

            <button
              type="button"
              disabled={busy}
              onClick={runOcr}
              className="px-5 py-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-40 text-white text-sm font-medium rounded-lg cursor-pointer transition"
            >
              {busy ? (status || t.scanning) : t.start}
            </button>
          </div>

          {text && (
            <div className="space-y-3">
              <textarea
                rows={9}
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="w-full p-3 text-sm font-mono bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:border-teal-500"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={copyOut}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-zinc-900 text-white text-xs font-medium rounded-lg hover:bg-zinc-800 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? t.copied : t.copy}
                </button>
                <button
                  type="button"
                  onClick={downloadTxt}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-900 text-xs font-medium rounded-lg cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  {t.downloadTxt}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {error && <p className="mt-3 text-xs text-rose-600">{error}</p>}
    </ToolFrame>
  );
}