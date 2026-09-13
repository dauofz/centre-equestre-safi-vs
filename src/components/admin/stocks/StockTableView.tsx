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

interface StockTableViewProps {
  items: StockItem[];
  onEdit: (item: StockItem) => void;
  onArchive: (id: string) => void;
  onDelete: (id: string) => void;
}

export const StockTableView: React.FC<StockTableViewProps> = ({
  items,
  onEdit,
  onArchive,
  onDelete,
}) => {
  const { t } = useTranslation();

  return (
    <div className="bg-white rounded-3xl border border-olive/5 overflow-hidden">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-olive/[0.02] border-b border-olive/5">
            <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-olive/40">{t('name')}</th>
            <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-olive/40">{t('quantity')}</th>
            <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-olive/40">{t('threshold')}</th>
            <th className="px-8 py-6 text-right text-[10px] font-black uppercase tracking-widest text-olive/40">{t('actions')}</th>
          </tr>
        </thead>
        <tbody>
          {items.map(item => (
            <tr key={item.id} className="border-b border-olive/5 hover:bg-olive/[0.01] transition-colors group">
              <td className="px-8 py-6">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-olive/5 flex items-center justify-center text-olive border border-olive/10 group-hover:bg-gold/20 transition-colors">
                    <Package className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-olive">{item.name}</p>
                    {item.quantity < item.threshold && (
                      <span className="text-[8px] font-black uppercase text-rose-500 flex items-center gap-1">
                        <AlertTriangle className="w-2 h-2" /> {t('stockAlert')}
                      </span>
                    )}
                  </div>
                </div>
              </td>
              <td className="px-8 py-6">
                <span className="text-lg font-serif italic text-olive">{item.quantity}</span>
                <span className="ml-1 text-xs text-olive/40 font-mono">{item.unit}</span>
              </td>
              <td className="px-8 py-6">
                <span className="text-sm font-bold text-olive/40">{item.threshold} {item.unit}</span>
              </td>
              <td className="px-8 py-6">
                <div className="flex justify-end">
                  <ActionMenu 
                    variant="list"
                    onOpen={() => onEdit(item)}
                    onEdit={() => onEdit(item)}
                    onArchive={() => onArchive(item.id)}
                    onDelete={() => onDelete(item.id)}
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
