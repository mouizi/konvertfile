import React, { useEffect, useState } from 'react';
import { Upload } from 'lucide-react';
import ToolFrame from './ToolFrame';
import type { Lang } from '../../data/tools';

const LABELS: Record<Lang, { openBtn: string; hint: string; loading: string }> = {
  en: {
    openBtn: 'Open PDF file',
    hint: 'or drop any PDF directly into the studio below · Annotate, redact, sign, forms & pages',
    loading: 'Loading PDF Studio...',
  },
  fr: {
    openBtn: 'Ouvrir un PDF',
    hint: 'ou déposez un PDF ci-dessous · Annoter, biffer, signer, formulaires et pages',
    loading: 'Chargement du studio PDF...',
  },
  ar: {
    openBtn: 'فتح ملف PDF',
    hint: 'أو اسحب ملف PDF للأسفل · تعليقات، طمس، توقيع، نماذج وإدارة الصفحات',
    loading: 'جاري تحميل محرر PDF...',
  },
  ru: {
    openBtn: 'Открыть PDF',
    hint: 'или перетащите PDF в окно ниже · Текст, замазка, подпись, формы и страницы',
    loading: 'Загрузка PDF-студии...',
  },
};

export default function PdfEditor({ lang = 'en' }: { lang?: Lang }) {
  const [Viewer, setViewer] = useState<React.ComponentType<any> | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const t = LABELS[lang] ?? LABELS.en;

  useEffect(() => {
    let mounted = true;
    import('@embedpdf/viewer-react').then((mod) => {
      if (mounted) setViewer(() => mod.PDFViewer);
    });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <ToolFrame engineLabel="embedpdf-studio.local" accent="rose" lang={lang}>
      <div className="space-y-3">
        {/* Quick File Picker Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-zinc-50 border border-zinc-200 rounded-xl p-3">
          <label className="inline-flex items-center gap-2 px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs sm:text-sm font-medium rounded-lg cursor-pointer transition shrink-0">
            <Upload className="w-4 h-4" />
            {t.openBtn}
            <input
              type="file"
              accept="application/pdf,.pdf"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </label>
          <span className="text-xs text-zinc-500">
            {file ? file.name : t.hint}
          </span>
        </div>

        {/* Full EmbedPDF Studio (Larger Height) */}
        <div className="rounded-xl overflow-hidden border border-zinc-200 bg-zinc-100">
          {Viewer ? (
            <Viewer
              src={file ?? undefined}
              locale={lang}
              theme={{ preference: 'light', accent: '#EA580C' }}
              style={{ width: '100%', height: '85vh', minHeight: '740px' }}
            />
          ) : (
            <div className="h-[740px] flex items-center justify-center text-sm text-zinc-500">
              {t.loading}
            </div>
          )}
        </div>
      </div>
    </ToolFrame>
  );
}