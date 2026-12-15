import React, { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';
import type { Lang } from '../data/tools';
import { getUi } from '../data/ui';

export default function InstallBanner({ lang = 'en' }: { lang?: Lang }) {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showIosTip, setShowIosTip] = useState(false);
  const [visible, setVisible] = useState(false);
  const t = getUi(lang);

  useEffect(() => {
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
    const dismissedAt = localStorage.getItem('pc_install_dismissed');
    const recentlyDismissed =
      dismissedAt && Date.now() - Number(dismissedAt) < 7 * 24 * 60 * 60 * 1000;

    if (isStandalone || recentlyDismissed) return;

    const isIos = /iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (isIos) {
      setShowIosTip(true);
      setVisible(true);
      return;
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setVisible(true);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  async function handleInstall() {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice?.outcome === 'accepted') setVisible(false);
    setDeferredPrompt(null);
  }

  function dismiss() {
    localStorage.setItem('pc_install_dismissed', String(Date.now()));
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-80 z-50 bg-zinc-200/80 p-1 rounded-2xl border border-zinc-300 shadow-lg">
      <div className="bg-white rounded-xl border border-zinc-200 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-orange-600 text-white text-sm font-mono font-bold flex items-center justify-center shrink-0">
              K
            </span>
            <div>
              <p className="text-sm font-semibold text-zinc-900 leading-tight">{t.installTitle}</p>
              <p className="text-xs text-zinc-500 mt-0.5">
                {showIosTip ? t.installIos : t.installSub}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Close"
            className="text-zinc-400 hover:text-zinc-700 p-0.5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!showIosTip && (
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={handleInstall}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-medium rounded-lg cursor-pointer transition"
            >
              <Download className="w-3.5 h-3.5" />
              {t.installBtn}
            </button>
            <button
              type="button"
              onClick={dismiss}
              className="px-3 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-100 rounded-lg cursor-pointer transition"
            >
              {t.laterBtn}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}