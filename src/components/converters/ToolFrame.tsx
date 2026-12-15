import React from 'react';
import { ShieldCheck } from 'lucide-react';
import type { Lang } from '../../data/tools';
import { getUi } from '../../data/ui';

interface Props {
  engineLabel: string;
  accent?: 'orange' | 'rose' | 'teal';
  lang?: Lang;
  children: React.ReactNode;
}

const dotColor = {
  orange: 'bg-orange-500',
  rose: 'bg-rose-500',
  teal: 'bg-teal-500',
};

export default function ToolFrame({ engineLabel, accent = 'orange', lang = 'en', children }: Props) {
  const t = getUi(lang);

  return (
    <div className="bg-zinc-200/70 p-1.5 sm:p-2 rounded-2xl border border-zinc-300/80 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.08)]">
      <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
        <div className="bg-zinc-50 border-b border-zinc-200 px-4 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="w-2.5 h-2.5 rounded-full bg-zinc-300" />
              <span className="w-2.5 h-2.5 rounded-full bg-zinc-300" />
              <span className="w-2.5 h-2.5 rounded-full bg-zinc-300" />
            </div>
            <span className="h-3.5 w-px bg-zinc-200 mx-0.5 shrink-0" />
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-zinc-500 truncate">
              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor[accent]}`} />
              {engineLabel}
            </span>
          </div>

          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full shrink-0">
            <ShieldCheck className="w-3 h-3" />
            {t.zeroUploaded}
          </span>
        </div>

        <div className="p-5 sm:p-6 text-start">{children}</div>
      </div>
    </div>
  );
}