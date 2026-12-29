import React, { useState } from 'react';
import { Upload, Download } from 'lucide-react';
import ToolFrame from './ToolFrame';
import type { Lang } from '../../data/tools';

let ormbgPromise: Promise<any> | null = null;

async function getSegmenter() {
  if (!ormbgPromise) {
    ormbgPromise = (async () => {
      const cdnUrl = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3/+esm';
      const { pipeline, env } = await import(/* @vite-ignore */ cdnUrl);
      env.allowLocalModels = false;
      return pipeline('background-removal', 'onnx-community/ormbg-ONNX', {
        dtype: 'q8',
      });
    })();
  }
  return ormbgPromise;
}

const TXT: Record<Lang, {
  select: string;
  hint: string;
  bgLabel: string;
  transparent: string;
  white: string;
  loadingModel: string;
  processing: string;
  download: string;
}> = {
  en: {
    select: 'Select photo',
    hint: 'Remove photo backgrounds locally using AI (ORMBG) - 0 bytes uploaded',
    bgLabel: 'Background',
    transparent: 'Transparent',
    white: 'White',
    loadingModel: 'Loading AI model (first time only, ~45 MB)...',
    processing: 'Removing background locally...',
    download: 'Download PNG',
  },
  fr: {
    select: 'Choisir une photo',
    hint: 'Supprimez l’arrière-plan par IA localement - 0 octet envoyé',
    bgLabel: 'Arrière-plan',
    transparent: 'Transparent',
    white: 'Blanc',
    loadingModel: 'Chargement du modèle IA (~45 Mo, 1ère fois)...',
    processing: 'Suppression en cours...',
    download: 'Télécharger PNG',
  },
  ar: {
    select: 'اختر صورة',
    hint: 'إزالة خلفية الصور بالذكاء الاصطناعي محلياً بدون رفع الصورة',
    bgLabel: 'الخلفية',
    transparent: 'شفافة',
    white: 'بيضاء',
    loadingModel: 'جاري تحميل نموذج الذكاء الاصطناعي (~45 MB لأول مرة)...',
    processing: 'جاري إزالة الخلفية محلياً...',
    download: 'تنزيل PNG',
  },
  ru: {
    select: 'Выбрать фото',
    hint: 'Удаление фона с помощью ИИ локально - без загрузки на сервер',
    bgLabel: 'Фон',
    transparent: 'Прозрачный',
    white: 'Белый',
    loadingModel: 'Загрузка ИИ-модели (~45 МБ, только 1-й раз)...',
    processing: 'Удаление фона...',
    download: 'Скачать PNG',
  },
};

export default function BgRemover({ lang = 'en' }: { lang?: Lang }) {
  const t = TXT[lang] ?? TXT.en;
  const [bgColor, setBgColor] = useState<'transparent' | '#FFFFFF' | '#18181B'>('transparent');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [cutoutUrl, setCutoutUrl] = useState('');
  const [finalUrl, setFinalUrl] = useState('');
  const [fileName, setFileName] = useState('cutout.png');
  const [error, setError] = useState('');

  async function renderOutput(rawCutoutUrl: string, bg: 'transparent' | '#FFFFFF' | '#18181B') {
    if (bg === 'transparent') {
      setFinalUrl(rawCutoutUrl);
      return;
    }
    const resp = await fetch(rawCutoutUrl);
    const bmp = await createImageBitmap(await resp.blob());
    const canvas = document.createElement('canvas');
    canvas.width = bmp.width;
    canvas.height = bmp.height;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bmp, 0, 0);
    const blob = await new Promise<Blob>((res) => canvas.toBlob((b) => res(b!), 'image/png'));
    setFinalUrl(URL.createObjectURL(blob));
  }

  async function onPick(files: FileList | null) {
    if (!files || !files[0]) return;
    const file = files[0];
    setBusy(true);
    setError('');
    setFinalUrl('');
    setCutoutUrl('');
    setFileName(`${file.name.replace(/\.[^/.]+$/, '')}-nobg.png`);

    try {
      const srcUrl = URL.createObjectURL(file);
      setStatus(ormbgPromise ? t.processing : t.loadingModel);
      const segmenter = await getSegmenter();
      setStatus(t.processing);
      const output = await segmenter(srcUrl);
      URL.revokeObjectURL(srcUrl);

      const rawImg = Array.isArray(output) ? output[0] : output;
      const blob: Blob = await rawImg.toBlob();
      const rawUrl = URL.createObjectURL(blob);
      setCutoutUrl(rawUrl);
      await renderOutput(rawUrl, bgColor);
      setStatus('');
    } catch {
      ormbgPromise = null;
      setError('Could not process image. Make sure your browser supports WebAssembly.');
      setStatus('');
    } finally {
      setBusy(false);
    }
  }

  async function changeBg(nextBg: 'transparent' | '#FFFFFF' | '#18181B') {
    setBgColor(nextBg);
    if (cutoutUrl) await renderOutput(cutoutUrl, nextBg);
  }

  return (
    <ToolFrame engineLabel="ormbg-ai.local" accent="orange" lang={lang}>
      <div className="flex flex-wrap items-center gap-3 pb-4 mb-4 border-b border-zinc-100 text-xs font-medium">
        <span className="text-zinc-500">{t.bgLabel}:</span>
        {([
          ['transparent', t.transparent],
          ['#FFFFFF', t.white],
          ['#18181B', 'Dark'],
        ] as const).map(([val, label]) => (
          <button
            key={val}
            type="button"
            onClick={() => changeBg(val)}
            className={`px-3 py-1 rounded-md border cursor-pointer transition ${
              bgColor === val ? 'bg-orange-600 text-white border-orange-600' : 'bg-white text-zinc-700 border-zinc-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-300 bg-zinc-50/70 hover:border-orange-400 hover:bg-orange-50/30 py-10 px-4 cursor-pointer transition">
        <div className="w-11 h-11 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center mb-3">
          <Upload className="w-5 h-5" />
        </div>
        <span className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium rounded-lg mb-2 transition">
          {busy ? status || t.processing : t.select}
        </span>
        <span className="text-xs text-zinc-500 text-center">{t.hint}</span>
        <input type="file" accept="image/*" disabled={busy} className="hidden" onChange={(e) => onPick(e.target.files)} />
      </label>

      {finalUrl && (
        <div className="mt-5 p-4 border border-zinc-200 rounded-xl bg-[radial-gradient(#d4d4d8_1px,transparent_1px)] [background-size:14px_14px] text-center space-y-4">
          <img src={finalUrl} alt="Background removed preview" className="max-h-72 mx-auto rounded-lg" />
          <a
            href={finalUrl}
            download={fileName}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition"
          >
            <Download className="w-4 h-4" />
            {t.download}
          </a>
        </div>
      )}

      {error && <p className="mt-3 text-xs text-rose-600">{error}</p>}
    </ToolFrame>
  );
}