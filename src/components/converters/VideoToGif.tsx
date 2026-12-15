import React, { useRef, useState } from 'react';
import { Film, Download } from 'lucide-react';
import ToolFrame from './ToolFrame';
import type { Lang } from '../../data/tools';
import { getUi } from '../../data/ui';

export default function VideoToGif({ lang = 'en' }: { lang?: Lang }) {
  const ffmpegRef = useRef<any>(null);
  const [fps, setFps] = useState(12);
  const [width, setWidth] = useState(480);
  const [status, setStatus] = useState('');
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);
  const [gifUrl, setGifUrl] = useState('');
  const [gifName, setGifName] = useState('');
  const [gifKB, setGifKB] = useState(0);
  const t = getUi(lang);

  async function handleVideo(files: FileList | null) {
    if (!files || files.length === 0) return;
    const file = files[0];
    setBusy(true);
    setGifUrl('');
    setProgress(0);

    try {
      const { FFmpeg } = await import('@ffmpeg/ffmpeg');
      const { fetchFile, toBlobURL } = await import('@ffmpeg/util');

      if (!ffmpegRef.current) {
        setStatus('Loading GIF engine (~30 MB)...');
        const ffmpeg = new FFmpeg();
        ffmpeg.on('progress', ({ progress: p }: { progress: number }) => {
          setProgress(Math.min(100, Math.round(p * 100)));
        });
        const baseURL = 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/esm';
        await ffmpeg.load({
          coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
          wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
        });
        ffmpegRef.current = ffmpeg;
      }

      const ffmpeg = ffmpegRef.current;
      const ext = file.name.split('.').pop() || 'mp4';
      const inName = `input.${ext}`;
      const outName = 'output.gif';

      setStatus(t.renderGifBtn);
      await ffmpeg.writeFile(inName, await fetchFile(file));
      await ffmpeg.exec([
        '-i', inName,
        '-vf', `fps=${fps},scale=${width}:-1:flags=lanczos`,
        '-loop', '0',
        outName,
      ]);

      const data = await ffmpeg.readFile(outName);
      const bytes = data instanceof Uint8Array ? new Uint8Array(data) : new TextEncoder().encode(data);
      const blob = new Blob([bytes], { type: 'image/gif' });

      await ffmpeg.deleteFile(inName);
      await ffmpeg.deleteFile(outName);

      const base = file.name.replace(/\.[^/.]+$/, '');
      setGifName(`${base}.gif`);
      setGifKB(Math.max(1, Math.round(blob.size / 1024)));
      setGifUrl(URL.createObjectURL(blob));
      setStatus(t.readyLabel);
    } catch {
      setStatus('Conversion failed. Try a shorter clip.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <ToolFrame engineLabel="ffmpeg-gif.local" accent="teal" lang={lang}>
      <div className="flex flex-wrap gap-4 pb-4 mb-4 border-b border-zinc-100 text-xs font-medium text-zinc-600">
        <label className="flex items-center gap-2">
          <span>FPS:</span>
          <select
            value={fps}
            onChange={(e) => setFps(Number(e.target.value))}
            className="px-2.5 py-1 border border-zinc-300 rounded-md bg-white text-zinc-900"
          >
            <option value={10}>10 fps</option>
            <option value={12}>12 fps</option>
            <option value={18}>18 fps</option>
          </select>
        </label>
        <label className="flex items-center gap-2">
          <span>{t.widthPx}:</span>
          <select
            value={width}
            onChange={(e) => setWidth(Number(e.target.value))}
            className="px-2.5 py-1 border border-zinc-300 rounded-md bg-white text-zinc-900"
          >
            <option value={320}>320px</option>
            <option value={480}>480px</option>
            <option value={640}>640px</option>
          </select>
        </label>
      </div>

      <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-300 bg-zinc-50/70 hover:border-teal-500 hover:bg-teal-50/30 py-10 px-4 cursor-pointer transition">
        <div className="w-11 h-11 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center mb-3">
          <Film className="w-5 h-5" />
        </div>
        <span className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium rounded-lg mb-2 transition">
          {busy ? t.renderGifBtn : t.selectClip}
        </span>
        <span className="text-xs text-zinc-500 text-center">{t.gifHint}</span>
        <input type="file" accept="video/*" disabled={busy} className="hidden" onChange={(e) => handleVideo(e.target.files)} />
      </label>

      {status && (
        <div className="mt-4">
          <div className="flex justify-between text-xs text-zinc-600 mb-1.5">
            <span>{status}</span>
            {busy && progress > 0 && <span className="font-mono">{progress}%</span>}
          </div>
          {busy && (
            <div className="w-full h-1.5 bg-zinc-100 rounded-full overflow-hidden">
              <div className="h-full bg-teal-600 transition-all" style={{ width: `${progress}%` }} />
            </div>
          )}
        </div>
      )}

      {gifUrl && (
        <div className="mt-5 p-4 border border-zinc-200 rounded-lg bg-zinc-50 space-y-3">
          <img src={gifUrl} alt="Converted GIF preview" className="max-h-60 rounded border border-zinc-200 mx-auto" />
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-mono text-zinc-500">{gifName} · {gifKB} KB</span>
            <a
              href={gifUrl}
              download={gifName}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-teal-600 text-white text-xs font-medium rounded-lg hover:bg-teal-700"
            >
              <Download className="w-3.5 h-3.5" />
              {t.downloadGif}
            </a>
          </div>
        </div>
      )}
    </ToolFrame>
  );
}