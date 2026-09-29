import React from 'react';
import { useTranslation } from 'react-i18next';
import { History, ChevronDown, Calendar, Trophy } from 'lucide-react';
import { HelpIcon } from '../../modals/shared';

interface CategoryFieldProps {
  formData: any;
  onChange: (data: any) => void;
  isExpense: boolean;
  horses?: any[];
}

const INCOME_CATEGORIES = [
  { id: 'pension', labelKey: 'modals.catPension' },
  { id: 'lesson', labelKey: 'modals.catLesson' },
  { id: 'stage', labelKey: 'modals.catStage' },
  { id: 'care', labelKey: 'modals.catCare' },
  { id: 'shop', labelKey: 'modals.catShop' },
  { id: 'other', labelKey: 'modals.catOther' },
];

const EXPENSE_CATEGORIES = [
  { id: 'feed', labelKey: 'modals.catFeed' },
  { id: 'equipment', labelKey: 'modals.catEquipment' },
  { id: 'vet', labelKey: 'modals.catVet' },
  { id: 'pharmacy', labelKey: 'modals.catPharmacy' },
  { id: 'structure', labelKey: 'modals.catStructure' },
  { id: 'other', labelKey: 'modals.catOther' },
];

const CATEGORY_LABELS: Record<string, string> = {
  pension: 'Pension', lesson: 'Cours', stage: 'Stage', care: 'Soins',
  shop: 'Vente Boutique', other: 'Service Divers',
  feed: 'Achat Foin', equipment: 'Achat Matériel', vet: 'Frais Vétérinaire',
  pharmacy: 'Achats Pharmacie', structure: 'Entretien Structure',
};

export const TransactionCategoryField: React.FC<CategoryFieldProps> = ({ formData, onChange, isExpense, horses = [] }) => {
  const { t } = useTranslation();
  const categories = isExpense ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
  const needsHorse = ['pension', 'care'].includes(formData.category || '');
  const needsPeriod = ['pension', 'stage'].includes(formData.category || '');

  const handleCategoryChange = (newCat: string) => {
    const categoryLabel = CATEGORY_LABELS[newCat] || newCat;
    const typeValue = formData.type || '';
    const typeLabel = typeValue ? (t(`modals.type${typeValue.charAt(0).toUpperCase() + typeValue.slice(1)}`) || '') : (isExpense ? 'Dépense' : 'Opération');
    const orderNum = formData.orderNumber ? `#${formData.orderNumber.toString().padStart(3, '0')}` : '';
    const dateStr = new Date().toLocaleDateString('fr-FR');
    const newTitle = `${typeLabel} ${orderNum} - ${categoryLabel} - ${dateStr}`;
    onChange({ ...formData, category: newCat, title: newTitle });
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 mb-1">
        <History className="w-3.5 h-3.5 text-gold" />
        <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">
          {t('modals.operationCategory')} <span className="text-gold">*</span>
        </label>
        <HelpIcon text={t('categoryHelp')} />
      </div>
      <div className="relative">
        <select
          className="w-full bg-[#FAFAF8] rounded-2xl border-none focus:ring-2 focus:ring-gold py-3 px-5 font-bold text-olive appearance-none"
          value={formData.category || ''}
          onChange={e => handleCategoryChange(e.target.value)}
        >
          <option value="">{t('modals.categoryPlaceholder')}</option>
          {categories.map(cat => (
            <option key={cat.id} value={cat.id}>{t(cat.labelKey)}</option>
          ))}
        </select>
        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none" />
      </div>

      {/* Conditional: Horse + Period */}
      {(needsHorse || needsPeriod) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t border-olive/5 mt-4">
          {needsHorse && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 mb-1">
                <Trophy className="w-3.5 h-3.5 text-gold" />
                <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.horseConcerned')}</label>
                <HelpIcon text={t('modals.horseConcernedHelp')} />
              </div>
              <div className="relative">
                <select
                  className="w-full bg-[#FAFAF8] rounded-2xl border-none focus:ring-2 focus:ring-gold py-3 px-5 font-bold text-olive appearance-none"
                  value={formData.horseId || ''}
                  onChange={e => {
                    const horse = horses.find((h: any) => h.id === e.target.value);
                    onChange({ ...formData, horseId: e.target.value, horseName: horse?.name || '' });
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
                <HelpIcon text={t('modals.periodConcernedHelp')} />
              </div>
              <div className="flex gap-2">
                <select
                  className="flex-1 bg-[#FAFAF8] rounded-2xl border-none py-3 px-4 font-bold text-olive"
                  value={formData.period?.month || new Date().getMonth() + 1}
                  onChange={e => onChange({
                    ...formData,
                    period: { ...(formData.period || { year: new Date().getFullYear() }), month: parseInt(e.target.value) }
                  })}
                >
                  {Array.from({ length: 12 }).map((_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {new Date(2024, i).toLocaleString('fr-FR', { month: 'long' })}
                    </option>
                  ))}
                </select>
                <select
                  className="w-24 bg-[#FAFAF8] rounded-2xl border-none py-3 px-4 font-bold text-olive"
                  value={formData.period?.year || new Date().getFullYear()}
                  onChange={e => onChange({
                    ...formData,
                    period: { ...(formData.period || { month: new Date().getMonth() + 1 }), year: parseInt(e.target.value) }
                  })}
                >
                  {[2024, 2025, 2026, 2027].map(y => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
