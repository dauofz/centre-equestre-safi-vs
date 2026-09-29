import React from 'react';
import { useTranslation } from 'react-i18next';
import { useFormContext } from 'react-hook-form';
import { 
  User as UserIcon, 
  Settings, 
  Activity,
  ChevronDown,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { HORSE_BREEDS } from '../../constants/horseBreeds';
import { HelpIcon, FormSection } from './shared';
import { AssetUpload } from '../ui/AssetUpload';
import type { HorseFormValues } from '../../lib/validation';

interface HorseFormProps {
  fileInputRef: React.RefObject<HTMLInputElement>;
  handleFileChange: (e: React.ChangeEvent<HTMLInputElement>, field: string) => void;
  /** Legacy props — utilisés quand le composant est utilisé sans FormProvider (ex: MemberModal) */
  formData?: any;
  setFormData?: (data: any) => void;
  members?: any[];
}

// Helper: en mode « legacy », se comporte comme setFormData
const getLegacyField = (
  field: string,
  formData?: any,
  setFormData?: (data: any) => void
) => ({
  value: formData?.[field] ?? '',
  onChange: (e: any) => {
    if (setFormData) {
      setFormData({ ...formData, [field]: e.target?.value ?? e });
    }
  },
});

export const HorseForm: React.FC<HorseFormProps> = ({
  fileInputRef,
  handleFileChange,
  formData,
  setFormData,
  members = [],
}) => {
  const { t } = useTranslation(['horses', 'common']);

  // eslint-disable-next-line react-hooks/rules-of-hooks
  const rhfContext = formData ? null : useFormContext<HorseFormValues>();

  const isRHF = !!rhfContext;
  const register = (name: any) => isRHF ? rhfContext!.register(name) : getLegacyField(name, formData, setFormData);
  const errors = isRHF ? rhfContext!.formState.errors : {};
  const errMsg = (field: string) => (errors as any)[field]?.message as string | undefined;

  const portraitUrl = isRHF
    ? rhfContext!.watch('portraitUrl')
    : formData?.portraitUrl;

  const currentOwnerType = isRHF
    ? rhfContext!.watch('ownerType')
    : (formData?.ownerType || 'CES');

  const handleAssetUpload = (url: string) => {
    if (isRHF) {
      rhfContext!.setValue('portraitUrl', url, { shouldDirty: true });
    } else if (setFormData) {
      setFormData({ ...formData, portraitUrl: url });
    }
  };

  return (
    <div className="bg-[#F9F9F5] -mx-8 py-10 px-8 space-y-8">
      {/* IDENTITÉ & ADMINISTRATION */}
      <FormSection title={t('horses:modals.identityTitle', { defaultValue: "Identité & Informations Générales" })} icon={UserIcon}>
        <div className="flex flex-col lg:flex-row gap-10">
          {/* Photo Upload (Drag & Drop) */}
          <div className="flex flex-col items-center gap-4 shrink-0">
            <AssetUpload 
              label={t('horses:modals.portrait', { defaultValue: "Portrait de l'Équidé" })}
              type="image"
              value={portraitUrl}
              onUpload={handleAssetUpload}
              helperText={t('horses:modals.portraitHelp', { defaultValue: "Format carré recommandé. Utilisé pour les fiches de soins." })}
              className="w-48"
              aspectRatio="aspect-square"
            />
          </div>

          <div className="flex-1 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('horses:modals.name') || t('modals.name') || "Nom du cheval"} *</label>
                  <HelpIcon text={t('horses:modals.nameHelp') || t('modals.nameHelp') || "Nom officiel de l'équidé"} />
                </div>
                <input 
                  {...register('name')}
                  required
                  placeholder={t('horses:modals.namePlaceholder') || "Ex : Jumper de l'Olympe"}
                  className={cn(
                    "w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm",
                    errMsg('name') && "ring-2 ring-rose-300 bg-rose-50/50"
                  )}
                />
                {errMsg('name') && (
                  <p className="text-[10px] font-bold text-rose-500 px-1 pt-0.5">{errMsg('name')}</p>
                )}
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('horses:modals.race') || t('modals.breed') || "Race"}</label>
                  <HelpIcon text={t('horses:modals.raceHelp') || t('modals.breedHelp') || "La race ou l'origine de l'équidé."} />
                </div>
                <div className="relative group">
                  <select 
                    {...register('breed')}
                    className={cn(
                      "w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm appearance-none flex-1",
                      errMsg('breed') && "ring-2 ring-rose-300 bg-rose-50/50"
                    )}
                  >
                    <option value="">{t('horses:modals.selectRace') || t('modals.selectRace') || "Sélectionner une race..."}</option>
                    {HORSE_BREEDS.map(breed => (
                      <option key={breed} value={breed}>{breed}</option>
                    ))}
                    <option value="Autre">Autre</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none group-hover:text-gold/40 transition-colors" />
                </div>
                {errMsg('breed') && (
                  <p className="text-[10px] font-bold text-rose-500 px-1 pt-0.5">{errMsg('breed')}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('horses:modals.sexLabel') || t('modals.sexLabel') || "Sexe"}</label>
                  <HelpIcon text={t('horses:modals.sexHelp') || t('modals.sexHelp') || "Genre de l'équidé"} />
                </div>
                <div className="relative group">
                  <select 
                    {...register('sex')}
                    className="w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm appearance-none"
                  >
                    <option value="">{t('horses:modals.select') || t('modals.select') || "Sélectionner..."}</option>
                    <option value="M">{t('horses:modals.male') || t('modals.male') || "Mâle"}</option>
                    <option value="F">{t('horses:modals.female') || t('modals.female') || "Femelle"}</option>
                    <option value="G">{t('horses:modals.gelding') || t('modals.gelding') || "Hongre"}</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none group-hover:text-gold/40 transition-colors" />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('horses:modals.birthDate') || t('modals.birthDate') || "Date de naissance"}</label>
                  <HelpIcon text={t('horses:modals.birthDateHelp') || t('modals.birthDateHelp') || "Date de naissance officielle"} />
                </div>
                <input 
                  {...register('birthDate')}
                  type="date"
                  className={cn(
                    "w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm",
                    errMsg('birthDate') && "ring-2 ring-rose-300 bg-rose-50/50"
                  )}
                />
                {errMsg('birthDate') && (
                  <p className="text-[10px] font-bold text-rose-500 px-1 pt-0.5">{errMsg('birthDate')}</p>
                )}
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('horses:modals.coatColorLabel') || t('modals.coatColorLabel') || "Robe"}</label>
                  <HelpIcon text={t('horses:modals.coatColorHelp') || t('modals.coatColorHelp') || "Robe principale de l'équidé"} />
                </div>
                <input 
                  {...register('coatColor')}
                  placeholder={t('horses:modals.coatColorPlaceholder') || "Ex : Bai brun"}
                  className="w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('horses:modals.sireLabel') || t('modals.sireLabel') || "Père (Sire)"}</label>
              <HelpIcon text={t('horses:modals.sireHelp') || t('modals.sireHelp') || "Origine paternelle"} />
            </div>
            <input 
              {...register('sire')}
              placeholder={t('horses:modals.sirePlaceholder', { defaultValue: "Nom du père..." })}
              className="w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm"
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('horses:modals.damLabel', { defaultValue: "Mère (Dam)" })}</label>
              <HelpIcon text={t('horses:modals.damHelp', { defaultValue: "Origine maternelle" })} />
            </div>
            <input 
              {...register('dam')}
              placeholder={t('horses:modals.damPlaceholder', { defaultValue: "Nom de la mère..." })}
              className="w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm"
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('horses:modals.microchipLabel') || t('modals.microchipLabel') || "Numéro de transpondeur / Puce"}</label>
              <HelpIcon text={t('horses:modals.microchipHelp') || t('modals.microchipHelp') || "Numéro à 15 chiffres"} />
            </div>
            <input 
              {...register('microchip')}
              placeholder={t('horses:modals.microchipPlaceholder') || "Ex : 250269600000000"}
              className={cn(
                "w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm",
                errMsg('microchip') && "ring-2 ring-rose-300 bg-rose-50/50"
              )}
            />
            {errMsg('microchip') && (
              <p className="text-[10px] font-bold text-rose-500 px-1 pt-0.5">{errMsg('microchip')}</p>
            )}
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('horses:modals.passportIDLabel') || t('modals.passportIDLabel') || "Numéro SIRE / Passeport"}</label>
              <HelpIcon text={t('horses:modals.passportHelp') || t('modals.passportHelp') || "Identifiant du livret signalétique"} />
            </div>
            <input 
              {...register('passportNumber')}
              placeholder={t('horses:modals.passportPlaceholder') || "Ex : 50A12345"}
              className="w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm"
            />
          </div>
        </div>
      </FormSection>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* GESTION & ÉTAT */}
        <FormSection title={t('horses:modals.management') || t('modals.management') || "Gestion & Écurie"} icon={Settings}>
          <div className="space-y-6">
             <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('horses:modals.statusLabel') || t('modals.statusLabel') || "Statut d'activité"}</label>
                  <HelpIcon text={t('horses:modals.statusHelp') || t('modals.statusHelp') || "Disponibilité de l'équidé dans le club"} />
                </div>
                <div className="relative group">
                  <select 
                    {...register('status')}
                    className={cn(
                      "w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm appearance-none",
                      errMsg('status') && "ring-2 ring-rose-300 bg-rose-50/50"
                    )}
                  >
                    <option value="Active">{t('horses:modals.statusActive', { defaultValue: "Actif / En activité" })}</option>
                    <option value="Resting">{t('horses:modals.resting', { defaultValue: "Au repos" })}</option>
                    <option value="Injured">{t('horses:modals.injured', { defaultValue: "En soins / Blessé" })}</option>
                    <option value="Retired">{t('horses:modals.retired', { defaultValue: "Retraité" })}</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none group-hover:text-gold/40 transition-colors" />
                </div>
                {errMsg('status') && (
                  <p className="text-[10px] font-bold text-rose-500 px-1 pt-0.5">{errMsg('status')}</p>
                )}
             </div>
             <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('horses:modals.ownerTypeLabel') || t('modals.ownerTypeLabel') || "Type de propriété"}</label>
                  <HelpIcon text={t('horses:modals.ownerTypeHelp') || t('modals.ownerTypeHelp') || "Statut légal de possession"} />
                </div>
                <div className="relative group">
                  <select 
                    {...register('ownerType')}
                    className={cn(
                      "w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm appearance-none",
                      errMsg('ownerType') && "ring-2 ring-rose-300 bg-rose-50/50"
                    )}
                  >
                    <option value="CES">{t('horses:modals.ownerCES') || t('modals.ownerCES') || "Centre Équestre (Club)"}</option>
                    <option value="Private">{t('horses:modals.ownerPrivate') || t('modals.ownerPrivate') || "Propriétaire Privé"}</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none group-hover:text-gold/40 transition-colors" />
                </div>
                {errMsg('ownerType') && (
                  <p className="text-[10px] font-bold text-rose-500 px-1 pt-0.5">{errMsg('ownerType')}</p>
                )}
                {currentOwnerType === 'Private' && (
                  <div className="space-y-2 pt-2 animate-in fade-in slide-in-from-top-1 duration-200">
                    <div className="flex items-center justify-between px-1">
                      <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">
                        {t('horses:modals.ownerMemberLabel', { defaultValue: "Adhérent Propriétaire" })}
                      </label>
                      <HelpIcon text={t('horses:modals.ownerMemberHelp', { defaultValue: "Sélectionnez l'adhérent propriétaire de l'équidé" })} />
                    </div>
                    <div className="relative group">
                      <select 
                        value={isRHF ? (rhfContext?.watch('ownerId') || '') : (formData?.ownerId || '')}
                        onChange={(e) => {
                          const val = e.target.value;
                          const selectedMember = (members || []).find((m: any) => (m.uid || m.id) === val);
                          const ownerDisplayName = selectedMember?.displayName || `${selectedMember?.firstName || ''} ${selectedMember?.lastName || ''}`.trim() || '';
                          if (isRHF) {
                            rhfContext?.setValue('ownerId', val, { shouldDirty: true });
                            rhfContext?.setValue('owner', ownerDisplayName, { shouldDirty: true });
                          } else if (setFormData) {
                            setFormData({
                              ...formData,
                              ownerId: val,
                              owner: ownerDisplayName,
                            });
                          }
                        }}
                        className="w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm appearance-none"
                      >
                        <option value="">{t('horses:modals.selectOwner', { defaultValue: "Sélectionner un propriétaire..." })}</option>
                        {(members || []).map((m: any) => (
                          <option key={m.uid || m.id} value={m.uid || m.id}>
                            {m.displayName || `${m.firstName || ''} ${m.lastName || ''}`.trim() || m.email || 'Adhérent'}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none group-hover:text-gold/40 transition-colors" />
                    </div>
                  </div>
                )}
             </div>
          </div>
        </FormSection>

        {/* SANTÉ */}
        <FormSection title={t('horses:modals.healthTitle') || t('modals.healthTitle') || "Santé & Suivi"} icon={Activity}>
          <div className="space-y-6">
             <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('horses:modals.healthStatusLabel') || t('modals.healthStatusLabel') || "État de santé"}</label>
                  <HelpIcon text={t('horses:modals.healthStatusHelp') || t('modals.healthStatusHelp') || "Suivi vétérinaire en cours"} />
                </div>
                <div className="relative group">
                  <select 
                    {...register('healthStatus')}
                    className={cn(
                      "w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm appearance-none",
                      errMsg('healthStatus') && "ring-2 ring-rose-300 bg-rose-50/50"
                    )}
                  >
                    <option value="healthy">{t('horses:modals.healthy') || "En pleine forme"}</option>
                    <option value="treatment">{t('horses:modals.treatment') || "En traitement"}</option>
                    <option value="critical">{t('horses:modals.critical') || "Urgent / Alerte"}</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none group-hover:text-gold/40 transition-colors" />
                </div>
                {errMsg('healthStatus') && (
                  <p className="text-[10px] font-bold text-rose-500 px-1 pt-0.5">{errMsg('healthStatus')}</p>
                )}
             </div>
          </div>
        </FormSection>
      </div>
    </div>
  );
};
