import React, { useState } from 'react';
import { Upload, Download, Archive } from 'lucide-react';
import ToolFrame from './ToolFrame';
import type { Lang } from '../../data/tools';

interface PageImg {
  name: string;
  url: string;
  blob: Blob;
  sizeKB: number;
}

const TXT: Record<Lang, {
  select: string;
  hint: string;
  format: string;
  quality: string;
  convert: string;
  working: string;
  downloadAll: string;
  download: string;
}> = {
  en: {
    select: 'Select PDF file',
    hint: 'Turn every PDF page into crisp JPG or PNG images locally',
    format: 'Output',
    quality: 'Quality',
    convert: 'Convert Pages',
    working: 'Rendering...',
    downloadAll: 'Download All (.zip)',
    download: 'Download',
  },
  fr: {
    select: 'Choisir un PDF',
    hint: 'Convertissez chaque page PDF en image JPG ou PNG localement',
    format: 'Format',
    quality: 'Qualité',
    convert: 'Convertir les pages',
    working: 'Conversion...',
    downloadAll: 'Tout télécharger (.zip)',
    download: 'Télécharger',
  },
  ar: {
    select: 'اختر ملف PDF',
    hint: 'تحويل كل صفحة PDF إلى صورة JPG أو PNG عالية الدقة محلياً',
    format: 'الصيغة',
    quality: 'الجودة',
    convert: 'تحويل الصفحات',
    working: 'جاري التحويل...',
    downloadAll: 'تنزيل الكل (.zip)',
    download: 'تنزيل',
  },
  ru: {
    select: 'Выбрать PDF файл',
    hint: 'Конвертируйте каждую страницу PDF в JPG или PNG локально',
    format: 'Формат',
    quality: 'Качество',
    convert: 'Конвертировать',
    working: 'Обработка...',
    downloadAll: 'Скачать всё (.zip)',
    download: 'Скачать',
  },
};

export default function PdfToImages({ lang = 'en' }: { lang?: Lang }) {
  const t = TXT[lang] ?? TXT.en;
  const [file, setFile] = useState<File | null>(null);
  const [mime, setMime] = useState<'image/jpeg' | 'image/png'>('image/jpeg');
  const [quality, setQuality] = useState(0.9);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [pages, setPages] = useState<PageImg[]>([]);
  const [error, setError] = useState('');

  async function convert() {
    if (!file) return;
    setBusy(true);
    setError('');
    pages.forEach((p) => URL.revokeObjectURL(p.url));
    setPages([]);

    try {
      const pdfjsLib = await import('pdfjs-dist');
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
      const doc = await pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;

      const ext = mime === 'image/png' ? 'png' : 'jpg';
      const base = file.name.replace(/\.[^/.]+$/, '');
      const out: PageImg[] = [];

      for (let i = 1; i <= doc.numPages; i++) {
        setProgress(`${i} / ${doc.numPages}`);
        const page = await doc.getPage(i);
        const vp = page.getViewport({ scale: 2.0 });
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(vp.width);
        canvas.height = Math.round(vp.height);
        const ctx = canvas.getContext('2d', { alpha: false })!;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport: vp, canvas } as any).promise;

        const blob = await new Promise<Blob>((res) => canvas.toBlob((b) => res(b!), mime, quality));
        out.push({
          name: `${base}-page-${i}.${ext}`,
          url: URL.createObjectURL(blob),
          blob,
          sizeKB: Math.max(1, Math.round(blob.size / 1024)),
        });
        canvas.width = 1;
        canvas.height = 1;
      }

      setPages(out);
      setProgress('');
    } catch {
      setError('Could not render PDF pages. Make sure the file is not password-protected.');
    } finally {
      setBusy(false);
    }
  }

  async function downloadZip() {
    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();
    pages.forEach((p) => zip.file(p.name, p.blob));
    const blob = await zip.generateAsync({ type: 'blob' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${file?.name.replace(/\.[^/.]+$/, '') || 'pdf'}-images.zip`;
    a.click();
  }

  return (
    <ToolFrame engineLabel="pdf-to-images.local" accent="orange" lang={lang}>
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-5 border-b border-zinc-100">
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">{t.format}</span>
          <div className="inline-flex bg-zinc-100 p-1 rounded-lg border border-zinc-200/80">
            {([
              ['image/jpeg', 'JPG'],
              ['image/png', 'PNG'],
            ] as const).map(([m, label]) => (
              <button
                key={m}
                type="button"
                onClick={() => setMime(m)}
                className={`px-3.5 py-1 text-xs font-semibold rounded-md cursor-pointer transition ${
                  mime === m ? 'bg-orange-600 text-white' : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {mime === 'image/jpeg' && (
          <label className="flex items-center gap-3 text-xs font-medium text-zinc-600">
            <span>{t.quality}</span>
            <input
              type="range"
              min="0.4"
              max="1"
              step="0.05"
              value={quality}
              onChange={(e) => setQuality(parseFloat(e.target.value))}
              className="w-24 accent-orange-600 cursor-pointer"
            />
            <span className="font-mono text-zinc-900 w-9 text-end">{Math.round(quality * 100)}%</span>
          </label>
        )}
      </div>

      <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-300 bg-zinc-50/70 hover:border-orange-400 hover:bg-orange-50/30 py-10 px-4 cursor-pointer transition">
        <div className="w-11 h-11 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center mb-3">
          <Upload className="w-5 h-5" />
        </div>
        <span className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium rounded-lg mb-2 transition">
          {t.select}
        </span>
        <span className="text-xs text-zinc-500 text-center">{file ? file.name : t.hint}</span>
        <input
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.[0]) { setFile(e.target.files[0]); setPages([]); setError(''); }
          }}
        />
      </label>

      {file && (
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={convert}
            className="px-5 py-2.5 bg-zinc-900 text-white text-sm font-medium rounded-lg hover:bg-zinc-800 disabled:opacity-40 cursor-pointer transition"
          >
            {busy ? `${t.working} ${progress}` : t.convert}
          </button>

          {pages.length > 1 && (
            <button
              type="button"
              onClick={downloadZip}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg cursor-pointer transition"
            >
              <Archive className="w-4 h-4" />
              {t.downloadAll}
            </button>
          )}
        </div>
      )}

      {pages.length > 0 && (
        <ul className="mt-5 divide-y divide-zinc-100 border border-zinc-200 rounded-lg overflow-hidden">
          {pages.map((p, i) => (
            <li key={i} className="flex items-center justify-between px-3.5 py-2.5 bg-white text-sm">
              <div className="flex items-center gap-3 min-w-0 pe-3">
                <span className="font-medium text-zinc-900 truncate">{p.name}</span>
                <span className="font-mono text-xs text-zinc-400 shrink-0">{p.sizeKB} KB</span>
              </div>
              <a
                href={p.url}
                download={p.name}
                className="inline-flex items-center gap-1 px-3 py-1 text-xs font-medium text-orange-700 bg-orange-50 border border-orange-200 rounded-md shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                {t.download}
              </a>
            </li>
          ))}
        </ul>
      )}

      {error && <p className="mt-3 text-xs text-rose-600">{error}</p>}
    </ToolFrame>
  );
}