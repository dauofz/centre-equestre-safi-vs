import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { Eye, RotateCcw, Trash2 } from 'lucide-react';
import { Tooltip } from '../../ui/Tooltip';

interface ArchiveGridCardProps {
  item: any;
  activeTab: string;
  collection: string;
  onViewDetails: (type: string, item: any) => void;
  onRestore: (collection: string, id: string) => void;
  onPermanentDelete: (collection: string, id: string) => void;
}

export const ArchiveGridCard: React.FC<ArchiveGridCardProps> = ({
  item, activeTab, collection, onViewDetails, onRestore, onPermanentDelete
}) => {
  const { t } = useTranslation();

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="p-8 rounded-[40px] bg-white border border-olive/5 hover:border-amber-500/30 transition-all group relative overflow-hidden shadow-sm hover:shadow-md"
    >
      <div className="flex items-start justify-between mb-6">
        {item.portraitUrl && item.portraitUrl.trim() !== "" ? (
          <img src={item.portraitUrl} alt="" className="w-16 h-16 rounded-[24px] object-cover border-2 border-cream shadow-sm" />
        ) : (
          <div className="w-16 h-16 rounded-[24px] bg-amber-50 flex items-center justify-center font-serif text-2xl italic text-amber-700 border border-amber-100 uppercase">
            {(item.displayName || item.name || item.itemName || '?')[0]}
          </div>
        )}
        <div className="flex flex-col items-end gap-2">
          <div className="px-3 py-1 rounded-full bg-amber-100 text-amber-700 text-[9px] font-black uppercase tracking-wider">
            {t('archived')}
          </div>
          {item.roles && (
            <div className="flex flex-wrap gap-1 justify-end max-w-[150px]">
              {item.roles.map((r: string) => (
                <span key={r} className="text-[7px] font-black uppercase tracking-tighter text-olive/30 px-1.5 py-0.5 bg-olive/5 rounded-md">
                  {r}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="space-y-1 mb-8">
        <h5 className="font-bold text-lg text-olive truncate">{item.displayName || item.name || item.itemName}</h5>
        <p className="text-xs text-olive/40 truncate italic">{item.email || item.category || item.description || t('noDescription')}</p>
      </div>

      <div className="flex items-center justify-center gap-4 pt-6 border-t border-olive/5 mt-auto">
        <Tooltip content={t('view_archive')}>
          <button
            onClick={() => onViewDetails(activeTab, item)}
            className="w-12 h-12 rounded-2xl bg-white border border-olive/10 flex items-center justify-center text-olive hover:bg-gold/10 hover:border-gold/30 hover:text-gold transition-all shadow-sm"
          >
            <Eye className="w-5 h-5" />
          </button>
        </Tooltip>
        <Tooltip content={t('restore_archive')}>
          <button
            onClick={() => onRestore(collection, item.uid || item.id)}
            className="w-12 h-12 rounded-2xl bg-white border border-emerald-100 flex items-center justify-center text-emerald-600 hover:bg-emerald-50 hover:border-emerald-300 transition-all shadow-sm"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </Tooltip>
        <Tooltip content={t('delete_archive')}>
          <button
            onClick={() => onPermanentDelete(collection, item.uid || item.id)}
            className="w-12 h-12 rounded-2xl bg-white border border-rose-100 flex items-center justify-center text-rose-500 hover:bg-rose-50 hover:border-rose-300 transition-all shadow-sm"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </Tooltip>
      </div>
    </motion.div>
  );
};
