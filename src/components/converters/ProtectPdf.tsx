import React, { useState } from 'react';
import { Upload, Lock, Eye, EyeOff, Download } from 'lucide-react';
import ToolFrame from './ToolFrame';
import type { Lang } from '../../data/tools';

const TXT: Record<Lang, {
  select: string;
  hint: string;
  pwLabel: string;
  pwPlaceholder: string;
  allowPrint: string;
  allowCopy: string;
  protect: string;
  working: string;
  download: string;
}> = {
  en: {
    select: 'Select PDF file',
    hint: 'Encrypt PDF with AES-256 password locally — password never sent anywhere',
    pwLabel: 'Password to open PDF',
    pwPlaceholder: 'Enter a strong password...',
    allowPrint: 'Allow printing',
    allowCopy: 'Allow copying text',
    protect: 'Encrypt & Lock PDF',
    working: 'Encrypting...',
    download: 'Download Protected PDF',
  },
  fr: {
    select: 'Choisir un PDF',
    hint: 'Chiffrez votre PDF (AES-256) directement dans votre navigateur',
    pwLabel: 'Mot de passe pour ouvrir le PDF',
    pwPlaceholder: 'Entrez un mot de passe...',
    allowPrint: 'Autoriser l’impression',
    allowCopy: 'Autoriser la copie du texte',
    protect: 'Protéger le PDF',
    working: 'Chiffrement...',
    download: 'Télécharger le PDF protégé',
  },
  ar: {
    select: 'اختر ملف PDF',
    hint: 'تشفير وحماية ملف PDF بكلمة مرور AES-256 محلياً بالكامل',
    pwLabel: 'كلمة المرور لفتح الملف',
    pwPlaceholder: 'أدخل كلمة مرور قوية...',
    allowPrint: 'السماح بالطباعة',
    allowCopy: 'السماح بنسخ النص',
    protect: 'تشفير وحماية PDF',
    working: 'جاري التشفير...',
    download: 'تنزيل PDF المحمي',
  },
  ru: {
    select: 'Выбрать PDF файл',
    hint: 'Локальное шифрование PDF (AES-256) — пароль не покидает устройство',
    pwLabel: 'Пароль для открытия PDF',
    pwPlaceholder: 'Введите надёжный пароль...',
    allowPrint: 'Разрешить печать',
    allowCopy: 'Разрешить копирование текста',
    protect: 'Защитить паролем',
    working: 'Шифрование...',
    download: 'Скачать защищённый PDF',
  },
};

export default function ProtectPdf({ lang = 'en' }: { lang?: Lang }) {
  const t = TXT[lang] ?? TXT.en;
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [allowPrinting, setAllowPrinting] = useState(true);
  const [allowCopying, setAllowCopying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [outUrl, setOutUrl] = useState('');
  const [error, setError] = useState('');

  async function encrypt() {
    if (!file || !password) return;
    setBusy(true);
    setError('');
    try {
      const { encryptPDF } = await import('@pdfsmaller/pdf-encrypt');
      const raw = new Uint8Array(await file.arrayBuffer());
      const encrypted = await encryptPDF(raw, password, {
        ownerPassword: password,
        algorithm: 'AES-256',
        allowPrinting,
        allowCopying,
        allowModifying: false,
      });
      const blob = new Blob([new Uint8Array(encrypted)], { type: 'application/pdf' });
      setOutUrl(URL.createObjectURL(blob));
    } catch {
      setError('Could not encrypt this PDF.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <ToolFrame engineLabel="pdf-aes256.local" accent="rose" lang={lang}>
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
          <div className="max-w-sm">
            <label className="block text-xs font-medium text-zinc-600 mb-1.5">{t.pwLabel}</label>
            <div className="relative">
              <input
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.pwPlaceholder}
                className="w-full px-3 py-2 pe-10 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:border-rose-500"
              />
              <button
                type="button"
                onClick={() => setShowPw((s) => !s)}
                className="absolute inset-y-0 end-2.5 flex items-center text-zinc-400 hover:text-zinc-700 cursor-pointer"
              >
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-5 text-xs text-zinc-600">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={allowPrinting}
                onChange={(e) => setAllowPrinting(e.target.checked)}
                className="accent-rose-600"
              />
              {t.allowPrint}
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={allowCopying}
                onChange={(e) => setAllowCopying(e.target.checked)}
                className="accent-rose-600"
              />
              {t.allowCopy}
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={busy || !password}
              onClick={encrypt}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-zinc-900 text-white text-sm font-medium rounded-lg hover:bg-zinc-800 disabled:opacity-40 cursor-pointer transition"
            >
              <Lock className="w-4 h-4" />
              {busy ? t.working : t.protect}
            </button>

            {outUrl && (
              <a
                href={outUrl}
                download={`protected-${file.name}`}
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