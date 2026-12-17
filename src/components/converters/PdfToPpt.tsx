import React, { useState } from 'react';
import { Upload, Download } from 'lucide-react';
import ToolFrame from './ToolFrame';
import type { Lang } from '../../data/tools';

const TXT: Record<Lang, {
  select: string;
  hint: string;
  convert: string;
  working: string;
  download: string;
}> = {
  en: {
    select: 'Select PDF file',
    hint: 'Turn every PDF page into a crisp PowerPoint (.pptx) slide locally',
    convert: 'Convert to PowerPoint (.pptx)',
    working: 'Creating slides...',
    download: 'Download PowerPoint (.pptx)',
  },
  fr: {
    select: 'Choisir un PDF',
    hint: 'Transformez chaque page PDF en diapositive PowerPoint (.pptx) localement',
    convert: 'Convertir en PowerPoint (.pptx)',
    working: 'Création des diapositives...',
    download: 'Télécharger PowerPoint (.pptx)',
  },
  ar: {
    select: 'اختر ملف PDF',
    hint: 'تحويل صفحات PDF إلى شرائح عرض PowerPoint (.pptx) محلياً',
    convert: 'تحويل إلى PowerPoint',
    working: 'جاري إنشاء الشرائح...',
    download: 'تنزيل PowerPoint (.pptx)',
  },
  ru: {
    select: 'Выбрать PDF файл',
    hint: 'Превратите страницы PDF в презентацию PowerPoint (.pptx) локально',
    convert: 'Конвертировать в PPTX',
    working: 'Создание слайдов...',
    download: 'Скачать PowerPoint (.pptx)',
  },
};

export default function PdfToPpt({ lang = 'en' }: { lang?: Lang }) {
  const t = TXT[lang] ?? TXT.en;
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [outUrl, setOutUrl] = useState('');
  const [outKB, setOutKB] = useState(0);
  const [error, setError] = useState('');

  async function convert() {
    if (!file) return;
    setBusy(true);
    setError('');
    setOutUrl('');

    try {
      const pdfjsLib = await import('pdfjs-dist');
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
      const src = await pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;

      const PptxGenJS = (await import('pptxgenjs')).default;
      const pres = new PptxGenJS();

      const firstPage = await src.getPage(1);
      const firstVp = firstPage.getViewport({ scale: 1 });
      const slideW = Math.min(20, Math.max(4, firstVp.width / 72));
      const slideH = Math.min(20, Math.max(4, firstVp.height / 72));
      pres.defineLayout({ name: 'PDF_MATCH', width: slideW, height: slideH });
      pres.layout = 'PDF_MATCH';

      for (let i = 1; i <= src.numPages; i++) {
        setProgress(`${i} / ${src.numPages}`);
        const page = await src.getPage(i);
        const vp = page.getViewport({ scale: 2.0 });
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(vp.width);
        canvas.height = Math.round(vp.height);
        const ctx = canvas.getContext('2d', { alpha: false })!;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport: vp, canvas } as any).promise;

        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        const slide = pres.addSlide();
        slide.addImage({ data: dataUrl, x: 0, y: 0, w: '100%', h: '100%' });
        canvas.width = 1;
        canvas.height = 1;
      }

      const blob = (await pres.write({ outputType: 'blob' })) as Blob;
      setOutUrl(URL.createObjectURL(blob));
      setOutKB(Math.max(1, Math.round(blob.size / 1024)));
      setProgress('');
    } catch {
      setError('Could not convert PDF to PowerPoint.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <ToolFrame engineLabel="pdf-to-pptx.local" accent="orange" lang={lang}>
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
            if (e.target.files?.[0]) { setFile(e.target.files[0]); setOutUrl(''); setError(''); }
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

          {outUrl && (
            <a
              href={outUrl}
              download={`${file.name.replace(/\.[^/.]+$/, '')}.pptx`}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition"
            >
              <Download className="w-4 h-4" />
              {t.download} ({outKB} KB)
            </a>
          )}
        </div>
      )}

      {error && <p className="mt-3 text-xs text-rose-600">{error}</p>}
    </ToolFrame>
  );
}