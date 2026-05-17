import React from 'react';
import { useTranslation } from 'react-i18next';
import { 
  User as UserIcon, 
  Camera, 
  Settings, 
  Activity,
  ChevronDown,
  Info,
  Fingerprint,
  Users
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { HORSE_BREEDS } from '../../constants/horseBreeds';
import { HelpIcon, FormSection } from './shared';
import { AssetUpload } from '../ui/AssetUpload';

interface HorseFormProps {
  formData: any;
  setFormData: (data: any) => void;
  fileInputRef: React.RefObject<HTMLInputElement>;
  handleFileChange: (e: React.ChangeEvent<HTMLInputElement>, field: string) => void;
}

export const HorseForm: React.FC<HorseFormProps> = ({
  formData,
  setFormData,
  fileInputRef,
  handleFileChange
}) => {
  const { t } = useTranslation();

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
              value={formData.portraitUrl}
              onUpload={(url) => setFormData({...formData, portraitUrl: url})}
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
                  required
                  placeholder={t('modals.namePlaceholder')}
                  className="w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('modals.breed') || "Race"}</label>
                  <HelpIcon text={t('modals.breedHelp') || "La race ou l'origine de l'équidé."} />
                </div>
                <div className="relative group">
                  <select 
                    className="w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm appearance-none flex-1"
                    value={formData.breed || ''}
                    onChange={(e) => setFormData({...formData, breed: e.target.value})}
                  >
                    <option value="">{t('modals.selectBreed') || "Sélectionner une race..."}</option>
                    {HORSE_BREEDS.map(breed => (
                      <option key={breed} value={breed}>{breed}</option>
                    ))}
                    <option value="Autre">Autre</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none group-hover:text-gold/40 transition-colors" />
                </div>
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
                    className="w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm appearance-none"
                    value={formData.sex || ''}
                    onChange={(e) => setFormData({...formData, sex: e.target.value})}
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
                  type="date"
                  className="w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm"
                  value={formData.birthDate || ''}
                  onChange={(e) => setFormData({...formData, birthDate: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('modals.coatColorLabel')}</label>
                  <HelpIcon text={t('modals.coatColorHelp')} />
                </div>
                <input 
                  placeholder={t('modals.coatColorPlaceholder')}
                  className="w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm"
                  value={formData.coatColor || ''}
                  onChange={(e) => setFormData({...formData, coatColor: e.target.value})}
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
              className="w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm"
              value={formData.sire || ''}
              onChange={(e) => setFormData({...formData, sire: e.target.value})}
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('modals.damLabel')}</label>
              <HelpIcon text={t('modals.damHelp')} />
            </div>
            <input 
              className="w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm"
              value={formData.dam || ''}
              onChange={(e) => setFormData({...formData, dam: e.target.value})}
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('modals.microchipLabel')}</label>
              <HelpIcon text={t('modals.microchipHelp')} />
            </div>
            <input 
              placeholder={t('modals.microchipPlaceholder') || "000000000000000"}
              className="w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm"
              value={formData.microchip || ''}
              onChange={(e) => setFormData({...formData, microchip: e.target.value})}
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('modals.passportIDLabel')}</label>
              <HelpIcon text={t('modals.passportHelp')} />
            </div>
            <input 
              placeholder={t('modals.passportPlaceholder') || "Ex: 50A12345"}
              className="w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm"
              value={formData.passportNumber || ''}
              onChange={(e) => setFormData({...formData, passportNumber: e.target.value})}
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
                    className="w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm appearance-none" 
                    value={formData.status || 'Active'} 
                    onChange={e => setFormData({...formData, status: e.target.value})}
                  >
                    <option value="Active">{t('modals.healthy')}</option>
                    <option value="Resting">{t('modals.resting')}</option>
                    <option value="Injured">{t('modals.injured')}</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none group-hover:text-gold/40 transition-colors" />
                </div>
             </div>
             <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('modals.ownerTypeLabel')}</label>
                  <HelpIcon text={t('modals.ownerTypeHelp')} />
                </div>
                <div className="relative group">
                  <select 
                    className="w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm appearance-none" 
                    value={formData.ownerType || 'CES'} 
                    onChange={e => setFormData({...formData, ownerType: e.target.value})}
                  >
                    <option value="CES">{t('modals.ownerCES')}</option>
                    <option value="Private">{t('modals.ownerPrivate')}</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none group-hover:text-gold/40 transition-colors" />
                </div>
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
                    className="w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm appearance-none" 
                    value={formData.healthStatus || 'healthy'} 
                    onChange={e => setFormData({...formData, healthStatus: e.target.value})}
                  >
                    <option value="healthy">{t('modals.healthy')}</option>
                    <option value="treatment">{t('modals.treatment')}</option>
                    <option value="critical">{t('modals.critical')}</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none group-hover:text-gold/40 transition-colors" />
                </div>
             </div>
          </div>
        </FormSection>
      </div>
    </div>
  );
};
