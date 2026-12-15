import React, { useState } from 'react';
import { Upload, Download } from 'lucide-react';
import ToolFrame from './ToolFrame';
import type { Lang } from '../../data/tools';
import { getUi } from '../../data/ui';

function parsePageRanges(input: string, maxPages: number): number[] {
  const indices = new Set<number>();
  for (const part of input.split(',')) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    if (trimmed.includes('-')) {
      const [a, b] = trimmed.split('-').map((n) => parseInt(n.trim(), 10));
      if (!isNaN(a) && !isNaN(b)) {
        const start = Math.max(1, Math.min(a, b));
        const end = Math.min(maxPages, Math.max(a, b));
        for (let i = start; i <= end; i++) indices.add(i - 1);
      }
    } else {
      const n = parseInt(trimmed, 10);
      if (!isNaN(n) && n >= 1 && n <= maxPages) indices.add(n - 1);
    }
  }
  return Array.from(indices).sort((a, b) => a - b);
}

export default function SplitPdf({ lang = 'en' }: { lang?: Lang }) {
  const [file, setFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [range, setRange] = useState('1-2');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [outUrl, setOutUrl] = useState('');
  const [outKB, setOutKB] = useState(0);
  const t = getUi(lang);

  async function handleFile(files: FileList | null) {
    if (!files || files.length === 0) return;
    const picked = files[0];
    setError('');
    setOutUrl('');
    try {
      const { PDFDocument } = await import('pdf-lib');
      const doc = await PDFDocument.load(await picked.arrayBuffer());
      const count = doc.getPageCount();
      setFile(picked);
      setTotalPages(count);
      setRange(count > 1 ? `1-${Math.min(2, count)}` : '1');
    } catch {
      setError('Could not read PDF. Make sure it is not password-protected.');
    }
  }

  async function extractPages() {
    if (!file) return;
    const indices = parsePageRanges(range, totalPages);
    if (indices.length === 0) {
      setError(`1–${totalPages} (e.g. 1-3, 5)`);
      return;
    }

    setBusy(true);
    setError('');
    try {
      const { PDFDocument } = await import('pdf-lib');
      const srcDoc = await PDFDocument.load(await file.arrayBuffer());
      const newDoc = await PDFDocument.create();
      const copied = await newDoc.copyPages(srcDoc, indices);
      copied.forEach((p) => newDoc.addPage(p));

      const bytes = await newDoc.save();
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
      setOutUrl(URL.createObjectURL(blob));
      setOutKB(Math.max(1, Math.round(blob.size / 1024)));
    } catch {
      setError('Failed to extract pages.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <ToolFrame engineLabel="pdf-split.local" accent="rose" lang={lang}>
      <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-300 bg-zinc-50/70 hover:border-rose-400 hover:bg-rose-50/30 py-10 px-4 cursor-pointer transition">
        <div className="w-11 h-11 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mb-3">
          <Upload className="w-5 h-5" />
        </div>
        <span className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium rounded-lg mb-2 transition">
          {file ? t.changePdf : t.selectPdf}
        </span>
        <span className="text-xs text-zinc-500 text-center">
          {file ? `${file.name} (${totalPages})` : t.splitHint}
        </span>
        <input
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={(e) => handleFile(e.target.files)}
        />
      </label>

      {file && (
        <div className="mt-5 pt-5 border-t border-zinc-100 space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-600 mb-1.5">
              {t.pagesLabel} (1–{totalPages})
            </label>
            <input
              type="text"
              value={range}
              onChange={(e) => setRange(e.target.value)}
              className="w-full sm:w-64 px-3 py-2 text-sm font-mono border border-zinc-300 rounded-lg focus:outline-none focus:border-rose-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={extractPages}
              className="px-5 py-2.5 bg-zinc-900 text-white text-sm font-medium rounded-lg hover:bg-zinc-800 disabled:opacity-40 cursor-pointer transition"
            >
              {busy ? t.splitting : t.extractBtn}
            </button>

            {outUrl && (
              <a
                href={outUrl}
                download={`split-${file.name}`}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 transition"
              >
                <Download className="w-4 h-4" />
                {t.downloadPdf} ({outKB} KB)
              </a>
            )}
          </div>
        </div>
      )}

      {error && <p className="mt-3 text-xs text-rose-600">{error}</p>}
    </ToolFrame>
  );
}