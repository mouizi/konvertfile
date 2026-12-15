import React, { useRef, useState } from 'react';
import { Music, Download } from 'lucide-react';
import ToolFrame from './ToolFrame';
import type { Lang } from '../../data/tools';
import { getUi } from '../../data/ui';

export default function AudioExtractor({ lang = 'en' }: { lang?: Lang }) {
  const ffmpegRef = useRef<any>(null);
  const [status, setStatus] = useState('');
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);
  const [mp3Url, setMp3Url] = useState('');
  const [mp3Name, setMp3Name] = useState('');
  const [mp3SizeKB, setMp3SizeKB] = useState(0);
  const t = getUi(lang);

  async function handleVideo(files: FileList | null) {
    if (!files || files.length === 0) return;
    const file = files[0];

    setBusy(true);
    setMp3Url('');
    setProgress(0);

    try {
      const { FFmpeg } = await import('@ffmpeg/ffmpeg');
      const { fetchFile, toBlobURL } = await import('@ffmpeg/util');

      if (!ffmpegRef.current) {
        setStatus('Loading audio engine (~30 MB)...');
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
      const outName = 'output.mp3';

      setStatus(t.audioProcessing);
      await ffmpeg.writeFile(inName, await fetchFile(file));
      await ffmpeg.exec(['-i', inName, '-vn', '-acodec', 'libmp3lame', '-q:a', '2', outName]);

      const data = await ffmpeg.readFile(outName);
      const bytes = data instanceof Uint8Array ? new Uint8Array(data) : new TextEncoder().encode(data);
      const blob = new Blob([bytes], { type: 'audio/mpeg' });

      await ffmpeg.deleteFile(inName);
      await ffmpeg.deleteFile(outName);

      const baseName = file.name.replace(/\.[^/.]+$/, '');
      setMp3Name(`${baseName}.mp3`);
      setMp3SizeKB(Math.max(1, Math.round(blob.size / 1024)));
      setMp3Url(URL.createObjectURL(blob));
      setStatus(t.readyLabel);
    } catch {
      setStatus('Conversion failed. Try a smaller video or standard MP4/MOV/WebM.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <ToolFrame engineLabel="ffmpeg-wasm.local" accent="teal" lang={lang}>
      <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-300 bg-zinc-50/70 hover:border-teal-500 hover:bg-teal-50/30 py-11 px-4 cursor-pointer transition">
        <div className="w-11 h-11 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center mb-3">
          <Music className="w-5 h-5" />
        </div>
        <span className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium rounded-lg mb-2 transition">
          {busy ? t.audioProcessing : t.selectVideo}
        </span>
        <span className="text-xs text-zinc-500 text-center">{t.videoHint}</span>
        <input
          type="file"
          accept="video/*"
          disabled={busy}
          className="hidden"
          onChange={(e) => handleVideo(e.target.files)}
        />
      </label>

      {status && (
        <div className="mt-4">
          <div className="flex justify-between text-xs text-zinc-600 mb-1.5">
            <span>{status}</span>
            {busy && progress > 0 && <span className="font-mono">{progress}%</span>}
          </div>
          {busy && (
            <div className="w-full h-1.5 bg-zinc-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-teal-600 transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
        </div>
      )}

      {mp3Url && (
        <div className="mt-5 p-3.5 border border-zinc-200 rounded-lg flex flex-wrap items-center justify-between gap-3 bg-zinc-50">
          <div className="min-w-0">
            <p className="text-sm font-medium text-zinc-900 truncate">{mp3Name}</p>
            <p className="font-mono text-xs text-zinc-400">{mp3SizeKB} KB</p>
          </div>
          <div className="flex items-center gap-3">
            <audio controls src={mp3Url} className="h-8 max-w-[200px]" />
            <a
              href={mp3Url}
              download={mp3Name}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-teal-600 text-white text-xs font-medium rounded-lg hover:bg-teal-700"
            >
              <Download className="w-3.5 h-3.5" />
              {t.downloadMp3}
            </a>
          </div>
        </div>
      )}
    </ToolFrame>
  );
}