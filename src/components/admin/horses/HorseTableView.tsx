import React from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../../lib/utils';
import { Horse } from '../../../types';
import { ActionMenu } from '../../ui/ActionMenu';

interface HorseTableViewProps {
  horses: Horse[];
  onSelect: (h: Horse) => void;
  onEdit: (h: Horse) => void;
  onArchive: (h: Horse) => void;
  onDelete: (h: Horse) => void;
}

export const HorseTableView: React.FC<HorseTableViewProps> = ({
  horses,
  onSelect,
  onEdit,
  onArchive,
  onDelete
}) => {
  const { t } = useTranslation();

  return (
    <div className="bg-white rounded-[40px] shadow-sm border border-olive/5 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
      <table className="w-full text-left border-collapse min-w-[700px] md:min-w-0">
        <thead>
          <tr className="bg-olive/[0.02] border-b border-olive/5">
            <th className="px-6 sm:px-8 py-6 text-[10px] font-black uppercase tracking-widest text-olive/40">{t('horseName')}</th>
            <th className="px-4 sm:px-8 py-6 text-[10px] font-black uppercase tracking-widest text-olive/40 hidden sm:table-cell">{t('race')}</th>
            <th className="px-4 sm:px-8 py-6 text-[10px] font-black uppercase tracking-widest text-olive/40">{t('status')}</th>
            <th className="px-4 sm:px-8 py-6 text-[10px] font-black uppercase tracking-widest text-olive/40 hidden md:table-cell">{t('health')}</th>
            <th className="px-4 sm:px-8 py-6 text-right text-[10px] font-black uppercase tracking-widest text-olive/40">{t('actions')}</th>
          </tr>
        </thead>
        <tbody>
          {horses.map(h => (
            <tr key={h.id || h.uid} className="border-b border-olive/5 hover:bg-olive/[0.01] transition-colors group">
              <td className="px-6 sm:px-8 py-6">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl overflow-hidden bg-olive/5 shrink-0 border border-olive/5">
                    <img 
                      src={h.portraitUrl || `https://picsum.photos/seed/${h.id}/200/200`} 
                      alt={h.name} 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="font-serif italic text-lg sm:text-xl text-olive group-hover:text-gold transition-colors">{h.name}</span>
                </div>
              </td>
              <td className="px-4 sm:px-8 py-6 hidden sm:table-cell">
                <span className="text-sm font-bold text-olive/60">{h.breed || '—'}</span>
              </td>
              <td className="px-4 sm:px-8 py-6">
                 <span className={cn(
                  "text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full",
                  h.status === 'Active' ? "bg-emerald-50 text-emerald-600" : "bg-gold/5 text-gold"
                )}>
                  {t(`status_${(h.status || 'Active').toLowerCase()}`) || t('status_default')}
                </span>
              </td>
              <td className="px-4 sm:px-8 py-6 hidden md:table-cell">
                 <div className="flex items-center gap-2">
                    <div className={cn("w-2 h-2 rounded-full", h.healthStatus === 'healthy' ? "bg-emerald-500" : "bg-rose-500 animate-pulse")}></div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-olive/60">{t(`status_${h.healthStatus || 'healthy'}_badge`)}</span>
                 </div>
              </td>
              <td className="px-6 sm:px-8 py-6">
                <div className="flex items-center justify-end">
                  <ActionMenu 
                    onOpen={() => onSelect(h)}
                    onEdit={() => onEdit(h)}
                    onArchive={() => onArchive(h)}
                    onDelete={() => onDelete(h)}
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {horses.length === 0 && (
        <div className="py-20 text-center">
          <p className="text-sm text-olive/30 italic font-bold">{t('noData')}</p>
        </div>
      )}
    </div>
  );
};
