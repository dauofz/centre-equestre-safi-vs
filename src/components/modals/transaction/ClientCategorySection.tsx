import React from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown, Trophy, Calendar } from 'lucide-react';
import { TransactionData } from '../../../types';

interface ClientCategorySectionProps {
  formData: Partial<TransactionData>;
  setFormData: (data: any) => void;
  horses: any[];
}

export const ClientCategorySection: React.FC<ClientCategorySectionProps> = ({
  formData, setFormData, horses
}) => {
  const { t } = useTranslation();

  const isExpense = formData.type === 'expense';
  const isInvoice = formData.type === 'invoice';
  const isQuote = formData.type === 'quote';
  const isCreditNote = formData.type === 'credit_note';

  const needsHorse = (isInvoice || isQuote || isCreditNote) && ['pension', 'care'].includes(formData.category || '');
  const needsPeriod = (isInvoice || isQuote || isCreditNote) && ['pension', 'stage'].includes(formData.category || '');

  const categories = isExpense ? [
    { id: 'feed', label: t('modals.catFeed') },
    { id: 'equipment', label: t('modals.catEquipment') },
    { id: 'vet', label: t('modals.catVet') },
    { id: 'pharmacy', label: t('modals.catPharmacy') },
    { id: 'structure', label: t('modals.catStructure') },
    { id: 'other', label: t('modals.catOther') }
  ] : [
    { id: 'pension', label: t('modals.catPension') },
    { id: 'lesson', label: t('modals.catLesson') },
    { id: 'stage', label: t('modals.catStage') },
    { id: 'care', label: t('modals.catCare') },
    { id: 'shop', label: t('modals.catShop') },
    { id: 'other', label: t('modals.catOther') }
  ];

  const handleCategoryChange = (newCat: string) => {
    const dateStr = new Date().toLocaleDateString('fr-FR');
    const categoryLabel = categories.find(c => c.id === newCat)?.label || newCat;
    const typeValue = formData.type || '';
    const typeLabel = (typeValue ? t(`modals.type${typeValue.charAt(0).toUpperCase() + typeValue.slice(1)}`) : '') || (isExpense ? t('expense') : t('operation'));
    const orderNum = formData.orderNumber ? `#${formData.orderNumber.toString().padStart(3, '0')}` : '';
    const newTitle = `${typeLabel} ${orderNum} - ${categoryLabel} - ${dateStr}`;
    setFormData({...formData, category: newCat, title: newTitle});
  };

  return (
    <>
      <div className="space-y-2">
        <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.operationCategory')} <span className="text-gold">*</span></label>
        <div className="relative">
          <select
            className="w-full bg-[#FAFAF8] rounded-2xl border-none focus:ring-2 focus:ring-gold py-3 px-5 font-bold text-olive appearance-none"
            value={formData.category || ''}
            onChange={e => handleCategoryChange(e.target.value)}
          >
            <option value="">{t('modals.categoryPlaceholder')}</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.label}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none" />
        </div>
      </div>

      {(needsHorse || needsPeriod) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t border-olive/5">
          {needsHorse && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 mb-1">
                <Trophy className="w-3.5 h-3.5 text-gold" />
                <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.horseConcerned')}</label>
              </div>
              <div className="relative">
                <select
                  className="w-full bg-[#FAFAF8] rounded-2xl border-none focus:ring-2 focus:ring-gold py-3 px-5 font-bold text-olive appearance-none"
                  value={formData.horseId || ''}
                  onChange={e => {
                    const horseId = e.target.value;
                    const horse = horses.find(h => h.id === horseId);
                    setFormData({ ...formData, horseId, horseName: horse?.name || '' });
                  }}
                >
                  <option value="">{t('modals.selectHorse')}</option>
                  {(() => {
                    const targetMemberUid = formData.memberUid || formData.userId;
                    const clientHorses = targetMemberUid ? horses.filter((h: any) => h.ownerId === targetMemberUid) : [];
                    const otherHorses = targetMemberUid ? horses.filter((h: any) => h.ownerId !== targetMemberUid) : horses;
                    
                    if (clientHorses.length > 0) {
                      return (
                        <>
                          <optgroup label="★ Chevaux de l'adhérent">
                            {clientHorses.map((h: any) => (
                              <option key={h.id} value={h.id}>★ {h.name} ({h.breed || 'Propriétaire'})</option>
                            ))}
                          </optgroup>
                          <optgroup label="Autres chevaux du centre">
                            {otherHorses.map((h: any) => (
                              <option key={h.id} value={h.id}>{h.name}</option>
                            ))}
                          </optgroup>
                        </>
                      );
                    }
                    return horses.map((h: any) => (
                      <option key={h.id} value={h.id}>{h.name}</option>
                    ));
                  })()}
                </select>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none" />
              </div>
            </div>
          )}
          {needsPeriod && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 mb-1">
                <Calendar className="w-3.5 h-3.5 text-gold" />
                <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.periodConcerned')}</label>
              </div>
              <div className="flex gap-2">
                <select 
                  className="flex-1 bg-[#FAFAF8] rounded-2xl border-none py-3 px-4 font-bold text-olive"
                  value={formData.period?.month || new Date().getMonth() + 1}
                  onChange={e => setFormData({...formData, period: {...formData.period, month: parseInt(e.target.value)}})}
                >
                  {Array.from({length: 12}).map((_, i) => (
                    <option key={i+1} value={i+1}>{new Date(2000, i).toLocaleString('fr-FR', {month: 'long'})}</option>
                  ))}
                </select>
                <select 
                  className="w-32 bg-[#FAFAF8] rounded-2xl border-none py-3 px-4 font-bold text-olive"
                  value={formData.period?.year || new Date().getFullYear()}
                  onChange={e => setFormData({...formData, period: {...formData.period, year: parseInt(e.target.value)}})}
                >
                  {[2024, 2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
};
