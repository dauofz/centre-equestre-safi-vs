import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Trophy as HorseIcon, Activity, Users, ShieldAlert, Check, Search, Plus, X } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { HelpIcon, FormSection } from '../shared';

interface HorseOwnershipProps {
  formData: any;
  onChange: (data: any) => void;
  availableHorses: any[];
  onOpenHorseForm?: () => void;
  error: string | null;
}

export const MemberHorseOwnership: React.FC<HorseOwnershipProps> = ({ formData, onChange, availableHorses, onOpenHorseForm, error }) => {
  const { t } = useTranslation();
  const [horseSearch, setHorseSearch] = useState('');

  const filteredHorses = availableHorses.filter((h: any) =>
    h.name?.toLowerCase().includes(horseSearch.toLowerCase()) ||
    h.breed?.toLowerCase().includes(horseSearch.toLowerCase())
  );

  const ownershipOpts = [
    { id: 'none', label: t('modals.ownsNone'), icon: ShieldAlert },
    { id: 'one', label: t('modals.ownsOne'), icon: HorseIcon },
    { id: 'many', label: t('modals.ownsMany'), icon: Users },
  ];

  return (
    <FormSection title={t('modals.ownershipTitle')} icon={Activity} help={t('modals.ownershipHelp')}>
      <div className="space-y-6">
        <div className="space-y-4">
          <p className="text-xs font-bold text-olive italic">{t('modals.ownershipQuestion')}</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {ownershipOpts.map(opt => (
              <button key={opt.id} type="button" onClick={() => onChange({ ...formData, ownershipStatus: opt.id, ownedHorses: [] })}
                className={cn("flex items-center gap-3 p-4 rounded-2xl border-2 transition-all",
                  formData.ownershipStatus === opt.id ? "bg-white border-gold text-gold shadow-md" : "bg-stone-50 border-transparent text-olive/30 hover:bg-white hover:border-gold/10")}>
                <opt.icon className="w-4 h-4" />
                <span className="text-[10px] font-black uppercase tracking-widest">{opt.label}</span>
              </button>
            ))}
          </div>
        </div>

        {formData.ownershipStatus && formData.ownershipStatus !== 'none' && (
          <div className="space-y-4 pt-4 border-t border-olive/5 animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="flex items-center justify-between">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">
                {formData.ownershipStatus === 'one' ? t('modals.ownedHorse') : t('modals.ownedHorses')} *
              </label>
              <HelpIcon text={t('modals.ownedHorsesHelp')} />
            </div>

            <div className="relative group">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-olive/20 group-focus-within:text-gold transition-colors">
                <Search className="w-4 h-4" />
              </div>
              <input type="text" placeholder={t('modals.searchHorse') || "Rechercher un cheval (nom ou race)..."} value={horseSearch}
                onChange={e => setHorseSearch(e.target.value)}
                className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 pl-12 pr-6 font-bold text-olive shadow-sm text-sm" />
              {horseSearch && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-[24px] shadow-2xl border border-olive/5 z-50 max-h-[300px] overflow-y-auto p-2 animate-in fade-in zoom-in-95">
                  {filteredHorses.length > 0 ? (
                    <div className="grid grid-cols-1 gap-1">
                      {filteredHorses.map((horse: any) => {
                        const isSelected = (formData.ownedHorses || []).includes(horse.id);
                        return (
                          <button key={horse.id} type="button"
                            onClick={() => {
                              const current = formData.ownedHorses || [];
                              const next = formData.ownershipStatus === 'one'
                                ? [horse.id]
                                : isSelected ? current.filter((id: string) => id !== horse.id) : [...current, horse.id];
                              if (formData.ownershipStatus === 'one') setHorseSearch('');
                              onChange({ ...formData, ownedHorses: next });
                            }}
                            className={cn("w-full flex items-center justify-between p-3 rounded-xl transition-all text-left",
                              isSelected ? "bg-olive/10 text-olive" : "hover:bg-stone-50 text-olive/60")}>
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-olive/5 flex items-center justify-center text-olive/30">
                                <HorseIcon className="w-4 h-4" />
                              </div>
                              <div>
                                <p className="font-bold text-xs">{horse.name}</p>
                                <p className="text-[9px] uppercase font-black tracking-tighter opacity-40">{horse.breed || t('modals.raceUnspecified')}</p>
                              </div>
                            </div>
                            {isSelected && <Check className="w-4 h-4 text-gold" />}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="py-6 text-center space-y-3">
                      <p className="text-xs font-serif italic text-olive/40 italic">"{horseSearch}" {t('modals.horseNotFound')}</p>
                      {onOpenHorseForm && (
                        <button type="button" onClick={onOpenHorseForm}
                          className="inline-flex items-center gap-2 px-4 py-2 bg-gold text-white rounded-full text-[9px] font-black uppercase tracking-widest hover:bg-olive transition-all">
                          <Plus className="w-3 h-3" /> {t('modals.createHorse')}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {(formData.ownedHorses || []).length > 0 && (
              <div className="flex flex-wrap gap-2 animate-in fade-in zoom-in-95">
                {(formData.ownedHorses || []).map((id: string) => {
                  const horse = availableHorses.find((h: any) => h.id === id);
                  if (!horse) return null;
                  return (
                    <div key={id} className="flex items-center gap-2 bg-white px-4 py-2 rounded-full border border-olive/5 shadow-sm group">
                      <span className="text-[10px] font-bold text-olive">{horse.name}</span>
                      <button type="button"
                        onClick={() => onChange({ ...formData, ownedHorses: (formData.ownedHorses || []).filter((hid: string) => hid !== id) })}
                        className="text-rose-400 hover:text-rose-600 transition-colors">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {onOpenHorseForm && (
              <div className="flex justify-center pt-2">
                <button type="button" onClick={onOpenHorseForm}
                  className="text-[9px] font-black uppercase tracking-widest text-olive/20 hover:text-gold transition-all flex items-center gap-2 group">
                  <Plus className="w-3 h-3 group-hover:rotate-90 transition-transform" />
                  {t('modals.addHorseAction')}
                </button>
              </div>
            )}

            {error === 'modals.horseSelectionInvalid' && (
              <p className="text-[10px] font-bold text-rose-500">
                {formData.ownershipStatus === 'one' ? t('modals.selectOneHorse') : t('modals.selectAtLeastTwoHorses')}
              </p>
            )}
          </div>
        )}
      </div>
    </FormSection>
  );
};
