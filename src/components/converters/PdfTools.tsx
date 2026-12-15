import React, { useState } from 'react';
import { Upload, ArrowUp, ArrowDown, X, Download } from 'lucide-react';
import ToolFrame from './ToolFrame';
import type { Lang } from '../../data/tools';
import { getUi } from '../../data/ui';

interface Props {
  mode: 'merge' | 'images-to-pdf';
  lang?: Lang;
}

export default function PdfTools({ mode, lang = 'en' }: Props) {
  const [files, setFiles] = useState<File[]>([]);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [outputUrl, setOutputUrl] = useState('');
  const [outputSizeKB, setOutputSizeKB] = useState(0);
  const t = getUi(lang);

  function addFiles(incoming: FileList | null) {
    if (!incoming) return;
    setError('');
    setOutputUrl('');
    setFiles((prev) => [...prev, ...Array.from(incoming)]);
  }

  function moveFile(index: number, dir: -1 | 1) {
    const next = [...files];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setFiles(next);
  }

  function removeFile(index: number) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setOutputUrl('');
  }

  async function processPdf() {
    if (files.length === 0) return;
    setProcessing(true);
    setError('');

    try {
      const { PDFDocument } = await import('pdf-lib');
      const finalPdf = await PDFDocument.create();

      if (mode === 'merge') {
        for (const file of files) {
          const buffer = await file.arrayBuffer();
          const doc = await PDFDocument.load(buffer);
          const copiedPages = await finalPdf.copyPages(doc, doc.getPageIndices());
          copiedPages.forEach((p) => finalPdf.addPage(p));
        }
      } else {
        for (const file of files) {
          let embedded;
          if (file.type === 'image/jpeg') {
            embedded = await finalPdf.embedJpg(await file.arrayBuffer());
          } else if (file.type === 'image/png') {
            embedded = await finalPdf.embedPng(await file.arrayBuffer());
          } else {
            const bmp = await createImageBitmap(file);
            const canvas = document.createElement('canvas');
            canvas.width = bmp.width;
            canvas.height = bmp.height;
            canvas.getContext('2d')!.drawImage(bmp, 0, 0);
            const pngBlob = await new Promise<Blob>((res) =>
              canvas.toBlob((b) => res(b!), 'image/png')
            );
            embedded = await finalPdf.embedPng(await pngBlob.arrayBuffer());
          }
          const page = finalPdf.addPage([embedded.width, embedded.height]);
          page.drawImage(embedded, {
            x: 0,
            y: 0,
            width: embedded.width,
            height: embedded.height,
          });
        }
      }

      const bytes = await finalPdf.save();
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
      setOutputUrl(URL.createObjectURL(blob));
      setOutputSizeKB(Math.max(1, Math.round(blob.size / 1024)));
    } catch {
      setError('Could not process one of the files. Make sure it is not password-protected.');
    } finally {
      setProcessing(false);
    }
  }

  const accept = mode === 'merge' ? 'application/pdf,.pdf' : 'image/jpeg,image/png,image/webp';

  return (
    <ToolFrame engineLabel="pdf-lib.local" accent="rose" lang={lang}>
      <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-300 bg-zinc-50/70 hover:border-rose-400 hover:bg-rose-50/30 py-11 px-4 cursor-pointer transition">
        <div className="w-11 h-11 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mb-3">
          <Upload className="w-5 h-5" />
        </div>
        <span className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium rounded-lg mb-2 transition">
          {mode === 'merge' ? t.addPdfs : t.addImages}
        </span>
        <span className="text-xs text-zinc-500 text-center">
          {mode === 'merge' ? t.dropPdfsHint : t.dropImgsHint}
        </span>
        <input
          type="file"
          multiple
          accept={accept}
          className="hidden"
          onChange={(e) => addFiles(e.target.files)}
        />
      </label>

      {files.length > 0 && (
        <div className="mt-5">
          <ul className="divide-y divide-zinc-100 border border-zinc-200 rounded-lg overflow-hidden mb-4">
            {files.map((file, idx) => (
              <li
                key={`${file.name}-${idx}`}
                className="flex items-center justify-between px-3.5 py-2.5 bg-white text-sm"
              >
                <div className="flex items-center gap-3 min-w-0 pe-3">
                  <span className="font-mono text-xs text-zinc-400 w-5">{idx + 1}.</span>
                  <span className="truncate font-medium text-zinc-900">{file.name}</span>
                  <span className="font-mono text-xs text-zinc-400 shrink-0">
                    {Math.max(1, Math.round(file.size / 1024))} KB
                  </span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => moveFile(idx, -1)}
                    className="p-1.5 text-zinc-600 bg-zinc-100 hover:bg-zinc-200 rounded cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveFile(idx, 1)}
                    className="p-1.5 text-zinc-600 bg-zinc-100 hover:bg-zinc-200 rounded cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeFile(idx)}
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={processing || (mode === 'merge' && files.length < 2)}
              onClick={processPdf}
              className="px-5 py-2.5 bg-zinc-900 text-white text-sm font-medium rounded-lg hover:bg-zinc-800 disabled:opacity-40 cursor-pointer transition"
            >
              {processing
                ? t.buildingPdf
                : mode === 'merge'
                ? `${t.mergeBtn} (${files.length})`
                : `${t.createPdfBtn} (${files.length})`}
            </button>

            {outputUrl && (
              <a
                href={outputUrl}
                download={mode === 'merge' ? 'merged.pdf' : 'images.pdf'}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 transition"
              >
                <Download className="w-4 h-4" />
                {t.downloadPdf} ({outputSizeKB} KB)
              </a>
            )}
          </div>
        </div>
      )}

      {error && <p className="mt-3 text-xs text-rose-600">{error}</p>}
    </ToolFrame>
  );
}