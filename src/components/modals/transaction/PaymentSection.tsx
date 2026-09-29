import React from 'react';
import { useTranslation } from 'react-i18next';
import { Calendar, BadgeCent, ChevronDown } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { HelpIcon } from '../shared';
import { TransactionData, PaymentMode } from '../../../types';

interface PaymentSectionProps {
  formData: Partial<TransactionData>;
  setFormData: (data: any) => void;
}

export const PaymentSection: React.FC<PaymentSectionProps> = ({
  formData,
  setFormData
}) => {
  const { t } = useTranslation();
  const isPayment = formData.type === 'payment';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div className="bg-white rounded-[32px] p-8 border border-olive/5 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-olive/40 flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5" /> {t('administration')}
          </h4>
        </div>
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 mb-1">
              <label className="text-[9px] uppercase font-black tracking-widest text-olive/40 italic">{t('date')}</label>
              <HelpIcon text={t('periodHelp')} />
            </div>
            <div className="relative group">
              <input 
                type="date"
                className="w-full bg-[#FAFAF8] rounded-xl border-none h-14 px-3 font-bold text-olive text-[11px] tracking-tighter focus:ring-2 focus:ring-gold/20 transition-all pr-10"
                value={formData.issueDate || new Date().toISOString().split('T')[0]}
                onChange={e => setFormData({...formData, issueDate: e.target.value})}
              />
              <Calendar className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none group-focus-within:text-gold/50 transition-colors" />
            </div>
          </div>
          {!isPayment && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 mb-1">
                <label className="text-[9px] uppercase font-black tracking-widest text-olive/40 italic">{t('dueDate')}</label>
                <HelpIcon text={t('modals.statusHelp')} />
              </div>
              <div className="relative group">
                <input 
                  type="date"
                  className="w-full bg-[#FAFAF8] rounded-xl border-none h-14 px-3 font-bold text-olive text-[11px] tracking-tighter focus:ring-2 focus:ring-gold/20 transition-all pr-10"
                  value={formData.dueDate || ''}
                  onChange={e => setFormData({...formData, dueDate: e.target.value})}
                />
                <Calendar className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none group-focus-within:text-gold/50 transition-colors" />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className={cn(
        "bg-white rounded-[32px] p-8 border border-olive/5 shadow-sm space-y-6 transition-all",
        (isPayment || formData.immediatePayment) ? "opacity-100" : "opacity-40"
      )}>
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-olive/40 flex items-center gap-2">
            <BadgeCent className="w-3.5 h-3.5" /> {t('modals.paymentStatus')}
          </h4>
          {!isPayment && (
            <label className="flex items-center gap-2 cursor-pointer group">
              <input 
                type="checkbox"
                className="w-4 h-4 rounded-lg border-olive/10 text-gold focus:ring-gold/30"
                checked={!!formData.immediatePayment}
                onChange={e => setFormData({...formData, immediatePayment: e.target.checked})}
              />
              <span className="text-[8px] font-black uppercase tracking-widest text-olive/30 group-hover:text-olive/60 transition-colors">{t('modals.immediatePayment')}</span>
            </label>
          )}
        </div>
        
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 mb-1">
              <label className="text-[9px] uppercase font-black tracking-widest text-olive/40 italic">{t('modals.paymentMethod')}</label>
              <HelpIcon text={t('modals.paymentMethodHelp')} />
            </div>
            <div className="relative">
              <select 
                className="w-full bg-[#FAFAF8] rounded-xl border-none h-14 px-4 font-bold text-olive text-sm appearance-none"
                value={formData.payment?.mode || 'cash'}
                onChange={e => setFormData({
                  ...formData, 
                  payment: { ...(formData.payment || { date: new Date().toISOString().split('T')[0], amount: formData.totalTTC || 0 }), mode: e.target.value as PaymentMode }
                })}
                disabled={!isPayment && !formData.immediatePayment}
              >
                <option value="cash">{t('modals.cash') || "Espèces"}</option>
                <option value="transfer">{t('modals.transfer') || "Virement"}</option>
                <option value="cheque">{t('modals.cheque') || "Chèque"}</option>
                <option value="card">{t('modals.card') || "Carte Bancaire"}</option>
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none" />
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2 mb-1">
              <label className="text-[9px] uppercase font-black tracking-widest text-olive/40 italic">{t('modals.reference')}</label>
              <HelpIcon text={t('modals.internalNotesPlaceholder')} />
            </div>
            <input 
              className="w-full bg-[#FAFAF8] rounded-xl border-none h-14 px-4 font-bold text-olive text-sm"
              placeholder={t('modals.referencePlaceholder') || "Ex : REF-2024-001"}
              value={formData.payment?.reference || ''}
              onChange={e => setFormData({
                ...formData, 
                payment: { ...(formData.payment || { date: new Date().toISOString().split('T')[0], amount: formData.totalTTC || 0, mode: 'cash' }), reference: e.target.value }
              })}
              disabled={!isPayment && !formData.immediatePayment}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
