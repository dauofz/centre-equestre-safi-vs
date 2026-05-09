import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User as UserIcon, 
  Camera, 
  ShieldCheck, 
  Check, 
  Users, 
  Activity, 
  Calendar, 
  DollarSign, 
  Package, 
  Settings, 
  ShieldAlert, 
  Lock, 
  FileText,
  Share2,
  Trophy as HorseIcon
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { HelpIcon } from './shared';
import { Horse } from '../../types';
import { AssetUpload } from '../ui/AssetUpload';

interface MemberFormProps {
  formData: any;
  setFormData: (data: any) => void;
  modalTab: 'identity' | 'modules' | 'alerts' | 'horses';
  error: string | null;
  handleFileChange: (e: React.ChangeEvent<HTMLInputElement>, field: string) => void;
  fileInputRef: React.RefObject<HTMLInputElement>;
  idDocInputRef: React.RefObject<HTMLInputElement>;
  allLangs: any[];
  availableHorses: Horse[];
  toggleHorse: (id: string) => void;
}

export const MemberForm: React.FC<MemberFormProps> = ({
  formData,
  setFormData,
  modalTab,
  error,
  handleFileChange,
  fileInputRef,
  idDocInputRef,
  allLangs,
  availableHorses,
  toggleHorse
}) => {
  const { t } = useTranslation();

  return (
    <AnimatePresence mode="wait">
      {modalTab === 'identity' && (
        <motion.div 
          key="identity"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-8"
        >
          {/* Document Imports (Portrait & Identity) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-6 border-b border-olive/5">
            <AssetUpload 
              label={t('modals.portrait')}
              type="image"
              value={formData.portraitUrl}
              onUpload={(url) => setFormData({...formData, portraitUrl: url})}
              helperText="Photo de profil recommandée (format carré)."
            />
            <AssetUpload 
              label={t('modals.identityDocument') || 'Pièce d\'identité'}
              type="any"
              value={formData.identityDocUrl}
              onUpload={(url) => setFormData({...formData, identityDocUrl: url})}
              helperText="Copie de la CIN ou Passeport (PDF ou Image)."
            />
          </div>

          {/* Common identity fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 truncate block">
                  {(formData.roles || []).some((r: string) => r !== 'rider') ? t('modals.staffName') : t('modals.name')}
                </label>
                <HelpIcon text={t('modals.namePlaceholder')} />
              </div>
              <input 
                required 
                placeholder={(formData.roles || []).some((r: string) => r !== 'rider') ? t('modals.staffNamePlaceholder') : t('modals.namePlaceholder')}
                className={cn(
                  "w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-3 px-4 font-bold text-olive text-sm",
                  error === 'nameRequired' && "ring-2 ring-rose-500"
                )}
                value={formData.displayName || ''} 
                onChange={e => setFormData({...formData, displayName: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.birthDate')}</label>
                <HelpIcon text={t('date_format')} />
              </div>
              <input 
                required
                type="date"
                className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-3 px-4 font-bold text-olive"
                value={formData.birthDate || ''} 
                onChange={e => setFormData({...formData, birthDate: e.target.value})}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('email')}</label>
              <input 
                type="email"
                placeholder="email@exemple.com"
                className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-3 px-4 font-bold text-olive"
                value={formData.email || ''} 
                onChange={e => setFormData({...formData, email: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('phone')}</label>
              <input 
                placeholder="+212..."
                className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-3 px-4 font-bold text-olive"
                value={formData.phone || ''} 
                onChange={e => setFormData({...formData, phone: e.target.value})}
              />
            </div>
          </div>

          {/* Language Selection for Staff */}
          {(formData.roles || []).some((r: string) => r !== 'rider') && (
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.user_language')}</label>
              <div className="relative">
                <select
                  className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-3 px-4 font-bold text-olive appearance-none"
                  value={formData.preferredLanguage || 'fr'}
                  onChange={e => setFormData({...formData, preferredLanguage: e.target.value})}
                >
                  {allLangs.map(lang => (
                    <option key={lang.code} value={lang.code}>
                      {lang.flag} {lang.name}
                    </option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-olive/20">
                  <Settings className="w-4 h-4" />
                </div>
              </div>
            </div>
          )}

          {/* Role Attribution */}
          <div className="space-y-4">
            <label className="text-[10px] uppercase font-black tracking-widest text-gold text-center block w-full mb-6 opacity-60">{t('roleAttribution')}</label>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {[
                { id: 'rider', label: t('role_rider'), color: 'bg-olive', icon: Users },
                { id: 'instructor', label: t('role_instructor'), color: 'bg-gold', icon: Activity, staffOnly: true },
                { id: 'manager', label: t('role_manager'), color: 'bg-ink', icon: ShieldCheck, staffOnly: true },
                { id: 'secretary', label: t('role_secretary'), color: 'bg-gold/40', icon: Calendar, staffOnly: true },
                { id: 'admin', label: t('role_admin'), color: 'bg-rose-500', icon: Settings, staffOnly: true },
              ].filter(role => !role.staffOnly || (formData.roles || []).some((r: any) => r !== 'rider')).map(role => {
                const isSelected = (formData.roles || []).includes(role.id);
                const Icon = role.icon;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => {
                      setFormData({...formData, roles: [role.id]});
                    }}
                    className={cn(
                      "relative flex flex-col items-center gap-2 p-3 rounded-2xl border-2 transition-all group overflow-hidden",
                      isSelected 
                        ? "bg-white border-gold shadow-lg shadow-gold/5" 
                        : "bg-white/40 border-transparent hover:border-gold/10"
                    )}
                  >
                    <div className={cn(
                        "w-8 h-8 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110",
                        isSelected ? role.color + " text-white" : "bg-white text-olive/20"
                    )}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className={cn(
                      "text-[8px] uppercase font-black tracking-widest text-center leading-tight",
                      isSelected ? "text-olive" : "text-olive/30"
                    )}>{role.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Minor Section - conditionally rendered in ManagementModals based on birthDate calculation if needed */}
          {/* Simplifying: The logic for Tutors is inside MemberForm now */}
          {formData.birthDate && (new Date().getFullYear() - new Date(formData.birthDate).getFullYear() < 18) && (
             <div className="space-y-6 pt-6 border-t border-olive/5">
                <div className="flex items-center gap-3">
                   <div className="w-8 h-8 rounded-xl bg-gold/10 flex items-center justify-center">
                      <ShieldCheck className="w-4 h-4 text-gold" />
                   </div>
                   <h5 className="text-sm font-black uppercase tracking-widest text-olive">{t('tutorInfo')}</h5>
                </div>
                {/* Tutor details... */}
                {/* For brevity, I'll assume standard inputs here, or extract standard tutor fields */}
                <div className="space-y-4">
                  <div className="bg-white/50 p-6 rounded-2xl space-y-4 border border-gold/10">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-black text-olive/40">{t('tutorName')}</label>
                        <input value={formData.tutor1?.name || ''} onChange={e => setFormData({...formData, tutor1: {...formData.tutor1, name: e.target.value}})} className="w-full bg-white rounded-xl py-2 px-4 font-bold text-olive" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-black text-olive/40">{t('tutorPhone')}</label>
                        <input value={formData.tutor1?.phone || ''} onChange={e => setFormData({...formData, tutor1: {...formData.tutor1, phone: e.target.value}})} className="w-full bg-white rounded-xl py-2 px-4 font-bold text-olive" />
                      </div>
                    </div>
                  </div>
                </div>
             </div>
          )}
        </motion.div>
      )}

      {modalTab === 'modules' && (
        <motion.div 
          key="modules"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 10 }}
          className="space-y-6"
        >
          <div className="p-6 bg-gold/[0.02] rounded-[32px] border border-gold/10 space-y-6 shadow-pill backdrop-blur-sm">
            <div className="flex justify-between items-center">
              <div>
                <h5 className="text-lg font-serif italic text-gold">{t('modulesFonctionnels')}</h5>
                <p className="text-[9px] uppercase font-black text-gold/40 tracking-widest">{t('activerAccesProfil')}</p>
              </div>
              <button 
                type="button"
                onClick={() => setFormData({...formData, modules: ['members', 'horses', 'finances', 'planning', 'stocks', 'showcase', 'comm', 'config']})}
                className="text-[8px] font-black uppercase text-gold/60 hover:text-gold transition-colors underline underline-offset-4"
              >
                {t('toutActiver')}
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { id: 'members', label: t('members'), icon: Users },
                { id: 'horses', label: t('horses'), icon: Activity },
                { id: 'planning', label: t('planning'), icon: Calendar },
                { id: 'finances', label: t('finances'), icon: DollarSign },
                { id: 'stocks', label: t('stocks'), icon: Package },
                { id: 'showcase', label: t('showcase'), icon: Camera },
                { id: 'comm', label: t('comm'), icon: Share2 },
                { id: 'config', label: t('config'), icon: Settings }
              ].map(mod => {
                const ModIcon = mod.icon;
                const isActive = (formData.modules || []).includes(mod.id);
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => {
                      const current = formData.modules || [];
                      const next = current.includes(mod.id) ? current.filter((m:any) => m !== mod.id) : [...current, mod.id];
                      setFormData({...formData, modules: next});
                    }}
                    className={`flex flex-col items-center gap-3 p-4 rounded-3xl border transition-all ${
                      isActive 
                        ? 'bg-white text-gold border-gold shadow-lg shadow-gold/5' 
                        : 'bg-white/40 text-olive/20 border-transparent hover:border-gold/10'
                    }`}
                  >
                    <ModIcon className={`w-6 h-6 ${isActive ? 'opacity-100' : 'opacity-20'}`} />
                    <span className="text-[9px] font-black uppercase tracking-tighter">{mod.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}

      {modalTab === 'alerts' && (
        <motion.div 
          key="alerts"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 10 }}
          className="space-y-8"
        >
          <div className="p-6 bg-rose-50 rounded-[32px] border border-rose-100 space-y-6">
            <div className="flex items-center gap-3">
               <ShieldAlert className="w-6 h-6 text-rose-500" />
               <h5 className="text-lg font-serif italic text-rose-700">{t('alertesConfidentielles')}</h5>
            </div>
            <div className="grid grid-cols-1 gap-3">
               {[
                 { id: 'prochainesSeances', label: t('prochainesSeances') },
                 { id: 'reservationsAttente', label: t('reservationsAttente') },
                 { id: 'impayesCritiques', label: t('impayesCritiques') },
                 { id: 'stocksBas', label: t('stocksBas') },
                 { id: 'equidesIndisponibles', label: t('equidesIndisponibles') }
               ].map(alertItem => (
                 <div key={alertItem.id} className="flex items-center justify-between p-4 bg-white rounded-2xl shadow-sm">
                   <span className="text-sm font-bold text-olive">{alertItem.label}</span>
                   <div className="w-10 h-5 bg-rose-500 rounded-full relative px-1 flex items-center">
                     <div className="w-3 h-3 bg-white rounded-full translate-x-5"></div>
                   </div>
                 </div>
               ))}
            </div>
          </div>
        </motion.div>
      )}

      {modalTab === 'horses' && (
        <motion.div 
          key="horses"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 10 }}
          className="space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
               <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('galopLevel')}</label>
               <select 
                 className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-3 px-4 font-bold text-olive"
                 value={formData.galop || 0}
                 onChange={e => setFormData({...formData, galop: parseInt(e.target.value)})}
               >
                 <option value="0">{t('beginnerToG1')}</option>
                 <option value="2">{t('interToG3')}</option>
                 <option value="4">{t('perfToG5')}</option>
                 <option value="6">{t('competition')}</option>
               </select>
            </div>
             <div className="space-y-2">
               <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.status')}</label>
               <select 
                 className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-3 px-4 font-bold text-olive"
                 value={formData.status || 'active'}
                 onChange={e => setFormData({...formData, status: e.target.value})}
               >
                 <option value="pending">{t('pendingActivation')}</option>
                 <option value="active">{t('statusActive')}</option>
                 <option value="inactive">{t('statusInactive')}</option>
               </select>
             </div>
          </div>

          <div className="space-y-4">
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 block">{t('ownedHorses')}</label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {availableHorses.map(horse => (
                <button
                  key={horse.id}
                  type="button"
                  onClick={() => toggleHorse(horse.id)}
                  className={cn(
                    "p-3 rounded-2xl border text-[10px] font-bold transition-all text-center",
                    (formData.ownedHorses || []).includes(horse.id)
                      ? "bg-gold border-gold text-white shadow-lg shadow-gold/20"
                      : "bg-white border-olive/10 text-olive/40"
                  )}
                >
                  {horse.name}
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
