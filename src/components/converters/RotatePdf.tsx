import React, { useEffect, useRef, useState } from 'react';
import { Upload, RotateCw, RotateCcw, Download } from 'lucide-react';
import ToolFrame from './ToolFrame';
import type { Lang } from '../../data/tools';

const TXT: Record<Lang, {
  select: string;
  hint: string;
  rotateRight: string;
  rotateLeft: string;
  flip: string;
  apply: string;
  working: string;
  download: string;
}> = {
  en: {
    select: 'Select PDF file',
    hint: 'Rotate all PDF pages permanently in your browser',
    rotateRight: '+90° Right',
    rotateLeft: '-90° Left',
    flip: '180° Flip',
    apply: 'Rotate & Save PDF',
    working: 'Rotating...',
    download: 'Download Rotated PDF',
  },
  fr: {
    select: 'Choisir un PDF',
    hint: 'Pivotez toutes les pages du PDF localement',
    rotateRight: '+90° Droite',
    rotateLeft: '-90° Gauche',
    flip: '180°',
    apply: 'Pivoter et enregistrer',
    working: 'Rotation...',
    download: 'Télécharger le PDF',
  },
  ar: {
    select: 'اختر ملف PDF',
    hint: 'تدوير جميع صفحات PDF وحفظها محلياً',
    rotateRight: '90° يمين',
    rotateLeft: '90° يسار',
    flip: 'قلب 180°',
    apply: 'تدوير وحفظ PDF',
    working: 'جاري التدوير...',
    download: 'تنزيل PDF المدور',
  },
  ru: {
    select: 'Выбрать PDF файл',
    hint: 'Поверните все страницы PDF локально в браузере',
    rotateRight: '+90° Вправо',
    rotateLeft: '-90° Влево',
    flip: '180°',
    apply: 'Повернуть и скачать',
    working: 'Обработка...',
    download: 'Скачать PDF',
  },
};

export default function RotatePdf({ lang = 'en' }: { lang?: Lang }) {
  const t = TXT[lang] ?? TXT.en;
  const previewRef = useRef<HTMLCanvasElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [angle, setAngle] = useState(90);
  const [pageCount, setPageCount] = useState(0);
  const [busy, setBusy] = useState(false);
  const [outUrl, setOutUrl] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!file || !previewRef.current) return;
    (async () => {
      try {
        const pdfjsLib = await import('pdfjs-dist');
        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
        const doc = await pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
        setPageCount(doc.numPages);
        const page = await doc.getPage(1);
        const vp = page.getViewport({ scale: 0.55 });
        const canvas = previewRef.current!;
        canvas.width = vp.width;
        canvas.height = vp.height;
        await page.render({ canvasContext: canvas.getContext('2d')!, viewport: vp, canvas } as any).promise;
      } catch {
        setError('Could not preview PDF.');
      }
    })();
  }, [file]);

  async function saveRotated() {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const { PDFDocument, degrees } = await import('pdf-lib');
      const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
      doc.getPages().forEach((p) => {
        const curr = p.getRotation().angle;
        p.setRotation(degrees((curr + angle + 360) % 360));
      });
      const bytes = await doc.save();
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
      setOutUrl(URL.createObjectURL(blob));
    } catch {
      setError('Rotation failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <ToolFrame engineLabel="pdf-rotate.local" accent="rose" lang={lang}>
      <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-300 bg-zinc-50/70 hover:border-rose-400 hover:bg-rose-50/30 py-10 px-4 cursor-pointer transition">
        <div className="w-11 h-11 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mb-3">
          <Upload className="w-5 h-5" />
        </div>
        <span className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium rounded-lg mb-2 transition">
          {t.select}
        </span>
        <span className="text-xs text-zinc-500 text-center">
          {file ? `${file.name} (${pageCount} pages)` : t.hint}
        </span>
        <input
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.[0]) {
              setFile(e.target.files[0]);
              setOutUrl('');
              setError('');
            }
          }}
        />
      </label>

      {file && (
        <div className="mt-5 pt-5 border-t border-zinc-100 space-y-5">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => { setAngle((a) => (a + 90) % 360); setOutUrl(''); }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-zinc-100 hover:bg-zinc-200 rounded-lg cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5" /> {t.rotateRight}
            </button>
            <button
              type="button"
              onClick={() => { setAngle((a) => (a + 270) % 360); setOutUrl(''); }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-zinc-100 hover:bg-zinc-200 rounded-lg cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> {t.rotateLeft}
            </button>
            <button
              type="button"
              onClick={() => { setAngle((a) => (a + 180) % 360); setOutUrl(''); }}
              className="px-3 py-1.5 text-xs font-medium bg-zinc-100 hover:bg-zinc-200 rounded-lg cursor-pointer"
            >
              {t.flip}
            </button>
            <span className="font-mono text-xs text-rose-600 self-center ms-2">{angle}°</span>
          </div>

          <div className="bg-zinc-100 rounded-xl p-6 flex items-center justify-center overflow-hidden min-h-[220px]">
            <canvas
              ref={previewRef}
              className="bg-white shadow-md rounded transition-transform duration-200 max-h-52 w-auto"
              style={{ transform: `rotate(${angle}deg)` }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={saveRotated}
              className="px-5 py-2.5 bg-zinc-900 text-white text-sm font-medium rounded-lg hover:bg-zinc-800 cursor-pointer transition"
            >
              {busy ? t.working : t.apply}
            </button>
            {outUrl && (
              <a
                href={outUrl}
                download={`rotated-${file.name}`}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 transition"
              >
                <Download className="w-4 h-4" /> {t.download}
              </a>
            )}
          </div>
        </div>
      )}

      {error && <p className="mt-3 text-xs text-rose-600">{error}</p>}
    </ToolFrame>
  );
}