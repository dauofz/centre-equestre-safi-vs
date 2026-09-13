import React from 'react';
import { cn } from '../../../lib/utils';
import type { LanguageEntry } from './types';

interface LanguageToggleRowProps {
  code: string;
  data: LanguageEntry;
  displayName: string;
  saving: boolean;
  onToggle: (code: string, type: 'panel' | 'vitrine') => void;
}

export const LanguageToggleRow: React.FC<LanguageToggleRowProps> = ({
  code,
  data,
  displayName,
  saving,
  onToggle,
}) => {
  return (
    <div
      className={cn(
        "p-6 rounded-[32px] border transition-all flex flex-col md:flex-row md:items-center justify-between gap-6",
        (data.panel || data.vitrine) ? "bg-white border-gold/20 shadow-sm" : "bg-olive/[0.02] border-olive/5 opacity-60"
      )}
    >
      <div className="flex items-center gap-4">
        <div className="px-3 py-1 rounded-lg bg-olive/5 text-xs font-black text-olive uppercase tracking-widest">
          {code}
        </div>
        <span className="font-bold text-olive">{displayName}</span>
      </div>

      <div className="flex items-center gap-8">
        {/* Panel Toggle */}
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-black uppercase text-olive/40">👨💼 Staff</span>
          <button
            onClick={() => onToggle(code, 'panel')}
            disabled={saving || (code === 'fr')}
            className={cn(
              "w-12 h-6 rounded-full transition-all relative",
              data.panel ? "bg-emerald-500" : "bg-olive/10",
              (code === 'fr' || saving) && "opacity-50 cursor-not-allowed"
            )}
          >
            <div className={cn(
              "absolute top-1 w-4 h-4 rounded-full bg-white transition-all shadow-sm",
              data.panel ? "left-7" : "left-1"
            )} />
          </button>
        </div>

        {/* Vitrine Toggle */}
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-black uppercase text-olive/40">🌐 Client</span>
          <button
            onClick={() => onToggle(code, 'vitrine')}
            disabled={saving}
            className={cn(
              "w-12 h-6 rounded-full transition-all relative",
              data.vitrine ? "bg-gold" : "bg-olive/10",
              saving && "opacity-50 cursor-not-allowed"
            )}
          >
            <div className={cn(
              "absolute top-1 w-4 h-4 rounded-full bg-white transition-all shadow-sm",
              data.vitrine ? "left-7" : "left-1"
            )} />
          </button>
        </div>
      </div>
    </div>
  );
};
