import React from 'react';
import { useTranslation } from 'react-i18next';

export const FinanceStatusLegend: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div className="flex flex-wrap items-center gap-6 mb-4 px-2">
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.4)]" />
        <span className="text-[10px] font-black uppercase tracking-tighter text-rose-600/60">
          {t('status_unpaid')} : <span className="font-medium normal-case">{t('admin:reminderNeeded')}</span>
        </span>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.4)]" />
        <span className="text-[10px] font-black uppercase tracking-tighter text-amber-600/60">
          {t('status_pending')} : <span className="font-medium normal-case">{t('admin:toVerify')}</span>
        </span>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-emerald-500/40" />
        <span className="text-[10px] font-black uppercase tracking-tighter text-emerald-600/40">
          {t('status_paid')} : <span className="font-medium normal-case">{t('admin:paymentReceived')}</span>
        </span>
      </div>
    </div>
  );
};
