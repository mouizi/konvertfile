import React, { useState } from 'react';
import { Upload, Download } from 'lucide-react';
import ToolFrame from './ToolFrame';
import type { Lang } from '../../data/tools';
import { groupItemsToLines } from './PdfToText';

const TXT: Record<Lang, {
  select: string;
  hint: string;
  convert: string;
  working: string;
  download: string;
}> = {
  en: {
    select: 'Select PDF file',
    hint: 'Convert PDF documents into editable Word (.docx) files locally',
    convert: 'Convert to Word (.docx)',
    working: 'Building .docx...',
    download: 'Download Word (.docx)',
  },
  fr: {
    select: 'Choisir un PDF',
    hint: 'Convertissez vos PDF en document Word (.docx) modifiable localement',
    convert: 'Convertir en Word (.docx)',
    working: 'Création du .docx...',
    download: 'Télécharger Word (.docx)',
  },
  ar: {
    select: 'اختر ملف PDF',
    hint: 'تحويل ملفات PDF إلى مستند وورد (.docx) قابل للتعديل محلياً',
    convert: 'تحويل إلى Word (.docx)',
    working: 'جاري التحويل...',
    download: 'تنزيل ملف Word',
  },
  ru: {
    select: 'Выбрать PDF файл',
    hint: 'Конвертируйте PDF в редактируемый документ Word (.docx) локально',
    convert: 'Конвертировать в Word',
    working: 'Создание .docx...',
    download: 'Скачать Word (.docx)',
  },
};

export default function PdfToWord({ lang = 'en' }: { lang?: Lang }) {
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

      const { Document, Packer, Paragraph, TextRun, ImageRun } = await import('docx');
      const sections: any[] = [];

      for (let i = 1; i <= src.numPages; i++) {
        setProgress(`${i} / ${src.numPages}`);
        const page = await src.getPage(i);
        const content = await page.getTextContent();
        const lines = groupItemsToLines(content.items as any[]);

        const children: any[] = [];
        if (lines.length > 0) {
          for (const line of lines) {
            children.push(
              new Paragraph({
                children: [new TextRun({ text: line, size: 22 })],
                spacing: { after: 120 },
              })
            );
          }
        } else {
          // Fallback for scanned/image-only pages
          const vp = page.getViewport({ scale: 1.6 });
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(vp.width);
          canvas.height = Math.round(vp.height);
          const ctx = canvas.getContext('2d', { alpha: false })!;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport: vp, canvas } as any).promise;

          const pngBlob = await new Promise<Blob>((res) => canvas.toBlob((b) => res(b!), 'image/png'));
          const pngBytes = new Uint8Array(await pngBlob.arrayBuffer());
          const targetW = 560;
          const targetH = Math.round(targetW * (canvas.height / canvas.width));
          children.push(
            new Paragraph({
              children: [
                new ImageRun({
                  type: 'png',
                  data: pngBytes,
                  transformation: { width: targetW, height: targetH },
                }),
              ],
            })
          );
          canvas.width = 1;
          canvas.height = 1;
        }

        sections.push({ children });
      }

      const doc = new Document({ sections });
      const blob = await Packer.toBlob(doc);
      setOutUrl(URL.createObjectURL(blob));
      setOutKB(Math.max(1, Math.round(blob.size / 1024)));
      setProgress('');
    } catch {
      setError('Could not convert PDF to Word. Make sure the file is not password-protected.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <ToolFrame engineLabel="pdf-to-docx.local" accent="rose" lang={lang}>
      <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-300 bg-zinc-50/70 hover:border-rose-400 hover:bg-rose-50/30 py-10 px-4 cursor-pointer transition">
        <div className="w-11 h-11 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mb-3">
          <Upload className="w-5 h-5" />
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
              download={`${file.name.replace(/\.[^/.]+$/, '')}.docx`}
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