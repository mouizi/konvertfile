import React, { useState } from 'react';
import { Upload, Download, Archive } from 'lucide-react';
import ToolFrame from './ToolFrame';
import type { Lang } from '../../data/tools';
import { getUi } from '../../data/ui';

interface ResizedItem {
  name: string;
  url: string;
  blob: Blob;
  dims: string;
  sizeKB: number;
}

export default function ImageResizer({ lang = 'en' }: { lang?: Lang }) {
  const [files, setFiles] = useState<File[]>([]);
  const [width, setWidth] = useState(1200);
  const [height, setHeight] = useState(800);
  const [lockRatio, setLockRatio] = useState(true);
  const [ratio, setRatio] = useState(1.5);
  const [format, setFormat] = useState<'image/jpeg' | 'image/png' | 'image/webp'>('image/jpeg');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<ResizedItem[]>([]);
  const t = getUi(lang);

  async function onPickFiles(incoming: FileList | null) {
    if (!incoming || incoming.length === 0) return;
    const list = Array.from(incoming);
    setFiles(list);
    setResults([]);
    const first = await createImageBitmap(list[0]);
    setWidth(first.width);
    setHeight(first.height);
    setRatio(first.width / first.height);
  }

  function updateWidth(val: number) {
    setWidth(val);
    if (lockRatio && val > 0) setHeight(Math.max(1, Math.round(val / ratio)));
  }

  function updateHeight(val: number) {
    setHeight(val);
    if (lockRatio && val > 0) setWidth(Math.max(1, Math.round(val * ratio)));
  }

  async function resizeAll() {
    if (files.length === 0 || width < 1 || height < 1) return;
    setBusy(true);
    const ext = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg';
    const out: ResizedItem[] = [];

    for (const file of files) {
      const bmp = await createImageBitmap(file);
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d')!;
      if (format === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
      }
      ctx.drawImage(bmp, 0, 0, width, height);

      const blob = await new Promise<Blob>((res) =>
        canvas.toBlob((b) => res(b!), format, 0.9)
      );
      const base = file.name.replace(/\.[^/.]+$/, '');
      out.push({
        name: `${base}-${width}x${height}.${ext}`,
        url: URL.createObjectURL(blob),
        blob,
        dims: `${width}×${height}`,
        sizeKB: Math.max(1, Math.round(blob.size / 1024)),
      });
    }

    setResults(out);
    setBusy(false);
  }

  async function downloadZip() {
    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();
    results.forEach((r) => zip.file(r.name, r.blob));
    const blob = await zip.generateAsync({ type: 'blob' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'resized-images.zip';
    a.click();
  }

  return (
    <ToolFrame engineLabel="image-resizer.local" accent="orange" lang={lang}>
      <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-300 bg-zinc-50/70 hover:border-orange-400 hover:bg-orange-50/30 py-10 px-4 cursor-pointer transition">
        <div className="w-11 h-11 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center mb-3">
          <Upload className="w-5 h-5" />
        </div>
        <span className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium rounded-lg mb-2 transition">
          {files.length > 0 ? `${t.selectImages} (${files.length})` : t.selectImages}
        </span>
        <span className="text-xs text-zinc-500 text-center">{t.resizeHint}</span>
        <input type="file" multiple accept="image/*" className="hidden" onChange={(e) => onPickFiles(e.target.files)} />
      </label>

      {files.length > 0 && (
        <div className="mt-5 pt-5 border-t border-zinc-100 space-y-4">
          <div className="flex flex-wrap items-end gap-4">
            <div>
              <label className="block text-xs text-zinc-500 mb-1">{t.widthPx}</label>
              <input
                type="number"
                min={1}
                value={width}
                onChange={(e) => updateWidth(parseInt(e.target.value || '1', 10))}
                className="w-28 px-3 py-1.5 text-sm font-mono border border-zinc-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-500 mb-1">{t.heightPx}</label>
              <input
                type="number"
                min={1}
                value={height}
                onChange={(e) => updateHeight(parseInt(e.target.value || '1', 10))}
                className="w-28 px-3 py-1.5 text-sm font-mono border border-zinc-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-500 mb-1">{t.formatLabel}</label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as any)}
                className="px-3 py-1.5 text-sm border border-zinc-300 rounded-lg bg-white"
              >
                <option value="image/jpeg">JPG</option>
                <option value="image/png">PNG</option>
                <option value="image/webp">WebP</option>
              </select>
            </div>
            <label className="flex items-center gap-2 text-xs text-zinc-600 pb-2 cursor-pointer">
              <input
                type="checkbox"
                checked={lockRatio}
                onChange={(e) => setLockRatio(e.target.checked)}
                className="accent-orange-600"
              />
              {t.lockRatio}
            </label>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={resizeAll}
            className="px-5 py-2.5 bg-zinc-900 text-white text-sm font-medium rounded-lg hover:bg-zinc-800 cursor-pointer transition"
          >
            {busy ? t.resizing : `${t.resizeBtn} (${files.length})`}
          </button>
        </div>
      )}

      {results.length > 0 && (
        <div className="mt-5 pt-4 border-t border-zinc-100">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs text-zinc-500">{t.readyLabel} ({results.length})</span>
            {results.length > 1 && (
              <button
                type="button"
                onClick={downloadZip}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 text-white text-xs font-medium rounded-md cursor-pointer"
              >
                <Archive className="w-3.5 h-3.5" />
                {t.downloadAllZip}
              </button>
            )}
          </div>
          <ul className="divide-y divide-zinc-100 border border-zinc-200 rounded-lg overflow-hidden">
            {results.map((r, i) => (
              <li key={i} className="flex items-center justify-between px-3.5 py-2.5 text-sm">
                <div className="truncate pe-3">
                  <span className="font-medium text-zinc-900">{r.name}</span>
                  <span className="ms-2 font-mono text-xs text-zinc-400">{r.dims} · {r.sizeKB} KB</span>
                </div>
                <a
                  href={r.url}
                  download={r.name}
                  className="inline-flex items-center gap-1 px-3 py-1 text-xs font-medium text-orange-700 bg-orange-50 border border-orange-200 rounded-md shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  {t.download}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </ToolFrame>
  );
}