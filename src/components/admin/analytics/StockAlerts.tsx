import React from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '../../ui/Icon';
import { cn } from '../../../lib/utils';
import { ChartBox } from './ChartBox';

interface StockAlertsProps {
  stocks: any[];
}

export const StockAlerts: React.FC<StockAlertsProps> = ({ stocks }) => {
  const { t } = useTranslation();
  const criticalItems = stocks?.filter((s: any) => s.quantity <= s.threshold) || [];

  return (
    <ChartBox title="Niveaux de Stocks" description="Articles sous le seuil critique" className="lg:col-span-2" icon={<Icon name="Package" />}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
        {criticalItems.map((item: any) => (
          <div key={item.id} className="flex items-center justify-between p-4 bg-stone-50 rounded-2xl border border-stone-100 hover:border-amber-200 transition-colors">
            <div className="flex items-center gap-4">
              <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center",
                item.quantity === 0 ? "bg-rose-100 text-rose-600" : "bg-amber-100 text-amber-600")}>
                <Icon name="AlertTriangle" className="w-5 h-5" />
              </div>
              <div>
                <h6 className="text-sm font-bold text-stone-800 line-clamp-1">{item.name}</h6>
                <p className="text-[9px] font-black uppercase text-stone-400">{t(`stockCat.${item.category}`) || t('other')}</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs font-black text-rose-600">{item.quantity} {item.unit}</div>
              <div className="text-[8px] font-bold text-stone-400">Seuil: {item.threshold}</div>
            </div>
          </div>
        ))}
        {criticalItems.length === 0 && (
          <div className="col-span-full h-full flex flex-col items-center justify-center py-20 opacity-20">
            <CheckCircle2 className="w-16 h-16 mb-4" />
            <p className="text-sm font-bold uppercase tracking-widest">Tous les stocks sont à jour</p>
          </div>
        )}
      </div>
    </ChartBox>
  );
};
