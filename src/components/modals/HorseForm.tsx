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
      <FormSection title={t('card_identity_title')} icon={UserIcon}>
        <div className="flex flex-col lg:flex-row gap-10">
          {/* Photo Upload (Drag & Drop) */}
          <div className="flex flex-col items-center gap-4 shrink-0">
            <AssetUpload 
              label="Portrait de l'Équidé"
              type="image"
              value={formData.portraitUrl}
              onUpload={(url) => setFormData({...formData, portraitUrl: url})}
              helperText="Format carré recommandé. Utilisé pour les fiches de soins."
              className="w-48"
            />
          </div>

          <div className="flex-1 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('horseName')}</label>
                  <HelpIcon text="Le nom officiel de l'équidé tel qu'enregistré sur son passeport IFCE." />
                </div>
                <input 
                  required
                  placeholder="Ex: Jumper de l'Olympe"
                  className="w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('race') || 'Race'}</label>
                  <HelpIcon text="Sélectionnez la race prédominante pour identifier ses besoins morphologiques." />
                </div>
                <div className="relative group">
                  <select 
                    className="w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm appearance-none flex-1"
                    value={formData.breed || ''}
                    onChange={(e) => setFormData({...formData, breed: e.target.value})}
                  >
                    <option value="">{t('select')}</option>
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
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('sex')}</label>
                  <HelpIcon text="Permet de gérer les affinités de paddock et les comportements spécifiques." />
                </div>
                <div className="relative group">
                  <select 
                    className="w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm appearance-none"
                    value={formData.sex || ''}
                    onChange={(e) => setFormData({...formData, sex: e.target.value})}
                  >
                    <option value="">{t('select')}</option>
                    <option value="M">{t('male')}</option>
                    <option value="F">{t('female')}</option>
                    <option value="G">{t('gelding')}</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none group-hover:text-gold/40 transition-colors" />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('birthDate')}</label>
                  <HelpIcon text="Utilisé pour le calcul de l'âge et la planification des protocoles de vieux chevaux." />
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
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('coatColor')}</label>
                  <HelpIcon text="La couleur de robe dominante pour faciliter l'identification visuelle." />
                </div>
                <input 
                  placeholder="Ex: Bai brun"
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
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('sire')}</label>
              <HelpIcon text="Nom du père pour le suivi généalogique." />
            </div>
            <input 
              className="w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm"
              value={formData.sire || ''}
              onChange={(e) => setFormData({...formData, sire: e.target.value})}
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('dam')}</label>
              <HelpIcon text="Nom de la mère pour le suivi généalogique." />
            </div>
            <input 
              className="w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm"
              value={formData.dam || ''}
              onChange={(e) => setFormData({...formData, dam: e.target.value})}
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('microchip')}</label>
              <HelpIcon text="Identification électronique unique à 15 chiffres." />
            </div>
            <input 
              placeholder="000000000000000"
              className="w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm"
              value={formData.microchip || ''}
              onChange={(e) => setFormData({...formData, microchip: e.target.value})}
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('passportNumber')}</label>
              <HelpIcon text="Référence du fascicule IFCE ou livret d'identification." />
            </div>
            <input 
              placeholder="Ex: 50A12345"
              className="w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm"
              value={formData.passportNumber || ''}
              onChange={(e) => setFormData({...formData, passportNumber: e.target.value})}
            />
          </div>
        </div>
      </FormSection>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* GESTION & ÉTAT */}
        <FormSection title={t('management')} icon={Settings}>
          <div className="space-y-6">
             <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('modals.status')}</label>
                  <HelpIcon text="Affecte la visibilité dans les cours et les plannings de travail." />
                </div>
                <div className="relative group">
                  <select 
                    className="w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm appearance-none" 
                    value={formData.status || 'Active'} 
                    onChange={e => setFormData({...formData, status: e.target.value})}
                  >
                    <option value="Active">{t('Active')}</option>
                    <option value="Resting">{t('Resting')}</option>
                    <option value="Injured">{t('Injured')}</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none group-hover:text-gold/40 transition-colors" />
                </div>
             </div>
             <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('modals.ownerType')}</label>
                  <HelpIcon text="Définit qui est responsable de la facturation des soins et de la pension." />
                </div>
                <div className="relative group">
                  <select 
                    className="w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm appearance-none" 
                    value={formData.ownerType || 'CES'} 
                    onChange={e => setFormData({...formData, ownerType: e.target.value})}
                  >
                    <option value="CES">Centre Équestre</option>
                    <option value="Private">Propriétaire Privé</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none group-hover:text-gold/40 transition-colors" />
                </div>
             </div>
          </div>
        </FormSection>

        {/* SANTÉ */}
        <FormSection title={t('healthStatus')} icon={Activity}>
          <div className="space-y-6">
             <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('currentHealth')}</label>
                  <HelpIcon text="Un indicateur visuel pour l'équipe sur le terrain." />
                </div>
                <div className="relative group">
                  <select 
                    className="w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm appearance-none" 
                    value={formData.healthStatus || 'healthy'} 
                    onChange={e => setFormData({...formData, healthStatus: e.target.value})}
                  >
                    <option value="healthy">En pleine forme</option>
                    <option value="treatment">En traitement</option>
                    <option value="critical">Urgent / Alerte</option>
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
