import React, { useState } from 'react';
import { Upload, Download, Archive, Trash2 } from 'lucide-react';
import ToolFrame from './ToolFrame';
import type { Lang } from '../../data/tools';
import { getUi } from '../../data/ui';

interface Props {
  defaultFormat?: 'image/jpeg' | 'image/png' | 'image/webp';
  lang?: Lang;
}

interface ConvertedItem {
  name: string;
  url: string;
  blob: Blob;
  sizeKB: number;
}

const FORMATS = [
  { mime: 'image/jpeg', label: 'JPG', ext: 'jpg' },
  { mime: 'image/png', label: 'PNG', ext: 'png' },
  { mime: 'image/webp', label: 'WebP', ext: 'webp' },
] as const;

export default function ImageConverter({ defaultFormat = 'image/jpeg', lang = 'en' }: Props) {
  const [targetFormat, setTargetFormat] = useState<'image/jpeg' | 'image/png' | 'image/webp'>(defaultFormat);
  const [quality, setQuality] = useState(0.85);
  const [processing, setProcessing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [results, setResults] = useState<ConvertedItem[]>([]);
  const t = getUi(lang);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setProcessing(true);
    const out: ConvertedItem[] = [];
    const ext = FORMATS.find((f) => f.mime === targetFormat)?.ext || 'jpg';

    for (const file of Array.from(files)) {
      let sourceBlob: Blob = file;

      if (file.name.toLowerCase().endsWith('.heic') || file.type === 'image/heic') {
        const heic2any = (await import('heic2any')).default;
        const converted = await heic2any({ blob: file, toType: 'image/png' });
        sourceBlob = Array.isArray(converted) ? converted[0] : converted;
      }

      const img = await createImageBitmap(sourceBlob);
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;

      const ctx = canvas.getContext('2d')!;
      if (targetFormat === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, 0, 0);

      const blob = await new Promise<Blob>((resolve) =>
        canvas.toBlob((b) => resolve(b!), targetFormat, quality)
      );

      const baseName = file.name.replace(/\.[^/.]+$/, '');
      out.push({
        name: `${baseName}.${ext}`,
        url: URL.createObjectURL(blob),
        blob,
        sizeKB: Math.max(1, Math.round(blob.size / 1024)),
      });
    }

    setResults((prev) => [...out, ...prev]);
    setProcessing(false);
  }

  async function downloadAllZip() {
    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();
    results.forEach((item) => zip.file(item.name, item.blob));
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(zipBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'KonvertFile-images.zip';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  }

  function clearResults() {
    results.forEach((item) => URL.revokeObjectURL(item.url));
    setResults([]);
  }

  return (
    <ToolFrame engineLabel="image-canvas.local" accent="orange" lang={lang}>
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-5 border-b border-zinc-100">
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">
            {t.outputLabel}
          </span>
          <div className="inline-flex bg-zinc-100 p-1 rounded-lg border border-zinc-200/80">
            {FORMATS.map((f) => (
              <button
                key={f.mime}
                type="button"
                onClick={() => setTargetFormat(f.mime)}
                className={`px-3.5 py-1 text-xs font-semibold rounded-md transition cursor-pointer ${
                  targetFormat === f.mime
                    ? 'bg-orange-600 text-white shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {targetFormat !== 'image/png' && (
          <label className="flex items-center gap-3 text-xs font-medium text-zinc-600">
            <span>{t.qualityLabel}</span>
            <input
              type="range"
              min="0.2"
              max="1"
              step="0.05"
              value={quality}
              onChange={(e) => setQuality(parseFloat(e.target.value))}
              className="w-24 accent-orange-600 cursor-pointer"
            />
            <span className="font-mono text-zinc-900 w-9 text-end">
              {Math.round(quality * 100)}%
            </span>
          </label>
        )}
      </div>

      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed py-11 px-4 cursor-pointer transition ${
          dragging
            ? 'border-orange-500 bg-orange-50/70'
            : 'border-zinc-300 bg-zinc-50/70 hover:border-orange-400 hover:bg-orange-50/30'
        }`}
      >
        <div className="w-11 h-11 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center mb-3">
          <Upload className="w-5 h-5" />
        </div>
        <div className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium rounded-lg mb-2 transition">
          {processing ? t.converting : t.selectImages}
        </div>
        <p className="text-xs text-zinc-500 text-center">{t.dropImages}</p>
        <input
          type="file"
          multiple
          accept="image/*,.heic"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </label>

      {results.length > 0 && (
        <div className="mt-5 pt-4 border-t border-zinc-100">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-xs font-medium text-zinc-500">
              {t.convertedCount} ({results.length})
            </span>
            <div className="flex items-center gap-3">
              {results.length > 1 && (
                <button
                  type="button"
                  onClick={downloadAllZip}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 text-white text-xs font-medium rounded-md hover:bg-zinc-800 cursor-pointer transition"
                >
                  <Archive className="w-3.5 h-3.5" />
                  {t.downloadAllZip}
                </button>
              )}
              <button
                type="button"
                onClick={clearResults}
                className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-700 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {t.clear}
              </button>
            </div>
          </div>
          <ul className="divide-y divide-zinc-100 border border-zinc-200 rounded-lg overflow-hidden">
            {results.map((item, idx) => (
              <li
                key={idx}
                className="flex items-center justify-between px-3.5 py-2.5 bg-white text-sm"
              >
                <div className="flex items-center gap-3 min-w-0 pe-4">
                  <span className="font-medium text-zinc-900 truncate">{item.name}</span>
                  <span className="font-mono text-xs text-zinc-400 shrink-0">
                    {item.sizeKB} KB
                  </span>
                </div>
                <a
                  href={item.url}
                  download={item.name}
                  className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium text-orange-700 bg-orange-50 border border-orange-200/70 hover:bg-orange-100 rounded-md shrink-0 transition"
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