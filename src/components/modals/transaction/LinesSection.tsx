import React from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Trash2, Info, BadgeCent } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { Tooltip } from '../../ui/Tooltip';
import { HelpIcon } from '../shared';
import { TransactionData, TransactionLine } from '../../../types';

interface LinesSectionProps {
  formData: Partial<TransactionData>;
  setFormData: (data: any) => void;
  addLine: () => void;
  removeLine: (id: string) => void;
  updateLine: (id: string, updates: Partial<TransactionLine>) => void;
}

export const LinesSection: React.FC<LinesSectionProps> = ({
  formData,
  setFormData,
  addLine,
  removeLine,
  updateLine
}) => {
  const { t } = useTranslation();
  const isPayment = formData.type === 'payment';

  const getFontSize = (val: number | string) => {
    const str = val.toString();
    const len = str.length;
    if (len > 12) return 'text-base';
    if (len > 10) return 'text-lg';
    if (len > 8) return 'text-xl md:text-2xl';
    if (len > 6) return 'text-2xl md:text-3xl';
    return 'text-3xl md:text-4xl';
  };

  if (isPayment) {
    return (
      <div className="bg-white rounded-[32px] p-8 border border-gold/20 shadow-sm space-y-6">
        <div className="flex items-center gap-2 mb-1">
          <BadgeCent className="w-4 h-4 text-gold" />
          <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 font-black">{t('modals.amountPaid')}</label>
          <HelpIcon text={t('modals.amountHelp')} />
        </div>
        <div className="relative group max-w-sm">
          <input 
            type="number"
            className="w-full bg-[#FAFAF8] rounded-2xl border-none focus:ring-2 focus:ring-gold py-6 px-8 font-black text-olive text-3xl text-right pr-20"
            value={formData.totalTTC || 0}
            onChange={e => setFormData({
              ...formData, 
              totalTTC: parseFloat(e.target.value) || 0, 
              amountPaid: parseFloat(e.target.value) || 0
            })}
            placeholder="0.00"
            required
          />
          <span className="absolute right-8 top-1/2 -translate-y-1/2 font-serif italic text-xl text-olive/20">MAD</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-2">
          <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-olive/30 italic">{t('modals.linesTitle')}</h4>
          <Tooltip content={t('modals.linesTitleHelp') || "Les lignes de détail constituent le cœur du document."}>
            <Info className="w-3 h-3 text-olive/20 cursor-help" />
          </Tooltip>
        </div>
        <Tooltip content={t('modals.addLineHelp') || "Ajoutez une ligne par prestation."}>
          <button
            type="button"
            onClick={addLine}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gold/10 text-gold hover:bg-gold/20 transition-all text-[9px] font-black uppercase tracking-widest"
          >
            <Plus className="w-3 h-3" />
            {t('modals.addline')}
          </button>
        </Tooltip>
      </div>

      <div className="space-y-3">
        {(!formData.lines || formData.lines.length === 0) ? (
          <div className="bg-[#FAFAF8] rounded-[32px] border-2 border-dashed border-olive/10 p-12 text-center space-y-4">
            <div className="w-16 h-16 bg-white rounded-[24px] shadow-sm flex items-center justify-center mx-auto">
              <BadgeCent className="w-8 h-8 text-olive/20" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-black uppercase tracking-widest text-olive/40 italic">{t('noTransactions')}</p>
              <p className="text-[10px] font-bold text-olive/20">{t('modals.categoryPlaceholder')}</p>
            </div>
            <button
              type="button"
              onClick={addLine}
              className="px-8 py-4 rounded-2xl bg-white border border-gold text-gold text-[10px] font-black uppercase tracking-widest hover:bg-gold hover:text-white transition-all shadow-sm"
            >
              {t('modals.addline')}
            </button>
          </div>
        ) : (
          formData.lines.map((line) => (
            <div 
              key={line.id}
              className="bg-white rounded-[24px] border border-olive/5 p-5 shadow-sm hover:border-gold/20 transition-all group"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                <div className="md:col-span-4 lg:col-span-4 space-y-1">
                  <div className="flex items-center gap-2 mb-1">
                    <label className="text-[8px] uppercase font-black tracking-widest text-olive/30 italic">{t('modals.designation')} <span className="text-gold">*</span></label>
                  </div>
                  <input 
                    required
                    placeholder={t('modals.designationPlaceholder') || t('modals.designation') || "Ex : Pension mensuelle, Stage voltige..."}
                    className="w-full bg-transparent border-0 p-0 font-bold text-sm text-olive placeholder:text-olive/20 focus:ring-0"
                    value={line.designation}
                    onChange={e => updateLine(line.id, { designation: e.target.value })}
                  />
                </div>
                <div className="md:col-span-1 lg:col-span-1.5">
                  <div className="flex items-center gap-2 mb-1">
                    <label className="text-[8px] uppercase font-black tracking-widest text-olive/30 text-center w-full italic">{t('modals.quantity')} <span className="text-gold">*</span></label>
                  </div>
                  <div className="flex items-center bg-[#FAFAF8] rounded-xl px-2 py-2 ring-1 ring-olive/[0.03]">
                    <input 
                      type="number"
                      className="w-full bg-transparent border-0 p-0 font-black text-olive text-center text-sm focus:ring-0"
                      value={line.quantity || ''}
                      onChange={e => updateLine(line.id, { quantity: parseFloat(e.target.value) || 0 })}
                      placeholder="1"
                    />
                  </div>
                </div>
                <div className="md:col-span-4 lg:col-span-4">
                  <div className="flex items-center gap-2 mb-1">
                    <label className="text-[8px] uppercase font-black tracking-[0.1em] text-gold font-black">
                      {formData.isCompany ? t('unitPriceHT') : t('unitPriceTTC')} <span className="text-gold">*</span>
                    </label>
                    <HelpIcon text={t('modals.amountHelp')} />
                  </div>
                  <div className="flex items-center bg-gold/5 rounded-2xl px-5 py-4 focus-within:ring-2 focus-within:ring-gold/30 ring-1 ring-gold/20 transition-all shadow-sm relative">
                    <input 
                      type="number"
                      step="0.01"
                      className={cn(
                        "w-full bg-transparent border-0 p-0 font-black text-olive text-right focus:ring-0 transition-all duration-300",
                        getFontSize(line.unitPrice)
                      )}
                      value={line.unitPrice || ''}
                      onChange={e => updateLine(line.id, { unitPrice: parseFloat(e.target.value) || 0 })}
                      placeholder="0.00"
                    />
                    <span className="text-[10px] font-black text-gold/40 ml-3 tracking-tighter uppercase shrink-0">MAD</span>
                  </div>
                </div>
                <div className="md:col-span-2 lg:col-span-1.5 px-2">
                   <div className="flex items-center gap-2 mb-1">
                    <label className="text-[8px] uppercase font-black tracking-widest text-olive/30 italic">{t('total')}</label>
                  </div>
                  <div className="font-black text-olive text-right">
                    {(line.total || 0).toLocaleString()}
                  </div>
                </div>
                <div className="md:col-span-1 flex justify-center">
                  <button 
                    type="button"
                    onClick={() => removeLine(line.id)}
                    className="p-3 text-rose-500/20 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
