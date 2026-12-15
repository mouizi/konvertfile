import React, { useEffect, useRef, useState } from 'react';
import { Upload, Download, PenTool, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import ToolFrame from './ToolFrame';
import type { Lang } from '../../data/tools';

interface Placement {
  pageIndex: number; // 0-based
  rx: number; // 0..1 from left
  ry: number; // 0..1 from top
  scale: number; // fraction of page width
}

const SIGN_UI: Record<Lang, {
  step1: string;
  drawTab: string;
  typeTab: string;
  typePlaceholder: string;
  inkLabel: string;
  clearSig: string;
  downloadPng: string;
  step2: string;
  selectPdf: string;
  pdfHint: string;
  clickHint: string;
  sizeLabel: string;
  undoMark: string;
  signDownload: string;
  signing: string;
  pageLabel: string;
}> = {
  en: {
    step1: '1. Create your signature',
    drawTab: 'Draw',
    typeTab: 'Type',
    typePlaceholder: 'Type your full name...',
    inkLabel: 'Ink',
    clearSig: 'Clear',
    downloadPng: 'Download PNG (for Word / Docs)',
    step2: '2. Upload PDF & click where to sign',
    selectPdf: 'Select PDF file',
    pdfHint: 'Processed 100% locally in your browser',
    clickHint: 'Click anywhere on the page below to place your signature',
    sizeLabel: 'Size',
    undoMark: 'Remove signature from page',
    signDownload: 'Sign & Download PDF',
    signing: 'Signing PDF...',
    pageLabel: 'Page',
  },
  fr: {
    step1: '1. Créez votre signature',
    drawTab: 'Dessiner',
    typeTab: 'Écrire',
    typePlaceholder: 'Tapez votre nom...',
    inkLabel: 'Encre',
    clearSig: 'Effacer',
    downloadPng: 'Télécharger PNG (pour Word)',
    step2: '2. Importez le PDF et cliquez pour signer',
    selectPdf: 'Choisir un PDF',
    pdfHint: 'Traitement 100% local dans le navigateur',
    clickHint: 'Cliquez n’importe où sur la page pour placer la signature',
    sizeLabel: 'Taille',
    undoMark: 'Retirer de la page',
    signDownload: 'Signer et Télécharger PDF',
    signing: 'Signature...',
    pageLabel: 'Page',
  },
  ar: {
    step1: '1. أنشئ توقيعك',
    drawTab: 'رسم',
    typeTab: 'كتابة',
    typePlaceholder: 'اكتب اسمك الكامل...',
    inkLabel: 'اللون',
    clearSig: 'مسح',
    downloadPng: 'تنزيل التوقيع PNG (لوورد)',
    step2: '2. ارفع ملف PDF واضغط مكان التوقيع',
    selectPdf: 'اختر ملف PDF',
    pdfHint: 'يعمل محلياً 100% داخل جهازك',
    clickHint: 'اضغط في أي مكان على الصفحة بالأسفل لوضع توقيعك',
    sizeLabel: 'الحجم',
    undoMark: 'إزالة التوقيع من الصفحة',
    signDownload: 'توقيع وتنزيل PDF',
    signing: 'جاري التوقيع...',
    pageLabel: 'صفحة',
  },
  ru: {
    step1: '1. Создайте подпись',
    drawTab: 'Нарисовать',
    typeTab: 'Написать',
    typePlaceholder: 'Введите ваше имя...',
    inkLabel: 'Цвет',
    clearSig: 'Очистить',
    downloadPng: 'Скачать PNG (для Word)',
    step2: '2. Выберите PDF и кликните место подписи',
    selectPdf: 'Выбрать PDF файл',
    pdfHint: '100% локально в вашем браузере',
    clickHint: 'Кликните в любом месте страницы ниже, чтобы поставить подпись',
    sizeLabel: 'Размер',
    undoMark: 'Убрать со страницы',
    signDownload: 'Подписать и скачать PDF',
    signing: 'Подписание...',
    pageLabel: 'Стр.',
  },
};

export default function SignPdf({ lang = 'en' }: { lang?: Lang }) {
  const t = SIGN_UI[lang] ?? SIGN_UI.en;

  const sigCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const pdfCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);

  const [mode, setMode] = useState<'draw' | 'type'>('draw');
  const [typedName, setTypedName] = useState('');
  const [inkColor, setInkColor] = useState('#111827');
  const [sigDataUrl, setSigDataUrl] = useState('');

  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfDocProxy, setPdfDocProxy] = useState<any>(null);
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [sigScale, setSigScale] = useState(0.22);
  const [placements, setPlacements] = useState<Placement[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Render typed signature whenever text or color changes in 'type' mode
  useEffect(() => {
    if (mode !== 'type') return;
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (typedName.trim()) {
      ctx.fillStyle = inkColor;
      ctx.font = 'italic 52px Georgia, "Times New Roman", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(typedName.trim(), canvas.width / 2, canvas.height / 2, canvas.width - 24);
      setSigDataUrl(canvas.toDataURL('image/png'));
    } else {
      setSigDataUrl('');
    }
  }, [mode, typedName, inkColor]);

  // Render selected PDF page preview
  useEffect(() => {
    if (!pdfDocProxy || !pdfCanvasRef.current) return;
    let cancelled = false;

    (async () => {
      const page = await pdfDocProxy.getPage(currentPage);
      if (cancelled || !pdfCanvasRef.current) return;
      const viewport = page.getViewport({ scale: 1.5 });
      const canvas = pdfCanvasRef.current;
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const ctx = canvas.getContext('2d')!;
      await page.render({ canvasContext: ctx, viewport, canvas } as any).promise;
    })();

    return () => {
      cancelled = true;
    };
  }, [pdfDocProxy, currentPage]);

  function getPointerPos(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = sigCanvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function startDraw(e: React.PointerEvent<HTMLCanvasElement>) {
    if (mode !== 'draw') return;
    const canvas = sigCanvasRef.current!;
    canvas.setPointerCapture(e.pointerId);
    const ctx = canvas.getContext('2d')!;
    const { x, y } = getPointerPos(e);
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    drawingRef.current = true;
  }

  function moveDraw(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current || mode !== 'draw') return;
    const ctx = sigCanvasRef.current!.getContext('2d')!;
    const { x, y } = getPointerPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  }

  function endDraw() {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    setSigDataUrl(sigCanvasRef.current!.toDataURL('image/png'));
  }

  function clearSignature() {
    const canvas = sigCanvasRef.current!;
    canvas.getContext('2d')!.clearRect(0, 0, canvas.width, canvas.height);
    setTypedName('');
    setSigDataUrl('');
  }

  async function onPickPdf(files: FileList | null) {
    if (!files || files.length === 0) return;
    const file = files[0];
    setError('');
    setPlacements([]);
    try {
      const pdfjsLib = await import('pdfjs-dist');
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
      const data = new Uint8Array(await file.arrayBuffer());
      const proxy = await pdfjsLib.getDocument({ data }).promise;
      setPdfFile(file);
      setPdfDocProxy(proxy);
      setNumPages(proxy.numPages);
      setCurrentPage(1);
    } catch {
      setError('Could not load PDF preview. Make sure the file is not encrypted.');
    }
  }

  function placeOnPage(e: React.MouseEvent<HTMLDivElement>) {
    if (!sigDataUrl) {
      setError('Create or draw your signature in Step 1 first.');
      return;
    }
    setError('');
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / rect.width;
    const ry = (e.clientY - rect.top) / rect.height;

    setPlacements((prev) => [
      ...prev.filter((p) => p.pageIndex !== currentPage - 1),
      { pageIndex: currentPage - 1, rx, ry, scale: sigScale },
    ]);
  }

  async function exportSignedPdf() {
    if (!pdfFile || !sigDataUrl || placements.length === 0) return;
    setBusy(true);
    setError('');

    try {
      const { PDFDocument } = await import('pdf-lib');
      const pdfDoc = await PDFDocument.load(await pdfFile.arrayBuffer());
      const pngBytes = await fetch(sigDataUrl).then((r) => r.arrayBuffer());
      const sigImage = await pdfDoc.embedPng(pngBytes);
      const pages = pdfDoc.getPages();

      const canvasAspect = sigCanvasRef.current!.height / sigCanvasRef.current!.width;

      for (const p of placements) {
        const page = pages[p.pageIndex];
        if (!page) continue;
        const { width: pdfW, height: pdfH } = page.getSize();
        const sigW = pdfW * p.scale;
        const sigH = sigW * canvasAspect;

        page.drawImage(sigImage, {
          x: p.rx * pdfW - sigW / 2,
          y: pdfH - p.ry * pdfH - sigH / 2,
          width: sigW,
          height: sigH,
        });
      }

      const outBytes = await pdfDoc.save();
      const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `signed-${pdfFile.name}`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch {
      setError('Failed to sign PDF.');
    } finally {
      setBusy(false);
    }
  }

  const currentPlacement = placements.find((p) => p.pageIndex === currentPage - 1);

  return (
    <ToolFrame engineLabel="pdf-sign.local" accent="rose" lang={lang}>
      <div className="space-y-6">
        {/* Step 1: Signature Pad */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
              <PenTool className="w-3.5 h-3.5 text-rose-600" />
              {t.step1}
            </span>

            <div className="flex items-center gap-3">
              <div className="inline-flex bg-zinc-100 p-0.5 rounded-lg border border-zinc-200 text-xs">
                <button
                  type="button"
                  onClick={() => { setMode('draw'); clearSignature(); }}
                  className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                    mode === 'draw' ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-500'
                  }`}
                >
                  {t.drawTab}
                </button>
                <button
                  type="button"
                  onClick={() => { setMode('type'); clearSignature(); }}
                  className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                    mode === 'type' ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-500'
                  }`}
                >
                  {t.typeTab}
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                {['#111827', '#1D4ED8', '#DC2626'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setInkColor(c)}
                    className={`w-4 h-4 rounded-full border cursor-pointer ${
                      inkColor === c ? 'ring-2 ring-offset-1 ring-zinc-900' : 'border-zinc-300'
                    }`}
                    style={{ backgroundColor: c }}
                    aria-label={t.inkLabel}
                  />
                ))}
              </div>
            </div>
          </div>

          {mode === 'type' && (
            <input
              type="text"
              value={typedName}
              onChange={(e) => setTypedName(e.target.value)}
              placeholder={t.typePlaceholder}
              className="w-full mb-2.5 px-3 py-2 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:border-rose-500"
            />
          )}

          <div className="relative rounded-xl border border-zinc-300 bg-[radial-gradient(#e4e4e7_1px,transparent_1px)] [background-size:12px_12px] overflow-hidden">
            <canvas
              ref={sigCanvasRef}
              width={520}
              height={160}
              onPointerDown={startDraw}
              onPointerMove={moveDraw}
              onPointerUp={endDraw}
              onPointerCancel={endDraw}
              className="w-full h-36 touch-none cursor-crosshair block"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 mt-2">
            <button
              type="button"
              onClick={clearSignature}
              className="inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-900 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {t.clearSig}
            </button>

            {sigDataUrl && (
              <a
                href={sigDataUrl}
                download="signature.png"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 bg-zinc-100 hover:bg-zinc-200 px-3 py-1.5 rounded-lg transition"
              >
                <Download className="w-3.5 h-3.5" />
                {t.downloadPng}
              </a>
            )}
          </div>
        </div>

        {/* Step 2: PDF Upload + Click to Place */}
        <div className="pt-5 border-t border-zinc-200">
          <div className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-3">
            {t.step2}
          </div>

          {!pdfFile ? (
            <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-300 bg-zinc-50/70 hover:border-rose-400 hover:bg-rose-50/30 py-9 px-4 cursor-pointer transition">
              <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mb-2.5">
                <Upload className="w-5 h-5" />
              </div>
              <span className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium rounded-lg mb-1.5 transition">
                {t.selectPdf}
              </span>
              <span className="text-xs text-zinc-500">{t.pdfHint}</span>
              <input type="file" accept="application/pdf,.pdf" className="hidden" onChange={(e) => onPickPdf(e.target.files)} />
            </label>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-zinc-50 border border-zinc-200 rounded-lg px-3.5 py-2 text-xs">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => setCurrentPage((p) => p - 1)}
                    className="p-1 bg-white border border-zinc-200 rounded disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="font-mono">
                    {t.pageLabel} {currentPage} / {numPages}
                  </span>
                  <button
                    type="button"
                    disabled={currentPage >= numPages}
                    onClick={() => setCurrentPage((p) => p + 1)}
                    className="p-1 bg-white border border-zinc-200 rounded disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <label className="flex items-center gap-2 text-zinc-600">
                  <span>{t.sizeLabel}:</span>
                  <input
                    type="range"
                    min="0.12"
                    max="0.4"
                    step="0.02"
                    value={sigScale}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setSigScale(val);
                      setPlacements((prev) =>
                        prev.map((p) => (p.pageIndex === currentPage - 1 ? { ...p, scale: val } : p))
                      );
                    }}
                    className="w-20 accent-rose-600 cursor-pointer"
                  />
                </label>

                <label className="text-rose-600 hover:underline cursor-pointer font-medium">
                  Change PDF
                  <input type="file" accept="application/pdf,.pdf" className="hidden" onChange={(e) => onPickPdf(e.target.files)} />
                </label>
              </div>

              <p className="text-xs text-zinc-500">{t.clickHint}</p>

              {/* Clickable PDF Preview */}
              <div
                onClick={placeOnPage}
                className="relative border border-zinc-300 rounded-lg overflow-hidden bg-zinc-100 cursor-crosshair select-none mx-auto"
              >
                <canvas ref={pdfCanvasRef} className="w-full h-auto block" />
                {currentPlacement && sigDataUrl && (
                  <img
                    src={sigDataUrl}
                    alt="Signature placement"
                    className="absolute pointer-events-none border border-dashed border-rose-500 bg-white/30 rounded"
                    style={{
                      left: `${currentPlacement.rx * 100}%`,
                      top: `${currentPlacement.ry * 100}%`,
                      width: `${currentPlacement.scale * 100}%`,
                      transform: 'translate(-50%, -50%)',
                    }}
                  />
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                {currentPlacement ? (
                  <button
                    type="button"
                    onClick={() =>
                      setPlacements((prev) => prev.filter((p) => p.pageIndex !== currentPage - 1))
                    }
                    className="text-xs text-zinc-500 hover:text-zinc-900 cursor-pointer"
                  >
                    {t.undoMark}
                  </button>
                ) : (
                  <span />
                )}

                <button
                  type="button"
                  disabled={busy || placements.length === 0}
                  onClick={exportSignedPdf}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white text-sm font-medium rounded-lg cursor-pointer transition"
                >
                  <Download className="w-4 h-4" />
                  {busy ? t.signing : t.signDownload}
                </button>
              </div>
            </div>
          )}

          {error && <p className="mt-3 text-xs text-rose-600">{error}</p>}
        </div>
      </div>
    </ToolFrame>
  );
}