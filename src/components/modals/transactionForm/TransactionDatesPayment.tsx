import React from 'react';
import { useTranslation } from 'react-i18next';
import { Calendar, BadgeCent, ChevronDown } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { HelpIcon } from '../../modals/shared';
import { PaymentMode } from '../../../types';

interface DatesPaymentProps {
  formData: any;
  onChange: (data: any) => void;
  isPayment: boolean;
}

export const TransactionDatesPayment: React.FC<DatesPaymentProps> = ({ formData, onChange, isPayment }) => {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Dates */}
      <div className="bg-white rounded-[32px] p-8 border border-olive/5 shadow-sm space-y-6">
        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-olive/40 flex items-center gap-2">
          <Calendar className="w-3.5 h-3.5" /> {t('administration') || 'Administration'}
        </h4>
        <div className="space-y-6">
          <DateField
            label={t('date')}
            help={t('periodHelp')}
            value={formData.issueDate || new Date().toISOString().split('T')[0]}
            onChange={(val) => onChange({ ...formData, issueDate: val })}
          />
          {!isPayment && (
            <DateField
              label={t('due_date') || 'Échéance'}
              help={t('modals.statusHelp')}
              value={formData.dueDate || ''}
              onChange={(val) => onChange({ ...formData, dueDate: val })}
            />
          )}
        </div>
      </div>

      {/* Payment */}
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
                onChange={e => onChange({ ...formData, immediatePayment: e.target.checked })}
              />
              <span className="text-[8px] font-black uppercase tracking-widest text-olive/30 group-hover:text-olive/60 transition-colors">
                {t('modals.immediatePayment')}
              </span>
            </label>
          )}
        </div>

        <div className="space-y-6">
          <PaymentModeSelect
            value={formData.payment?.mode || 'cash'}
            disabled={!isPayment && !formData.immediatePayment}
            onChange={(mode) => onChange({
              ...formData,
              payment: {
                ...(formData.payment || { date: new Date().toISOString().split('T')[0], amount: formData.totalTTC || 0 }),
                mode: mode as PaymentMode,
              }
            })}
            t={t}
          />
          <ReferenceField
            value={formData.payment?.reference || ''}
            disabled={!isPayment && !formData.immediatePayment}
            onChange={(ref) => onChange({
              ...formData,
              payment: { ...(formData.payment || { date: new Date().toISOString().split('T')[0], amount: formData.totalTTC || 0, mode: 'cash' }), reference: ref }
            })}
            t={t}
          />
        </div>
      </div>
    </div>
  );
};

/* ─── Sub-components ─── */

function DateField({ label, help, value, onChange }: { label: string; help?: string; value: string; onChange: (val: string) => void }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 mb-1">
        <label className="text-[9px] uppercase font-black tracking-widest text-olive/40 italic">{label}</label>
        {help && <HelpIcon text={help} />}
      </div>
      <div className="relative group">
        <input
          type="date"
          className="w-full bg-[#FAFAF8] rounded-xl border-none h-14 px-3 font-bold text-olive text-[11px] tracking-tighter focus:ring-2 focus:ring-gold/20 transition-all pr-10"
          value={value}
          onChange={e => onChange(e.target.value)}
        />
        <Calendar className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none group-focus-within:text-gold/50 transition-colors" />
      </div>
    </div>
  );
}

function PaymentModeSelect({ value, disabled, onChange, t }: { value: string; disabled?: boolean; onChange: (mode: string) => void; t: (key: string, options?: any) => string }) {
  return (
    <div className="space-y-2">
      <label className="text-[9px] uppercase font-black tracking-widest text-olive/40 italic">
        {t('modals.paymentMethod')}
      </label>
      <div className="relative">
        <select
          className="w-full bg-[#FAFAF8] rounded-xl border-none h-14 px-4 font-bold text-olive text-sm appearance-none"
          value={value}
          onChange={e => onChange(e.target.value)}
          disabled={disabled}
        >
          <option value="cash">{t('modals.cash') || "Espèces"}</option>
          <option value="transfer">{t('modals.transfer') || "Virement"}</option>
          <option value="cheque">{t('modals.cheque') || "Chèque"}</option>
          <option value="card">{t('modals.card') || "Carte Bancaire"}</option>
        </select>
        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none" />
      </div>
    </div>
  );
}

function ReferenceField({ value, disabled, onChange, t }: { value: string; disabled?: boolean; onChange: (ref: string) => void; t: (key: string, options?: any) => string }) {
  return (
    <div className="space-y-2">
      <label className="text-[9px] uppercase font-black tracking-widest text-olive/40 italic">
        {t('modals.reference') || 'Référence'}
      </label>
      <input
        className="w-full bg-[#FAFAF8] rounded-xl border-none h-14 px-4 font-bold text-olive text-sm"
        placeholder={t('modals.referencePlaceholder') || "Ex : FAC-2024-001"}
        value={value}
        onChange={e => onChange(e.target.value)}
        disabled={disabled}
      />
    </div>
  );
}
