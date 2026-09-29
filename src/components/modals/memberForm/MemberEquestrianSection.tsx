import React from 'react';
import { useTranslation } from 'react-i18next';
import { Check, Trophy as HorseIcon } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { HelpIcon, FormSection } from '../shared';

interface EquestrianSectionProps {
  formData: any;
  onChange: (data: any) => void;
  galopLevels: any[];
  error: string | null;
}

export const MemberEquestrianSection: React.FC<EquestrianSectionProps> = ({ formData, onChange, galopLevels, error }) => {
  const { t } = useTranslation();

  const handleGalopSelect = (order: number) => {
    if (order === 0) {
      onChange({ ...formData, galop: 0, galopHistory: [] });
      return;
    }
    const levels = galopLevels.filter((l: any) => l.order <= order).map((l: any) => l.id);
    onChange({ ...formData, galop: order, galopHistory: levels });
  };

  return (
    <FormSection title={t('modals.equestrianProfile')} icon={HorseIcon} help={t('modals.galopLevelHelp')}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.galopLevel')} *</label>
              <HelpIcon text={t('modals.galopLevelHelp')} />
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => handleGalopSelect(0)}
                className={cn("px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border-2",
                  (!formData.galop || formData.galop === 0)
                    ? "bg-olive border-olive text-white shadow-lg"
                    : "bg-white border-olive/5 text-olive/40 hover:border-olive/20")}>
                {t('modals.noGalop')}
              </button>
              {galopLevels.filter((l: any) => l.active !== false).map((lvl: any) => (
                <button key={lvl.id} type="button" onClick={() => handleGalopSelect(lvl.order)}
                  className={cn("px-4 py-3 rounded-xl text-[10px] font-black transition-all border-2",
                    (formData.galopHistory || []).includes(lvl.id)
                      ? "bg-olive border-olive text-white shadow-lg"
                      : "bg-white border-olive/5 text-olive/40 hover:border-olive/20")}>
                  {lvl.shortLabel}
                </button>
              ))}
            </div>
            {(formData.galopHistory || []).length > 0 && (
              <p className="text-[9px] font-bold text-olive/40 italic flex items-center gap-1.5">
                <Check className="w-3 h-3 text-gold" /> {t('modals.galopCumulativeNote')}
              </p>
            )}
            {error === 'modals.galopRequired' && (
              <p className="text-[10px] font-bold text-rose-500">{t('modals.galopRequired')}</p>
            )}
          </div>
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.discipline')}</label>
            <select className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 px-5 font-bold text-olive shadow-sm"
              value={formData.discipline || ''}
              onChange={e => onChange({ ...formData, discipline: e.target.value })}>
              <option value="">{t('modals.selectDiscipline') || 'Sélectionner une discipline...'}</option>
              <option value="plat">{t('modals.disciplinePlat') || 'Dressage / Plat'}</option>
              <option value="cso">{t('modals.disciplineCSO') || 'CSO / Saut d\'obstacles'}</option>
              <option value="poney_club">{t('modals.disciplinePoney') || 'Poney Club'}</option>
              <option value="loisir">{t('modals.disciplineLoisir') || 'Équitation de loisir / Balade'}</option>
            </select>
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.observations') || 'Observations'}</label>
            <HelpIcon text={t('modals.observationsHelp') || 'Notes sur le tempérament, points de vigilance ou objectifs...'} />
          </div>
          <textarea rows={4} placeholder={t('modals.observationsHelp') || 'Notes sur le tempérament, points de vigilance ou objectifs...'}
            className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 px-5 font-bold text-olive shadow-sm resize-none"
            value={formData.observations || ''}
            onChange={e => onChange({ ...formData, observations: e.target.value })} />
        </div>
      </div>
    </FormSection>
  );
};
