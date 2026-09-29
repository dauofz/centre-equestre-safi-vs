import React from 'react';
import { useTranslation } from 'react-i18next';
import { TrendingUp, TrendingDown, FileText, BadgeCent, History } from 'lucide-react';
import { Tooltip } from '../../ui/Tooltip';
import { cn } from '../../../lib/utils';

interface TypeSelectorProps {
  type?: string;
  title?: string;
  onChange: (type: string, title: string) => void;
}

const TYPE_OPTIONS = [
  { id: 'invoice', labelKey: 'modals.typeInvoice', fallback: 'Facture', icon: TrendingUp, color: 'emerald' },
  { id: 'quote', labelKey: 'modals.typeQuote', fallback: 'Devis', icon: FileText, color: 'blue' },
  { id: 'payment', labelKey: 'modals.typePayment', fallback: 'Paiement', icon: BadgeCent, color: 'gold' },
  { id: 'credit_note', labelKey: 'modals.typeCreditNote', fallback: 'Avoir', icon: History, color: 'purple' },
  { id: 'expense', labelKey: 'modals.typeExpense', fallback: 'Dépense', icon: TrendingDown, color: 'rose' },
] as const;

export const TransactionHeader: React.FC<{
  title?: string;
  type?: string;
  onTitleChange: (val: string) => void;
  onTypeChange: (type: string) => void;
}> = ({ title, type, onTitleChange, onTypeChange }) => {
  const { t } = useTranslation();

  return (
    <div className="bg-white rounded-[32px] p-8 border border-olive/5 shadow-sm space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-2">
          <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">
            {t('modals.title')} <span className="text-gold">*</span>
          </label>
          <input
            required
            className={cn(
              "w-full bg-[#FAFAF8] rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 px-6 font-bold text-olive text-lg transition-all",
              !title && "ring-2 ring-rose-500/20"
            )}
            value={title || ''}
            onChange={e => onTitleChange(e.target.value)}
            placeholder={t('modals.titlePlaceholder') || "Ex : Pension Février - Voltige"}
          />
        </div>

        <div className="space-y-2">
          <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">
            {t('modals.operationNature')} <span className="text-gold">*</span>
          </label>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
            {TYPE_OPTIONS.map(opt => (
              <Tooltip key={opt.id} content={t(`${opt.labelKey}Help`)}>
                <button
                  type="button"
                  onClick={() => onTypeChange(opt.id)}
                  className={cn(
                    "w-full py-3 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all",
                    type === opt.id
                      ? `bg-${opt.color}-50 border-${opt.color}-500 text-${opt.color}-600`
                      : "bg-white border-olive/5 text-olive/20 hover:bg-olive/[0.02]"
                  )}
                >
                  <opt.icon className="w-4 h-4" />
                  <span className="text-[8px] font-black uppercase tracking-widest">
                    {t(opt.labelKey) || opt.fallback}
                  </span>
                </button>
              </Tooltip>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
