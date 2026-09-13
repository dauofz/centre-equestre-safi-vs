import React from 'react';
import { useTranslation } from 'react-i18next';
import { Package, AlertTriangle } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { ActionMenu } from '../../ui/ActionMenu';

interface StockItem {
  id: string;
  name: string;
  quantity: number;
  threshold: number;
  unit: string;
  category?: string;
}

interface StockGridCardProps {
  item: StockItem;
  onEdit: (item: StockItem) => void;
  onArchive: (id: string) => void;
  onDelete: (id: string) => void;
}

export const StockGridCard: React.FC<StockGridCardProps> = ({
  item,
  onEdit,
  onArchive,
  onDelete,
}) => {
  const { t } = useTranslation();

  return (
    <div className="p-6 rounded-[32px] bg-white border border-olive/5 hover:border-gold transition-all group shadow-sm relative overflow-hidden">
      <div className="flex items-start justify-between mb-4">
        <div className="w-12 h-12 rounded-2xl bg-olive/5 flex items-center justify-center text-olive border border-olive/10 group-hover:bg-gold/20 transition-colors">
          <Package className="w-6 h-6" />
        </div>
        <div className="flex items-center gap-2">
          {item.quantity < item.threshold && (
            <div className="px-3 py-1 rounded-full bg-rose-100 text-rose-700 text-[9px] font-black uppercase tracking-wider flex items-center gap-1 animate-pulse">
              <AlertTriangle className="w-3 h-3" /> {t('stockAlert')}
            </div>
          )}
          <ActionMenu 
            variant="list"
            onOpen={() => onEdit(item)}
            onEdit={() => onEdit(item)}
            onArchive={() => onArchive(item.id)}
            onDelete={() => onDelete(item.id)}
          />
        </div>
      </div>
      <h5 className="text-lg font-bold text-olive mb-1">{item.name}</h5>
      <div className="flex flex-wrap gap-2 mb-4">
        {item.category && (
          <span className="px-2 py-0.5 rounded-md bg-olive/5 text-[8px] font-black uppercase text-olive/60 tracking-wider">
            {t(`stockCat.${item.category}`)}
          </span>
        )}
      </div>
      <div className="flex items-end gap-2 mb-4">
        <span className="text-3xl font-serif italic text-olive">{isNaN(item.quantity) ? '0' : item.quantity}</span>
        <span className="text-xs text-olive/40 font-mono mb-1">{item.unit}</span>
      </div>
      <div className="w-full h-1.5 bg-olive/5 rounded-full overflow-hidden">
        <div 
          className={cn(
            "h-full transition-all duration-1000",
            item.quantity < item.threshold ? "bg-rose-500" : "bg-emerald-500"
          )}
          style={{ width: `${Math.min((item.threshold > 0 ? (item.quantity / (item.threshold * 2)) * 100 : 100), 100)}%` }}
        />
      </div>
      <div className="flex justify-between items-center mt-2">
        <span className="text-[8px] uppercase font-black text-olive/30 tracking-widest">{t('threshold')}: {isNaN(item.threshold) ? '0' : item.threshold} {item.unit}</span>
      </div>
    </div>
  );
};
