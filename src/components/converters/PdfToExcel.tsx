import React, { useState } from 'react';
import { Upload, Download } from 'lucide-react';
import ToolFrame from './ToolFrame';
import type { Lang } from '../../data/tools';

const TXT: Record<Lang, {
  select: string;
  hint: string;
  extract: string;
  working: string;
  dlXlsx: string;
  dlCsv: string;
  preview: string;
  emptyWarn: string;
}> = {
  en: {
    select: 'Select PDF file',
    hint: 'Extract table rows from PDFs into Excel (.xlsx) or CSV locally',
    extract: 'Extract Tables',
    working: 'Extracting...',
    dlXlsx: 'Download Excel (.xlsx)',
    dlCsv: 'Download CSV',
    preview: 'Preview (first rows)',
    emptyWarn: 'No selectable text rows found (scanned PDFs need OCR first).',
  },
  fr: {
    select: 'Choisir un PDF',
    hint: 'Extrayez les tableaux PDF vers Excel (.xlsx) ou CSV localement',
    extract: 'Extraire les données',
    working: 'Extraction...',
    dlXlsx: 'Télécharger Excel (.xlsx)',
    dlCsv: 'Télécharger CSV',
    preview: 'Aperçu',
    emptyWarn: 'Aucune ligne de texte détectée (les PDF scannés nécessitent l’OCR).',
  },
  ar: {
    select: 'اختر ملف PDF',
    hint: 'استخراج الجداول والبيانات من PDF إلى إكسل (.xlsx) أو CSV محلياً',
    extract: 'استخراج الجداول',
    working: 'جاري الاستخراج...',
    dlXlsx: 'تنزيل Excel (.xlsx)',
    dlCsv: 'تنزيل CSV',
    preview: 'معاينة أول الصفوف',
    emptyWarn: 'لم يتم العثور على نصوص قابلة للاستخراج (الملفات المصورة تحتاج OCR أولاً).',
  },
  ru: {
    select: 'Выбрать PDF файл',
    hint: 'Извлеките таблицы из PDF в Excel (.xlsx) или CSV локально',
    extract: 'Извлечь таблицы',
    working: 'Извлечение...',
    dlXlsx: 'Скачать Excel (.xlsx)',
    dlCsv: 'Скачать CSV',
    preview: 'Предпросмотр',
    emptyWarn: 'Текст не найден (для сканов сначала используйте OCR).',
  },
};

function itemsToTableRows(items: any[]): string[][] {
  const rows: { y: number; items: { x: number; w: number; str: string }[] }[] = [];
  for (const item of items) {
    if (!item.str || !item.str.trim()) continue;
    const x = item.transform?.[4] ?? 0;
    const y = item.transform?.[5] ?? 0;
    const w = item.width ?? item.str.length * 5;
    const row = rows.find((r) => Math.abs(r.y - y) <= 4);
    if (row) row.items.push({ x, w, str: item.str });
    else rows.push({ y, items: [{ x, w, str: item.str }] });
  }

  rows.sort((a, b) => b.y - a.y);

  return rows.map((r) => {
    const sorted = r.items.sort((a, b) => a.x - b.x);
    const cells: string[] = [];
    let current = '';
    let lastEnd = -Infinity;

    for (const it of sorted) {
      if (lastEnd === -Infinity || it.x - lastEnd < 14) {
        current = current ? `${current} ${it.str.trim()}` : it.str.trim();
      } else {
        cells.push(current);
        current = it.str.trim();
      }
      lastEnd = Math.max(lastEnd, it.x + it.w);
    }
    if (current) cells.push(current);
    return cells;
  });
}

export default function PdfToExcel({ lang = 'en' }: { lang?: Lang }) {
  const t = TXT[lang] ?? TXT.en;
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [rows, setRows] = useState<string[][]>([]);
  const [warn, setWarn] = useState('');

  async function extractRows() {
    if (!file) return;
    setBusy(true);
    setWarn('');
    setRows([]);

    try {
      const pdfjsLib = await import('pdfjs-dist');
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
      const doc = await pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;

      const allRows: string[][] = [];
      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i);
        const content = await page.getTextContent();
        allRows.push(...itemsToTableRows(content.items as any[]));
      }

      if (allRows.length === 0) setWarn(t.emptyWarn);
      setRows(allRows);
    } catch {
      setWarn('Could not read PDF.');
    } finally {
      setBusy(false);
    }
  }

  async function downloadXlsx() {
    if (rows.length === 0) return;
    const writeExcelFile = (await import('write-excel-file/browser')).default;
    const maxCols = Math.max(...rows.map((r) => r.length));
    const sheetData = rows.map((r) => {
      const padded = [...r];
      while (padded.length < maxCols) padded.push('');
      return padded.map((val) => ({ value: val }));
    });
    const blob = await writeExcelFile(sheetData as any).toBlob();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${file?.name.replace(/\.[^/.]+$/, '') || 'table'}.xlsx`;
    a.click();
  }

  function downloadCsv() {
    const csv = rows
      .map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${file?.name.replace(/\.[^/.]+$/, '') || 'table'}.csv`;
    a.click();
  }

  return (
    <ToolFrame engineLabel="pdf-to-xlsx.local" accent="teal" lang={lang}>
      <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-300 bg-zinc-50/70 hover:border-teal-500 hover:bg-teal-50/30 py-10 px-4 cursor-pointer transition">
        <div className="w-11 h-11 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center mb-3">
          <Upload className="w-5 h-5" />
        </div>
        <span className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium rounded-lg mb-2 transition">
          {t.select}
        </span>
        <span className="text-xs text-zinc-500 text-center">{file ? file.name : t.hint}</span>
        <input
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.[0]) { setFile(e.target.files[0]); setRows([]); setWarn(''); }
          }}
        />
      </label>

      {file && (
        <div className="mt-5 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={extractRows}
              className="px-5 py-2.5 bg-zinc-900 text-white text-sm font-medium rounded-lg hover:bg-zinc-800 disabled:opacity-40 cursor-pointer transition"
            >
              {busy ? t.working : t.extract}
            </button>

            {rows.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={downloadXlsx}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg cursor-pointer transition"
                >
                  <Download className="w-4 h-4" />
                  {t.dlXlsx}
                </button>
                <button
                  type="button"
                  onClick={downloadCsv}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-900 text-sm font-medium rounded-lg cursor-pointer transition"
                >
                  <Download className="w-4 h-4" />
                  {t.dlCsv}
                </button>
              </>
            )}
          </div>

          {warn && <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3">{warn}</p>}

          {rows.length > 0 && (
            <div className="border border-zinc-200 rounded-lg overflow-hidden">
              <div className="bg-zinc-50 px-3 py-2 text-xs font-medium text-zinc-500 border-b border-zinc-200">
                {t.preview} ({rows.length} rows)
              </div>
              <div className="overflow-x-auto max-h-60">
                <table className="w-full text-xs text-start">
                  <tbody className="divide-y divide-zinc-100">
                    {rows.slice(0, 12).map((r, i) => (
                      <tr key={i}>
                        {r.map((cell, j) => (
                          <td key={j} className="px-3 py-1.5 border-e border-zinc-100 whitespace-nowrap text-zinc-700">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </ToolFrame>
  );
}