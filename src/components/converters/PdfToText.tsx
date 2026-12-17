import React, { useState } from 'react';
import { FileText, Copy, Download, Check } from 'lucide-react';
import ToolFrame from './ToolFrame';
import type { Lang } from '../../data/tools';

const TXT: Record<Lang, {
  select: string;
  hint: string;
  extract: string;
  working: string;
  copy: string;
  copied: string;
  download: string;
  emptyWarn: string;
}> = {
  en: {
    select: 'Select PDF file',
    hint: 'Extract all text from digital PDFs into clean .txt in under 1 second',
    extract: 'Extract Text',
    working: 'Extracting...',
    copy: 'Copy Text',
    copied: 'Copied!',
    download: 'Download .txt',
    emptyWarn: 'No selectable text found. If this is a scanned PDF, try our OCR Scanner tool.',
  },
  fr: {
    select: 'Choisir un PDF',
    hint: 'Extrayez tout le texte d’un PDF en fichier .txt en moins d’1 seconde',
    extract: 'Extraire le texte',
    working: 'Extraction...',
    copy: 'Copier',
    copied: 'Copié !',
    download: 'Télécharger .txt',
    emptyWarn: 'Aucun texte détecté. Si c’est un PDF scanné, utilisez notre outil OCR.',
  },
  ar: {
    select: 'اختر ملف PDF',
    hint: 'استخراج النصوص من ملفات PDF إلى ملف نصي .txt في أقل من ثانية',
    extract: 'استخراج النص',
    working: 'جاري الاستخراج...',
    copy: 'نسخ النص',
    copied: 'تم النسخ!',
    download: 'تنزيل .txt',
    emptyWarn: 'لم يتم العثور على نص قابل للنسخ. إذا كان الملف صورة ممسوحة استخدم أداة OCR.',
  },
  ru: {
    select: 'Выбрать PDF файл',
    hint: 'Извлеките весь текст из PDF в .txt меньше чем за 1 секунду',
    extract: 'Извлечь текст',
    working: 'Извлечение...',
    copy: 'Копировать',
    copied: 'Скопировано!',
    download: 'Скачать .txt',
    emptyWarn: 'Текст не найден. Если это скан, используйте наш OCR сканер.',
  },
};

export function groupItemsToLines(items: any[]): string[] {
  const rows: { y: number; cells: { x: number; str: string }[] }[] = [];
  for (const item of items) {
    if (!item.str || !item.str.trim()) continue;
    const x = item.transform?.[4] ?? 0;
    const y = item.transform?.[5] ?? 0;
    const row = rows.find((r) => Math.abs(r.y - y) <= 4);
    if (row) {
      row.cells.push({ x, str: item.str });
    } else {
      rows.push({ y, cells: [{ x, str: item.str }] });
    }
  }
  rows.sort((a, b) => b.y - a.y);
  return rows.map((r) =>
    r.cells
      .sort((a, b) => a.x - b.x)
      .map((c) => c.str.trim())
      .join(' ')
  );
}

export default function PdfToText({ lang = 'en' }: { lang?: Lang }) {
  const t = TXT[lang] ?? TXT.en;
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);
  const [warn, setWarn] = useState('');

  async function extract() {
    if (!file) return;
    setBusy(true);
    setWarn('');
    setText('');

    try {
      const pdfjsLib = await import('pdfjs-dist');
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
      const doc = await pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;

      const pageTexts: string[] = [];
      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i);
        const content = await page.getTextContent();
        const lines = groupItemsToLines(content.items as any[]);
        if (lines.length) pageTexts.push(lines.join('\n'));
      }

      const result = pageTexts.join('\n\n---\n\n').trim();
      if (!result) setWarn(t.emptyWarn);
      setText(result);
    } catch {
      setWarn('Could not read PDF.');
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
    a.download = `${file?.name.replace(/\.[^/.]+$/, '') || 'document'}.txt`;
    a.click();
  }

  return (
    <ToolFrame engineLabel="pdf-to-text.local" accent="rose" lang={lang}>
      <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-300 bg-zinc-50/70 hover:border-rose-400 hover:bg-rose-50/30 py-10 px-4 cursor-pointer transition">
        <div className="w-11 h-11 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mb-3">
          <FileText className="w-5 h-5" />
        </div>
        <span className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium rounded-lg mb-2 transition">
          {t.select}
        </span>
        <span className="text-xs text-zinc-500 text-center">{file ? file.name : t.hint}</span>
        <input
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.[0]) { setFile(e.target.files[0]); setText(''); setWarn(''); }
          }}
        />
      </label>

      {file && (
        <div className="mt-5 space-y-4">
          <button
            type="button"
            disabled={busy}
            onClick={extract}
            className="px-5 py-2.5 bg-zinc-900 text-white text-sm font-medium rounded-lg hover:bg-zinc-800 disabled:opacity-40 cursor-pointer transition"
          >
            {busy ? t.working : t.extract}
          </button>

          {warn && <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3">{warn}</p>}

          {text && (
            <div className="space-y-3">
              <textarea
                rows={9}
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="w-full p-3 text-sm font-mono bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:border-rose-500"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={copyOut}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-zinc-900 text-white text-xs font-medium rounded-lg cursor-pointer"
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
                  {t.download}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </ToolFrame>
  );
}