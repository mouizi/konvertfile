import React from 'react';
import { FileEdit, ArrowRight } from 'lucide-react';
import ToolFrame from './ToolFrame';
import type { Lang } from '../../data/tools';

const TXT: Record<Lang, { title: string; sub: string; btn: string }> = {
  en: {
    title: 'Word-Style In-Place PDF Text Editor',
    sub: 'Edit existing PDF text, change fonts, find & replace, reorder pages, redact, and sign 100% locally.',
    btn: 'Open KonvertFile PDF Editor',
  },
  fr: {
    title: 'Éditeur de texte PDF complet',
    sub: 'Modifiez le texte existant du PDF, changez les polices, réorganisez les pages et signez localement.',
    btn: 'Ouvrir l’éditeur KonvertFile',
  },
  ar: {
    title: 'محرر نصوص PDF الاحترافي',
    sub: 'عدّل النصوص الأصلية داخل الـ PDF وغيّر الخطوط ورتّب الصفحات مجاناً وبخصوصية تامة.',
    btn: 'افتح محرر KonvertFile',
  },
  ru: {
    title: 'Полноценный текстовый редактор PDF',
    sub: 'Меняйте существующий текст внутри PDF как в Word, переставляйте страницы и подписывайте локально.',
    btn: 'Открыть редактор KonvertFile',
  },
};

export default function PdfEditor({ lang = 'en' }: { lang?: Lang }) {
  const t = TXT[lang] ?? TXT.en;

  return (
    <ToolFrame engineLabel="editor.konvertfile.com" accent="rose" lang={lang}>
      <div className="py-10 px-4 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
          <FileEdit className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-semibold text-zinc-900">{t.title}</h2>
        <p className="text-sm text-zinc-500 max-w-md mx-auto">{t.sub}</p>
        <a
          href="https://editor.konvertfile.com"
          className="inline-flex items-center gap-2 px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium rounded-xl transition"
        >
          {t.btn}
          <ArrowRight className="w-4 h-4" />
        </a>
      </div>
    </ToolFrame>
  );
}