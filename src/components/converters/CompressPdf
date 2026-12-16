import React, { useState } from 'react';
import { Upload, Download } from 'lucide-react';
import ToolFrame from './ToolFrame';
import type { Lang } from '../../data/tools';

type Preset = 'balanced' | 'strong' | 'lossless';

const TXT: Record<Lang, {
  select: string;
  hint: string;
  level: string;
  balanced: string;
  strong: string;
  lossless: string;
  compress: string;
  working: string;
  download: string;
}> = {
  en: {
    select: 'Select PDF file',
    hint: 'Reduce PDF size locally — 0 bytes uploaded',
    level: 'Compression',
    balanced: 'Balanced (Recommended)',
    strong: 'Strong (Smallest size)',
    lossless: 'Lossless (Vector)',
    compress: 'Compress PDF',
    working: 'Compressing...',
    download: 'Download Compressed PDF',
  },
  fr: {
    select: 'Choisir un PDF',
    hint: 'Réduisez le poids du PDF localement',
    level: 'Compression',
    balanced: 'Équilibrée (Recommandée)',
    strong: 'Forte (Plus léger)',
    lossless: 'Sans perte',
    compress: 'Compresser le PDF',
    working: 'Compression...',
    download: 'Télécharger le PDF',
  },
  ar: {
    select: 'اختر ملف PDF',
    hint: 'ضغط وتقليل حجم ملف PDF محلياً داخل جهازك',
    level: 'مستوى الضغط',
    balanced: 'متوازن (موصى به)',
    strong: 'قوي (أصغر حجم)',
    lossless: 'بدون فقدان جودة',
    compress: 'ضغط ملف PDF',
    working: 'جاري الضغط...',
    download: 'تنزيل PDF المضغوط',
  },
  ru: {
    select: 'Выбрать PDF файл',
    hint: 'Сжатие PDF локально — без загрузки на сервер',
    level: 'Сжатие',
    balanced: 'Сбалансированное',
    strong: 'Сильное (Мин. размер)',
    lossless: 'Без потерь',
    compress: 'Сжать PDF',
    working: 'Сжатие...',
    download: 'Скачать сжатый PDF',
  },
};

export default function CompressPdf({ lang = 'en' }: { lang?: Lang }) {
  const t = TXT[lang] ?? TXT.en;
  const [file, setFile] = useState<File | null>(null);
  const [preset, setPreset] = useState<Preset>('balanced');
  const [busy, setBusy] = useState(false);
  const [progressText, setProgressText] = useState('');
  const [outUrl, setOutUrl] = useState('');
  const [outKB, setOutKB] = useState(0);
  const [origKB, setOrigKB] = useState(0);
  const [error, setError] = useState('');

  function onPick(files: FileList | null) {
    if (!files || !files[0]) return;
    setFile(files[0]);
    setOrigKB(Math.max(1, Math.round(files[0].size / 1024)));
    setOutUrl('');
    setProgressText('');
    setError('');
  }

  async function compress() {
    if (!file) return;
    setBusy(true);
    setError('');
    setOutUrl('');

    try {
      const { PDFDocument } = await import('pdf-lib');
      const buf = await file.arrayBuffer();

      if (preset === 'lossless') {
        const doc = await PDFDocument.load(buf, { ignoreEncryption: true, updateMetadata: false });
        const bytes = await doc.save({ useObjectStreams: true, addDefaultPage: false });
        const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
        setOutKB(Math.max(1, Math.round(blob.size / 1024)));
        setOutUrl(URL.createObjectURL(blob));
        setProgressText('');
        return;
      }

      const pdfjsLib = await import('pdfjs-dist');
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
      const src = await pdfjsLib.getDocument({ data: new Uint8Array(buf) }).promise;
      const outDoc = await PDFDocument.create();

      const scale = preset === 'strong' ? 0.9 : 1.25;
      const quality = preset === 'strong' ? 0.52 : 0.74;

      for (let i = 1; i <= src.numPages; i++) {
        setProgressText(`${i} / ${src.numPages}`);
        const page = await src.getPage(i);
        const baseVp = page.getViewport({ scale: 1 });
        const vp = page.getViewport({ scale });
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(vp.width));
        canvas.height = Math.max(1, Math.round(vp.height));
        const ctx = canvas.getContext('2d', { alpha: false })!;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport: vp, canvas } as any).promise;

        const jpgBlob = await new Promise<Blob>((res) =>
          canvas.toBlob((b) => res(b!), 'image/jpeg', quality)
        );
        const jpg = await outDoc.embedJpg(await jpgBlob.arrayBuffer());
        const p = outDoc.addPage([baseVp.width, baseVp.height]);
        p.drawImage(jpg, { x: 0, y: 0, width: baseVp.width, height: baseVp.height });
        canvas.width = 1;
        canvas.height = 1;
      }

      const bytes = await outDoc.save({ useObjectStreams: true, addDefaultPage: false });
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
      setOutKB(Math.max(1, Math.round(blob.size / 1024)));
      setOutUrl(URL.createObjectURL(blob));
      setProgressText('');
    } catch {
      setError('Could not compress this PDF. Make sure it is not password-protected.');
    } finally {
      setBusy(false);
    }
  }

  const savedPct = origKB > 0 && outKB > 0 ? Math.round(((origKB - outKB) / origKB) * 100) : 0;

  return (
    <ToolFrame engineLabel="pdf-compress.local" accent="rose" lang={lang}>
      <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-300 bg-zinc-50/70 hover:border-rose-400 hover:bg-rose-50/30 py-10 px-4 cursor-pointer transition">
        <div className="w-11 h-11 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mb-3">
          <Upload className="w-5 h-5" />
        </div>
        <span className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium rounded-lg mb-2 transition">
          {t.select}
        </span>
        <span className="text-xs text-zinc-500 text-center">
          {file ? `${file.name} (${origKB} KB)` : t.hint}
        </span>
        <input type="file" accept="application/pdf,.pdf" className="hidden" onChange={(e) => onPick(e.target.files)} />
      </label>

      {file && (
        <div className="mt-5 pt-5 border-t border-zinc-100 space-y-4">
          <div>
            <span className="block text-xs font-medium text-zinc-500 mb-2">{t.level}</span>
            <div className="flex flex-wrap gap-2">
              {([
                ['balanced', t.balanced],
                ['strong', t.strong],
                ['lossless', t.lossless],
              ] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPreset(id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer transition ${
                    preset === id
                      ? 'bg-rose-600 text-white border-rose-600'
                      : 'bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-50'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={compress}
              className="px-5 py-2.5 bg-zinc-900 text-white text-sm font-medium rounded-lg hover:bg-zinc-800 disabled:opacity-40 cursor-pointer transition"
            >
              {busy ? `${t.working} ${progressText}` : t.compress}
            </button>

            {outUrl && (
              <a
                href={outUrl}
                download={`compressed-${file.name}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 transition"
              >
                <Download className="w-4 h-4" />
                {t.download} ({outKB} KB{savedPct > 0 ? ` · -${savedPct}%` : ''})
              </a>
            )}
          </div>
        </div>
      )}

      {error && <p className="mt-3 text-xs text-rose-600">{error}</p>}
    </ToolFrame>
  );
}