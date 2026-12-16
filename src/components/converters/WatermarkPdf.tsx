import React, { useState } from 'react';
import { Upload, Download } from 'lucide-react';
import ToolFrame from './ToolFrame';
import type { Lang } from '../../data/tools';

const TXT: Record<Lang, {
  select: string;
  hint: string;
  textLabel: string;
  opacity: string;
  tiled: string;
  apply: string;
  working: string;
  download: string;
}> = {
  en: {
    select: 'Select PDF file',
    hint: 'Stamp text watermarks across all pages locally',
    textLabel: 'Watermark Text',
    opacity: 'Opacity',
    tiled: 'Repeat across page (Tiled)',
    apply: 'Add Watermark',
    working: 'Applying...',
    download: 'Download PDF',
  },
  fr: {
    select: 'Choisir un PDF',
    hint: 'Ajoutez un filigrane texte sur toutes les pages localement',
    textLabel: 'Texte du filigrane',
    opacity: 'Opacité',
    tiled: 'Répéter sur la page',
    apply: 'Ajouter le filigrane',
    working: 'Application...',
    download: 'Télécharger le PDF',
  },
  ar: {
    select: 'اختر ملف PDF',
    hint: 'أضف علامة مائية نصية على جميع الصفحات محلياً',
    textLabel: 'نص العلامة المائية',
    opacity: 'الشفافية',
    tiled: 'تكرار العلامة على الصفحة',
    apply: 'إضافة العلامة المائية',
    working: 'جاري التطبيق...',
    download: 'تنزيل PDF',
  },
  ru: {
    select: 'Выбрать PDF файл',
    hint: 'Нанесите текстовый водяной знак на все страницы локально',
    textLabel: 'Текст водяного знака',
    opacity: 'Прозрачность',
    tiled: 'Повторять по всей странице',
    apply: 'Добавить водяной знак',
    working: 'Применение...',
    download: 'Скачать PDF',
  },
};

function renderWatermarkPng(text: string, color: string) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  const fontSize = 72;
  const font = `700 ${fontSize}px system-ui, -apple-system, "Segoe UI", Arial, sans-serif`;
  ctx.font = font;
  const m = ctx.measureText(text);
  const w = Math.max(80, Math.ceil(m.width + 40));
  const h = Math.ceil(fontSize * 1.4);

  canvas.width = w;
  canvas.height = h;
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.fillText(text, w / 2, h / 2);

  return { dataUrl: canvas.toDataURL('image/png'), aspect: h / w };
}

export default function WatermarkPdf({ lang = 'en' }: { lang?: Lang }) {
  const t = TXT[lang] ?? TXT.en;
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState('CONFIDENTIAL');
  const [color, setColor] = useState('#71717A');
  const [opacity, setOpacity] = useState(0.22);
  const [tiled, setTiled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [outUrl, setOutUrl] = useState('');
  const [error, setError] = useState('');

  async function applyWatermark() {
    if (!file || !text.trim()) return;
    setBusy(true);
    setError('');
    try {
      const { PDFDocument, degrees } = await import('pdf-lib');
      const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
      const rendered = renderWatermarkPng(text.trim(), color);
      const pngBytes = await fetch(rendered.dataUrl).then((r) => r.arrayBuffer());
      const wmImg = await doc.embedPng(pngBytes);

      for (const page of doc.getPages()) {
        const { width: pw, height: ph } = page.getSize();
        if (tiled) {
          const mw = pw * 0.34;
          const mh = mw * rendered.aspect;
          for (let y = ph * 0.12; y < ph; y += ph * 0.3) {
            for (let x = pw * 0.08; x < pw; x += pw * 0.45) {
              page.drawImage(wmImg, {
                x, y, width: mw, height: mh, opacity, rotate: degrees(32),
              });
            }
          }
        } else {
          const mw = pw * 0.65;
          const mh = mw * rendered.aspect;
          page.drawImage(wmImg, {
            x: (pw - mw * 0.7) / 2,
            y: (ph - mh) / 2 - mw * 0.2,
            width: mw,
            height: mh,
            opacity,
            rotate: degrees(38),
          });
        }
      }

      const bytes = await doc.save();
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
      setOutUrl(URL.createObjectURL(blob));
    } catch {
      setError('Could not add watermark. Make sure PDF is not password-protected.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <ToolFrame engineLabel="pdf-watermark.local" accent="rose" lang={lang}>
      <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-300 bg-zinc-50/70 hover:border-rose-400 hover:bg-rose-50/30 py-10 px-4 cursor-pointer transition">
        <div className="w-11 h-11 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mb-3">
          <Upload className="w-5 h-5" />
        </div>
        <span className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium rounded-lg mb-2 transition">
          {t.select}
        </span>
        <span className="text-xs text-zinc-500 text-center">
          {file ? file.name : t.hint}
        </span>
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
        <div className="mt-5 pt-5 border-t border-zinc-100 space-y-4">
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-xs font-medium text-zinc-600 mb-1">{t.textLabel}</label>
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:border-rose-500"
              />
            </div>

            <div className="flex items-center gap-2 pb-2">
              {['#71717A', '#DC2626', '#EA580C', '#111827'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-5 h-5 rounded-full border cursor-pointer ${
                    color === c ? 'ring-2 ring-offset-1 ring-zinc-900' : 'border-zinc-300'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <label className="flex items-center gap-2 text-xs text-zinc-600">
              <span>{t.opacity}:</span>
              <input
                type="range"
                min="0.08"
                max="0.7"
                step="0.04"
                value={opacity}
                onChange={(e) => setOpacity(parseFloat(e.target.value))}
                className="w-24 accent-rose-600 cursor-pointer"
              />
              <span className="font-mono">{Math.round(opacity * 100)}%</span>
            </label>

            <label className="flex items-center gap-2 text-xs text-zinc-600 cursor-pointer">
              <input
                type="checkbox"
                checked={tiled}
                onChange={(e) => setTiled(e.target.checked)}
                className="accent-rose-600"
              />
              {t.tiled}
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={busy || !text.trim()}
              onClick={applyWatermark}
              className="px-5 py-2.5 bg-zinc-900 text-white text-sm font-medium rounded-lg hover:bg-zinc-800 disabled:opacity-40 cursor-pointer transition"
            >
              {busy ? t.working : t.apply}
            </button>
            {outUrl && (
              <a
                href={outUrl}
                download={`watermarked-${file.name}`}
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