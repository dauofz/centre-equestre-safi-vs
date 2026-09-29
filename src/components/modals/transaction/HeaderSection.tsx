import React from 'react';
import { useTranslation } from 'react-i18next';
import { TrendingUp, TrendingDown, FileText, BadgeCent, History } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { Tooltip } from '../../ui/Tooltip';
import { HelpIcon } from '../shared';
import { TransactionData } from '../../../types';

interface HeaderSectionProps {
  formData: Partial<TransactionData>;
  setFormData: (data: any) => void;
  handleTypeChange: (newType: string, label: string) => void;
}

export const HeaderSection: React.FC<HeaderSectionProps> = ({
  formData,
  setFormData,
  handleTypeChange
}) => {
  const { t } = useTranslation();

  const transactionTypes = [
    { id: 'invoice', label: t('modals.typeInvoice') || "Facture", icon: TrendingUp, color: 'emerald', help: t('modals.invoiceHelp') || "Génère une créance à payer par le client." },
    { id: 'quote', label: t('modals.typeQuote') || "Devis", icon: FileText, color: 'blue', help: t('modals.quoteHelp') || "Proposition commerciale sans impact immédiat." },
    { id: 'payment', label: t('modals.typePayment') || "Paiement", icon: BadgeCent, color: 'gold', help: t('modals.paymentHelp') || "Enregistre un règlement reçu." },
    { id: 'credit_note', label: t('modals.typeCreditNote') || "Avoir", icon: History, color: 'purple', help: t('modals.creditNoteHelp') || "Annule ou réduit le montant d'une facture." },
    { id: 'expense', label: t('modals.typeExpense') || "Dépense", icon: TrendingDown, color: 'rose', help: t('modals.expenseHelp') || "Enregistre une facture fournisseur." }
  ];

  return (
    <div className="bg-white rounded-[32px] p-8 border border-olive/5 shadow-sm space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-2">
          <div className="flex items-center gap-2 mb-1">
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.title')} <span className="text-gold">*</span></label>
            <HelpIcon text={t('modals.titleHelp')} />
          </div>
          <input 
            required 
            className={cn(
              "w-full bg-[#FAFAF8] rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 px-6 font-bold text-olive text-lg transition-all",
              !formData.title && "ring-2 ring-rose-500/20"
            )}
            value={formData.title || ''} 
            onChange={e => setFormData({...formData, title: e.target.value})}
            placeholder={t('modals.titlePlaceholder') || "Ex : Pension Février - Voltige"}
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 mb-1">
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.operationNature')} <span className="text-gold">*</span></label>
            <HelpIcon text={t('modals.typeHelp')} />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
            {transactionTypes.map(opt => (
              <div key={opt.id}>
                <Tooltip content={opt.help}>
                  <button
                    type="button"
                    onClick={() => handleTypeChange(opt.id, opt.label)}
                    className={cn(
                      "w-full py-3 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all",
                      formData.type === opt.id 
                        ? `bg-${opt.color}-50 border-${opt.color}-500 text-${opt.color}-600` 
                        : "bg-white border-olive/5 text-olive/20 hover:bg-olive/[0.02]"
                    )}
                  >
                    <opt.icon className="w-4 h-4" />
                    <span className="text-[8px] font-black uppercase tracking-widest">{opt.label}</span>
                  </button>
                </Tooltip>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
