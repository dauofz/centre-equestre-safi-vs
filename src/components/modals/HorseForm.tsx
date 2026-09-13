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
}) => {
  const { t } = useTranslation();

  // eslint-disable-next-line react-hooks/rules-of-hooks
  const rhfContext = formData ? null : useFormContext<HorseFormValues>();

  const isRHF = !!rhfContext;
  const register = (name: any) => isRHF ? rhfContext!.register(name) : getLegacyField(name, formData, setFormData);
  const errors = isRHF ? rhfContext!.formState.errors : {};
  const errMsg = (field: string) => (errors as any)[field]?.message as string | undefined;

  const portraitUrl = isRHF
    ? rhfContext!.watch('portraitUrl')
    : formData?.portraitUrl;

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
      <FormSection title={t('modals.identityTitle') || "Identité & Informations"} icon={UserIcon}>
        <div className="flex flex-col lg:flex-row gap-10">
          {/* Photo Upload (Drag & Drop) */}
          <div className="flex flex-col items-center gap-4 shrink-0">
            <AssetUpload 
              label={t('modals.portrait')}
              type="image"
              value={portraitUrl}
              onUpload={handleAssetUpload}
              helperText={t('modals.portraitHelp')}
              className="w-48"
            />
          </div>

          <div className="flex-1 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('modals.name')}</label>
                  <HelpIcon text={t('modals.nameHelp')} />
                </div>
                <input 
                  {...register('name')}
                  required
                  placeholder={t('modals.namePlaceholder')}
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
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('modals.breed') || "Race"}</label>
                  <HelpIcon text={t('modals.breedHelp') || "La race ou l'origine de l'équidé."} />
                </div>
                <div className="relative group">
                  <select 
                    {...register('breed')}
                    className={cn(
                      "w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm appearance-none flex-1",
                      errMsg('breed') && "ring-2 ring-rose-300 bg-rose-50/50"
                    )}
                  >
                    <option value="">{t('modals.selectRace') || "Sélectionner une race..."}</option>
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
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('modals.sexLabel')}</label>
                  <HelpIcon text={t('modals.sexHelp')} />
                </div>
                <div className="relative group">
                  <select 
                    {...register('sex')}
                    className="w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm appearance-none"
                  >
                    <option value="">{t('modals.select') || "Sélectionner..."}</option>
                    <option value="M">{t('modals.male') || "Mâle"}</option>
                    <option value="F">{t('modals.female') || "Femelle"}</option>
                    <option value="G">{t('modals.gelding') || "Hongre"}</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none group-hover:text-gold/40 transition-colors" />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('modals.birthDate')}</label>
                  <HelpIcon text={t('modals.birthDateHelp')} />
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
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('modals.coatColorLabel')}</label>
                  <HelpIcon text={t('modals.coatColorHelp')} />
                </div>
                <input 
                  {...register('coatColor')}
                  placeholder={t('modals.coatColorPlaceholder')}
                  className="w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('modals.sireLabel')}</label>
              <HelpIcon text={t('modals.sireHelp')} />
            </div>
            <input 
              {...register('sire')}
              className="w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm"
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('modals.damLabel')}</label>
              <HelpIcon text={t('modals.damHelp')} />
            </div>
            <input 
              {...register('dam')}
              className="w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm"
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('modals.microchipLabel')}</label>
              <HelpIcon text={t('modals.microchipHelp')} />
            </div>
            <input 
              {...register('microchip')}
              placeholder={t('modals.microchipPlaceholder') || "000000000000000"}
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
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('modals.passportIDLabel')}</label>
              <HelpIcon text={t('modals.passportHelp')} />
            </div>
            <input 
              {...register('passportNumber')}
              placeholder={t('modals.passportPlaceholder') || "Ex: 50A12345"}
              className="w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm"
            />
          </div>
        </div>
      </FormSection>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* GESTION & ÉTAT */}
        <FormSection title={t('modals.management')} icon={Settings}>
          <div className="space-y-6">
             <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('modals.statusLabel')}</label>
                  <HelpIcon text={t('modals.statusHelp')} />
                </div>
                <div className="relative group">
                  <select 
                    {...register('status')}
                    className={cn(
                      "w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm appearance-none",
                      errMsg('status') && "ring-2 ring-rose-300 bg-rose-50/50"
                    )}
                  >
                    <option value="Active">{t('modals.healthy')}</option>
                    <option value="Resting">{t('modals.resting')}</option>
                    <option value="Injured">{t('modals.injured')}</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none group-hover:text-gold/40 transition-colors" />
                </div>
                {errMsg('status') && (
                  <p className="text-[10px] font-bold text-rose-500 px-1 pt-0.5">{errMsg('status')}</p>
                )}
             </div>
             <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('modals.ownerTypeLabel')}</label>
                  <HelpIcon text={t('modals.ownerTypeHelp')} />
                </div>
                <div className="relative group">
                  <select 
                    {...register('ownerType')}
                    className={cn(
                      "w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm appearance-none",
                      errMsg('ownerType') && "ring-2 ring-rose-300 bg-rose-50/50"
                    )}
                  >
                    <option value="CES">{t('modals.ownerCES')}</option>
                    <option value="Private">{t('modals.ownerPrivate')}</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none group-hover:text-gold/40 transition-colors" />
                </div>
                {errMsg('ownerType') && (
                  <p className="text-[10px] font-bold text-rose-500 px-1 pt-0.5">{errMsg('ownerType')}</p>
                )}
             </div>
          </div>
        </FormSection>

        {/* SANTÉ */}
        <FormSection title={t('modals.healthTitle') || "Santé & Suivi"} icon={Activity}>
          <div className="space-y-6">
             <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('modals.healthStatusLabel')}</label>
                  <HelpIcon text={t('modals.healthStatusHelp')} />
                </div>
                <div className="relative group">
                  <select 
                    {...register('healthStatus')}
                    className={cn(
                      "w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm appearance-none",
                      errMsg('healthStatus') && "ring-2 ring-rose-300 bg-rose-50/50"
                    )}
                  >
                    <option value="healthy">{t('modals.healthy')}</option>
                    <option value="treatment">{t('modals.treatment')}</option>
                    <option value="critical">{t('modals.critical')}</option>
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
