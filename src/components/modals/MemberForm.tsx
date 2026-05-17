import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User as UserIcon, 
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
  Trophy as HorseIcon,
  MapPin,
  Phone,
  Mail,
  Heart,
  UserPlus,
  Plus,
  Search,
  X
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { HelpIcon, FormSection } from './shared';
import { Horse } from '../../types';
import { AssetUpload } from '../ui/AssetUpload';
import { useData } from '../../context/DataContext';

interface MemberFormProps {
  formData: any;
  setFormData: (data: any) => void;
  modalTab: 'identity' | 'modules' | 'alerts';
  error: string | null;
  handleFileChange: (e: React.ChangeEvent<HTMLInputElement>, field: string) => void;
  fileInputRef: React.RefObject<HTMLInputElement>;
  idDocInputRef: React.RefObject<HTMLInputElement>;
  allLangs: any[];
  customRoles?: any[];
  onOpenHorseForm?: () => void;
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
  customRoles = [],
  onOpenHorseForm
}) => {
  const { t } = useTranslation();
  const { galopLevels, horses: availableHorses } = useData();
  const [horseSearch, setHorseSearch] = React.useState('');

  // Logic: Calculate if minor
  const isMinor = useMemo(() => {
    if (!formData.birthDate) return false;
    const today = new Date();
    const birthDate = new Date(formData.birthDate);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age < 18;
  }, [formData.birthDate]);

  // Handle Zip Code change
  const handleZipChange = (val: string, targetPrefix: string = '') => {
    const field = targetPrefix ? `${targetPrefix}ZipCode` : 'zipCode';
    const cityField = targetPrefix ? `${targetPrefix}City` : 'city';
    
    const updatedData = { ...formData };
    if (targetPrefix === 'tutor1') {
      updatedData.tutor1 = { ...formData.tutor1, zipCode: val };
      if (val === '46000') updatedData.tutor1.city = 'Safi';
    } else if (targetPrefix === 'tutor2') {
      updatedData.tutor2 = { ...formData.tutor2, zipCode: val };
      if (val === '46000') updatedData.tutor2.city = 'Safi';
    } else {
      updatedData[field] = val;
      if (val === '46000') updatedData[cityField] = 'Safi';
    }
    setFormData(updatedData);
  };

  const handleGalopSelect = (order: number, id: string) => {
    // Cumulative logic: get all levels up to the selected order
    if (order === 0) {
      setFormData({ ...formData, galop: 0, galopHistory: [] });
      return;
    }
    const levels = galopLevels.filter(l => l.order <= order).map(l => l.id);
    setFormData({ ...formData, galop: order, galopHistory: levels });
  };

  const filteredHorses = availableHorses.filter(h => 
    h.name.toLowerCase().includes(horseSearch.toLowerCase()) ||
    h.breed?.toLowerCase().includes(horseSearch.toLowerCase())
  );

  return (
    <AnimatePresence mode="wait">
      {modalTab === 'identity' && (
        <motion.div 
          key="identity"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-12"
        >
          {/* BLOC 1 — IDENTITÉ */}
          <FormSection title={t('modals.identite')} icon={UserIcon} help={t('modals.identityVerification')}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <AssetUpload 
                label={t('modals.portrait')}
                type="image"
                value={formData.portraitUrl}
                onUpload={(url) => setFormData({...formData, portraitUrl: url})}
                helperText={t('modals.portraitHelp')}
              />
              <AssetUpload 
                label={t('modals.identityDocument')}
                type="any"
                value={formData.identityDocUrl}
                onUpload={(url) => setFormData({...formData, identityDocUrl: url})}
                helperText={t('modals.idDocHelp')}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.name')} *</label>
                <input 
                  required 
                  placeholder={t('modals.namePlaceholder')}
                  className={cn(
                    "w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 px-5 font-bold text-olive text-sm shadow-sm",
                    error === 'modals.nameRequired' && "ring-2 ring-rose-500"
                  )}
                  value={formData.displayName || ''} 
                  onChange={e => setFormData({...formData, displayName: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.birthDate')} *</label>
                  <HelpIcon text={t('modals.birthDateHelp')} />
                </div>
                <input 
                  required
                  type="date"
                  className={cn(
                    "w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 px-5 font-bold text-olive shadow-sm",
                    error === 'modals.birthDateRequired' && "ring-2 ring-rose-500"
                  )}
                  value={formData.birthDate || ''} 
                  onChange={e => setFormData({...formData, birthDate: e.target.value})}
                />
              </div>
            </div>
          </FormSection>

          {/* BLOC 2 & 3 — COORDONNÉES ET ADRESSE (SI MAJEUR) */}
          {!isMinor && (
            <FormSection title={t('modals.billingAddress')} icon={MapPin} help={t('modals.addressHelpFull')}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.memberPhone')} *</label>
                    <HelpIcon text={t('modals.phoneHelp')} />
                  </div>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20" />
                    <input 
                      placeholder={t('modals.phonePlaceholder')}
                      className={cn(
                        "w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 pl-12 pr-5 font-bold text-olive shadow-sm",
                        error === 'modals.emailOrPhoneRequired' && "ring-2 ring-rose-500"
                      )}
                      value={formData.phone || ''} 
                      onChange={e => setFormData({...formData, phone: e.target.value})}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.emailLabel')}</label>
                    <HelpIcon text={t('modals.emailHelp')} />
                  </div>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20" />
                    <input 
                      type="email"
                      placeholder={t('modals.emailPlaceholder')}
                      className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 pl-12 pr-5 font-bold text-olive shadow-sm"
                      value={formData.email || ''} 
                      onChange={e => setFormData({...formData, email: e.target.value})}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.address')} *</label>
                  <input 
                    placeholder={t('modals.addressPlaceholder')}
                    className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 px-5 font-bold text-olive shadow-sm"
                    value={formData.address || ''} 
                    onChange={e => setFormData({...formData, address: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.zipCode')} *</label>
                    <input 
                      placeholder={t('modals.zipCodePlaceholder')}
                      className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 px-5 font-bold text-olive shadow-sm"
                      value={formData.zipCode || ''} 
                      onChange={e => handleZipChange(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.city')} *</label>
                    <input 
                      placeholder={t('modals.cityPlaceholder')}
                      className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 px-5 font-bold text-olive shadow-sm"
                      value={formData.city || ''} 
                      onChange={e => setFormData({...formData, city: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2 col-span-2 md:col-span-1">
                    <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.countryLabel')}</label>
                    <input 
                      className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 px-5 font-bold text-olive shadow-sm"
                      value={formData.country || t('modals.defaultCountry')} 
                      onChange={e => setFormData({...formData, country: e.target.value})}
                    />
                  </div>
                </div>
              </div>
            </FormSection>
          )}

          {/* BLOC 4 — TUTEURS SI MINEUR */}
          {isMinor && (
            <FormSection title={t('modals.tutorSectionTitle')} icon={ShieldCheck} help={t('modals.tuteurRequired')}>
              <div className="space-y-12">
                {/* Tuteur 1 */}
                <div className={cn(
                  "bg-white/40 p-6 md:p-8 rounded-[32px] border transition-all space-y-6",
                  error === 'modals.tuteurRequired' ? "border-rose-300 bg-rose-50/30" : "border-gold/10"
                )}>
                  <div className="flex items-center justify-between">
                    <h5 className="text-sm font-black uppercase tracking-widest text-gold flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4" /> {t('modals.tutor1')}
                    </h5>
                    <HelpIcon text={t('modals.tutor1Help')} />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase font-black text-olive/40">{t('modals.name')} *</label>
                      <input 
                        value={formData.tutor1?.name || ''} 
                        onChange={e => setFormData({...formData, tutor1: {...formData.tutor1, name: e.target.value}})} 
                        className="w-full bg-white rounded-xl py-3 px-4 font-bold text-olive shadow-sm border-none focus:ring-2 focus:ring-gold" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase font-black text-olive/40">{t('modals.tutorRelation')} *</label>
                      <input 
                        placeholder={t('modals.tutorRelationPlaceholder')}
                        value={formData.tutor1?.relation || ''} 
                        onChange={e => setFormData({...formData, tutor1: {...formData.tutor1, relation: e.target.value}})} 
                        className="w-full bg-white rounded-xl py-3 px-4 font-bold text-olive shadow-sm border-none focus:ring-2 focus:ring-gold" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase font-black text-olive/40">{t('modals.memberPhone')} *</label>
                      <input 
                        placeholder={t('modals.phonePlaceholder')}
                        value={formData.tutor1?.phone || ''} 
                        onChange={e => setFormData({...formData, tutor1: {...formData.tutor1, phone: e.target.value}})} 
                        className="w-full bg-white rounded-xl py-3 px-4 font-bold text-olive shadow-sm border-none focus:ring-2 focus:ring-gold" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase font-black text-olive/40">{t('modals.emailLabel')}</label>
                      <input 
                        type="email"
                        placeholder={t('modals.emailPlaceholder')}
                        value={formData.tutor1?.email || ''} 
                        onChange={e => setFormData({...formData, tutor1: {...formData.tutor1, email: e.target.value}})} 
                        className="w-full bg-white rounded-xl py-3 px-4 font-bold text-olive shadow-sm border-none focus:ring-2 focus:ring-gold" 
                      />
                    </div>
                  </div>
                  <div className="space-y-4 pt-4">
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase font-black text-olive/40">{t('modals.address')} *</label>
                      <input 
                        value={formData.tutor1?.address || ''} 
                        onChange={e => setFormData({...formData, tutor1: {...formData.tutor1, address: e.target.value}})} 
                        className="w-full bg-white rounded-xl py-3 px-4 font-bold text-olive shadow-sm border-none focus:ring-2 focus:ring-gold" 
                      />
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      <input placeholder={t('modals.zipCode')} value={formData.tutor1?.zipCode || ''} onChange={e => handleZipChange(e.target.value, 'tutor1')} className="bg-white rounded-xl py-3 px-4 font-bold text-olive shadow-sm border-none focus:ring-2 focus:ring-gold" />
                      <input placeholder={t('modals.city')} value={formData.tutor1?.city || ''} onChange={e => setFormData({...formData, tutor1: {...formData.tutor1, city: e.target.value}})} className="bg-white rounded-xl py-3 px-4 font-bold text-olive shadow-sm border-none focus:ring-2 focus:ring-gold" />
                      <input placeholder={t('modals.country')} value={formData.tutor1?.country || t('modals.defaultCountry')} onChange={e => setFormData({...formData, tutor1: {...formData.tutor1, country: e.target.value}})} className="bg-white rounded-xl py-3 px-4 font-bold text-olive shadow-sm border-none focus:ring-2 focus:ring-gold" />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-4 pt-4">
                    {[
                      { id: 'isMain', label: t('modals.tutorMainContact'), help: t('modals.tutorMainContactHelp') },
                      { id: 'allowComm', label: t('modals.tutorAllowComm'), help: t('modals.tutorAllowCommHelp') },
                      { id: 'allowManage', label: t('modals.tutorAllowManage'), help: t('modals.tutorAllowManageHelp') }
                    ].map(opt => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setFormData({...formData, tutor1: {...formData.tutor1, [opt.id]: !formData.tutor1?.[opt.id]}})}
                        className={cn(
                          "flex items-center gap-2 px-4 py-2 rounded-full text-[9px] font-black uppercase tracking-widest transition-all border-2",
                          formData.tutor1?.[opt.id] ? "bg-gold border-gold text-white" : "bg-white border-gold/10 text-gold/40 hover:border-gold/30"
                        )}
                      >
                        {formData.tutor1?.[opt.id] ? <Check className="w-3 h-3" /> : <Settings className="w-3 h-3" />}
                        {opt.label}
                        <HelpIcon text={opt.help} />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tuteur 2 */}
                <div className="bg-white/40 p-6 md:p-8 rounded-[32px] border border-gold/5 space-y-6 opacity-80 hover:opacity-100 transition-opacity text-olive/60">
                  <div className="flex items-center justify-between">
                    <h5 className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                      <UserPlus className="w-4 h-4" /> {t('modals.tutor2')}
                    </h5>
                    <HelpIcon text={t('modals.tutor2Help')} />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase font-black text-olive/40">{t('modals.name')}</label>
                      <input 
                        value={formData.tutor2?.name || ''} 
                        onChange={e => setFormData({...formData, tutor2: {...formData.tutor2, name: e.target.value}})} 
                        className="w-full bg-white rounded-xl py-3 px-4 font-bold text-olive shadow-sm border-none focus:ring-2 focus:ring-gold" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase font-black text-olive/40">{t('modals.memberPhone')}</label>
                      <input 
                        placeholder={t('modals.phonePlaceholder') || "+212 ..."}
                        value={formData.tutor2?.phone || ''} 
                        onChange={e => setFormData({...formData, tutor2: {...formData.tutor2, phone: e.target.value}})} 
                        className="w-full bg-white rounded-xl py-3 px-4 font-bold text-olive shadow-sm border-none focus:ring-2 focus:ring-gold" 
                      />
                    </div>
                  </div>
                  <div className="space-y-4 pt-4">
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase font-black text-olive/40">{t('modals.address')}</label>
                      <input 
                        value={formData.tutor2?.address || ''} 
                        onChange={e => setFormData({...formData, tutor2: {...formData.tutor2, address: e.target.value}})} 
                        className="w-full bg-white rounded-xl py-3 px-4 font-bold text-olive shadow-sm border-none focus:ring-2 focus:ring-gold" 
                      />
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      <input placeholder={t('modals.zipCode')} value={formData.tutor2?.zipCode || ''} onChange={e => handleZipChange(e.target.value, 'tutor2')} className="bg-white rounded-xl py-3 px-4 font-bold text-olive shadow-sm border-none focus:ring-2 focus:ring-gold" />
                      <input placeholder={t('modals.city')} value={formData.tutor2?.city || ''} onChange={e => setFormData({...formData, tutor2: {...formData.tutor2, city: e.target.value}})} className="bg-white rounded-xl py-3 px-4 font-bold text-olive shadow-sm border-none focus:ring-2 focus:ring-gold" />
                      <input placeholder={t('modals.country')} value={formData.tutor2?.country || t('modals.defaultCountry')} onChange={e => setFormData({...formData, tutor2: {...formData.tutor2, country: e.target.value}})} className="bg-white rounded-xl py-3 px-4 font-bold text-olive shadow-sm border-none focus:ring-2 focus:ring-gold" />
                    </div>
                  </div>
                </div>
              </div>
            </FormSection>
          )}

          {/* BLOC 5 — PROFIL ÉQUESTRE */}
          <FormSection title={t('modals.equestrianProfile')} icon={HorseIcon} help={t('modals.galopLevelHelp')}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.galopLevel')} *</label>
                    <HelpIcon text={t('modals.galopLevelHelp')} />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleGalopSelect(0, 'none')}
                      className={cn(
                        "px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border-2",
                        (formData.galop === 0 || !formData.galop) 
                          ? "bg-olive border-olive text-white shadow-lg" 
                          : "bg-white border-olive/5 text-olive/40 hover:border-olive/20"
                      )}
                    >
                      {t('modals.noGalop')}
                    </button>
                    {galopLevels.filter(l => l.active !== false).map(lvl => (
                      <button
                        key={lvl.id}
                        type="button"
                        onClick={() => handleGalopSelect(lvl.order, lvl.id)}
                        className={cn(
                          "px-4 py-3 rounded-xl text-[10px] font-black transition-all border-2",
                          formData.galop === lvl.order 
                            ? "bg-olive border-olive text-white shadow-lg" 
                            : (formData.galopHistory || []).includes(lvl.id)
                              ? "bg-olive/10 border-olive/20 text-olive/60"
                              : "bg-white border-olive/5 text-olive/40 hover:border-olive/20"
                        )}
                      >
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
                  <select 
                    className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 px-5 font-bold text-olive shadow-sm"
                    value={formData.discipline || ''}
                    onChange={e => setFormData({...formData, discipline: e.target.value})}
                  >
                    <option value="">{t('modals.selectDiscipline')}</option>
                    <option value="plat">{t('modals.disciplinePlat')}</option>
                    <option value="cso">{t('modals.disciplineCSO')}</option>
                    <option value="poney_club">{t('modals.disciplinePoney')}</option>
                    <option value="loisir">{t('modals.disciplineLoisir')}</option>
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.observations')}</label>
                  <HelpIcon text={t('modals.observationsHelp')} />
                </div>
                <textarea 
                  rows={4}
                  placeholder={t('modals.observationsHelp')}
                  className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 px-5 font-bold text-olive shadow-sm resize-none"
                  value={formData.observations || ''}
                  onChange={(e) => setFormData({...formData, observations: e.target.value})}
                />
              </div>
            </div>
          </FormSection>

          {/* BLOC 6 — LIEN AVEC LES CHEVAUX */}
          <FormSection title={t('modals.ownershipTitle')} icon={Activity} help={t('modals.ownershipHelp')}>
            <div className="space-y-6">
              <div className="space-y-4">
                <p className="text-xs font-bold text-olive italic">{t('modals.ownershipQuestion')}</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { id: 'none', label: t('modals.ownsNone'), icon: ShieldAlert },
                    { id: 'one', label: t('modals.ownsOne'), icon: HorseIcon },
                    { id: 'many', label: t('modals.ownsMany'), icon: Users }
                  ].map(opt => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setFormData({...formData, ownershipStatus: opt.id, ownedHorses: []})}
                      className={cn(
                        "flex items-center gap-3 p-4 rounded-2xl border-2 transition-all",
                        formData.ownershipStatus === opt.id 
                          ? "bg-white border-gold text-gold shadow-md" 
                          : "bg-stone-50 border-transparent text-olive/30 hover:bg-white hover:border-gold/10"
                      )}
                    >
                      <opt.icon className="w-4 h-4" />
                      <span className="text-[10px] font-black uppercase tracking-widest">{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {formData.ownershipStatus && formData.ownershipStatus !== 'none' && (
                <div className="space-y-4 pt-4 border-t border-olive/5 animate-in fade-in slide-in-from-top-2 duration-300">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">
                        {formData.ownershipStatus === 'one' ? t('modals.ownedHorse') : t('modals.ownedHorses')} *
                      </label>
                    </div>
                    <HelpIcon text={t('modals.ownedHorsesHelp')} />
                  </div>
                  
                  <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-olive/20 group-focus-within:text-gold transition-colors">
                      <Search className="w-4 h-4" />
                    </div>
                    <input 
                      type="text"
                      placeholder={t('modals.searchHorse')}
                      value={horseSearch}
                      onChange={e => setHorseSearch(e.target.value)}
                      className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 pl-12 pr-6 font-bold text-olive shadow-sm text-sm"
                    />
                    
                    {horseSearch && (
                      <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-[24px] shadow-2xl border border-olive/5 z-50 max-h-[300px] overflow-y-auto no-scrollbar p-2 animate-in fade-in zoom-in-95">
                        {filteredHorses.length > 0 ? (
                          <div className="grid grid-cols-1 gap-1">
                            {filteredHorses.map(horse => {
                              const isSelected = (formData.ownedHorses || []).includes(horse.id);
                              return (
                                <button
                                  key={horse.id}
                                  type="button"
                                  onClick={() => {
                                    const current = formData.ownedHorses || [];
                                    let next;
                                    if (formData.ownershipStatus === 'one') {
                                      next = [horse.id];
                                      setHorseSearch(''); // Close on select
                                    } else {
                                      next = isSelected 
                                        ? current.filter((id: string) => id !== horse.id) 
                                        : [...current, horse.id];
                                    }
                                    setFormData({...formData, ownedHorses: next});
                                  }}
                                  className={cn(
                                    "w-full flex items-center justify-between p-3 rounded-xl transition-all text-left",
                                    isSelected
                                      ? "bg-olive/10 text-olive"
                                      : "hover:bg-stone-50 text-olive/60"
                                  )}
                                >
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
                            <button 
                              type="button" 
                              onClick={onOpenHorseForm}
                              className="inline-flex items-center gap-2 px-4 py-2 bg-gold text-white rounded-full text-[9px] font-black uppercase tracking-widest hover:bg-olive transition-all"
                            >
                              <Plus className="w-3 h-3" />
                              {t('modals.createHorse')}
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {(formData.ownedHorses || []).length > 0 && (
                    <div className="flex flex-wrap gap-2 animate-in fade-in zoom-in-95">
                      {(formData.ownedHorses || []).map((id: string) => {
                        const horse = availableHorses.find(h => h.id === id);
                        if (!horse) return null;
                        return (
                          <div key={id} className="flex items-center gap-2 bg-white px-4 py-2 rounded-full border border-olive/5 shadow-sm group">
                            <span className="text-[10px] font-bold text-olive">{horse.name}</span>
                            <button 
                              type="button"
                              onClick={() => setFormData({...formData, ownedHorses: formData.ownedHorses.filter((hid: string) => hid !== id)})}
                              className="text-rose-400 hover:text-rose-600 transition-colors"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="flex justify-center pt-2">
                    <button 
                      type="button" 
                      onClick={onOpenHorseForm}
                      className="text-[9px] font-black uppercase tracking-widest text-olive/20 hover:text-gold transition-all flex items-center gap-2 group"
                    >
                      <Plus className="w-3 h-3 group-hover:rotate-90 transition-transform" />
                      {t('modals.addHorseAction')}
                    </button>
                  </div>

                  {error === 'modals.horseSelectionInvalid' && (
                    <p className="text-[10px] font-bold text-rose-500">
                      {formData.ownershipStatus === 'one' ? t('modals.selectOneHorse') : t('modals.selectAtLeastTwoHorses')}
                    </p>
                  )}
                </div>
              )}
            </div>
          </FormSection>

          {/* BLOC 7 — PRÉPARATION ACCÈS MEMBRE */}
          <FormSection title={t('modals.accessTitle')} icon={Lock} help={t('modals.createAccessHelp')}>
            <div className="bg-olive/5 p-6 md:p-8 rounded-[32px] border border-olive/5 space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <h5 className="text-sm font-black text-olive">{t('modals.createAccess')}</h5>
                  <p className="text-[10px] text-olive/40 font-bold italic">{t('modals.createAccessHelp')}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setFormData({...formData, createMemberAccess: !formData.createMemberAccess})}
                  className={cn(
                    "w-14 h-8 rounded-full transition-all relative flex items-center px-1",
                    formData.createMemberAccess ? "bg-gold" : "bg-olive/20"
                  )}
                >
                  <motion.div 
                    animate={{ x: formData.createMemberAccess ? 24 : 0 }}
                    className="w-6 h-6 bg-white rounded-full shadow-md" 
                  />
                </button>
              </div>

              {formData.createMemberAccess && (
                <div className="p-4 bg-white/60 rounded-2xl border border-gold/10 flex items-start gap-4 animate-in zoom-in-95 duration-300">
                  <div className="w-10 h-10 rounded-xl bg-gold/10 flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5 text-gold" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase font-black text-gold tracking-widest">{t('modals.accessContact')}</p>
                    <p className="text-[11px] font-bold text-olive/60 leading-relaxed">
                      {isMinor 
                        ? t('modals.accessDescMinor')
                        : t('modals.accessDescMajor')}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </FormSection>

          {/* LANGUAGE (FOR ALL) */}
          <FormSection title={t('modals.preferences')} icon={Settings} help={t('modals.preferencesHelp')}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.userLanguageLabel')}</label>
                <div className="relative">
                  <select
                    className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 px-5 font-bold text-olive appearance-none shadow-sm"
                    value={formData.preferredLanguage || 'fr'}
                    onChange={e => setFormData({...formData, preferredLanguage: e.target.value})}
                  >
                    {allLangs.map(lang => (
                      <option key={lang.code} value={lang.code}>
                        {lang.flag} {lang.name}
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-olive/20">
                    <Settings className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </div>
          </FormSection>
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
                <h5 className="text-lg font-serif italic text-gold">{t('modals.selectGroups')}</h5>
                <p className="text-[9px] uppercase font-black text-gold/40 tracking-widest">{t('modals.selectGroupsDesc')}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {customRoles.map(role => {
                const isActive = (formData.roles || []).includes(role.name);
                
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => {
                      const current = formData.roles || [];
                      const next = current.includes(role.name) 
                        ? current.filter((r: string) => r !== role.name) 
                        : [...current, role.name];
                      setFormData({...formData, roles: next});
                    }}
                    className={cn(
                      "relative flex flex-col items-center gap-3 p-6 rounded-3xl border transition-all",
                      isActive 
                        ? 'bg-white text-gold border-gold shadow-lg shadow-gold/5' 
                        : 'bg-white/40 text-olive/20 border-transparent hover:border-gold/10'
                    )}
                  >
                    <ShieldCheck className={cn("w-6 h-6", isActive ? 'opacity-100' : 'opacity-20')} />
                    <span className="text-[10px] font-black uppercase tracking-widest text-center">{role.name}</span>
                    {isActive && (
                      <div className="absolute top-2 right-2 w-4 h-4 bg-gold rounded-full flex items-center justify-center shadow-sm">
                        <Check className="w-2.5 h-2.5 text-white" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {customRoles.length === 0 && (
              <div className="py-12 text-center space-y-2">
                <Users className="w-8 h-8 text-olive/10 mx-auto" />
                <p className="text-xs text-olive/40 font-bold italic">{t('modals.noGroupsAvailable')}</p>
              </div>
            )}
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
               <h5 className="text-lg font-serif italic text-rose-700">{t('modals.alertesConfidentielles') || "Alertes Confidentielles"}</h5>
            </div>
            <div className="grid grid-cols-1 gap-3">
               {[
                 { id: 'prochainesSeances', label: t('modals.prochainesSeances') || "Prochaines Séances" },
                 { id: 'reservationsAttente', label: t('modals.reservationsAttente') || "Réservations en attente" },
                 { id: 'impayesCritiques', label: t('modals.impayesCritiques') || "Impayés critiques" },
                 { id: 'stocksBas', label: t('modals.stocksBas') || "Stocks bas (Boutique)" },
                 { id: 'equidesIndisponibles', label: t('modals.equidesIndisponibles') || "Équidés indisponibles" }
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
    </AnimatePresence>
  );
};
