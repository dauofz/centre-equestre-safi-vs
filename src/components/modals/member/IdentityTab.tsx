import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { 
  User as UserIcon, 
  ShieldCheck, 
  Check, 
  MapPin, 
  Phone, 
  Mail, 
  Trophy as HorseIcon, 
  Search, 
  Plus, 
  X, 
  UserPlus,  Lock
} from 'lucide-react';
import { cn } from '../../../lib/utils';
import { HelpIcon, FormSection } from '../shared';
import { AssetUpload } from '../../ui/AssetUpload';

interface IdentityTabProps {
  formData: any;
  setFormData: (data: any) => void;
  isMinor: boolean;
  error: string | null;
  handleZipChange: (val: string, targetPrefix?: string) => void;
  handleGalopSelect: (order: number, id: string) => void;
  horseSearch: string;
  setHorseSearch: (val: string) => void;
  filteredHorses: any[];
  galopLevels: any[];
  availableHorses: any[];
  onOpenHorseForm?: () => void;
}

export const IdentityTab: React.FC<IdentityTabProps> = ({
  formData,
  setFormData,
  isMinor,
  error,
  handleZipChange,
  handleGalopSelect,
  horseSearch,
  setHorseSearch,
  filteredHorses,
  galopLevels,
  availableHorses,
  onOpenHorseForm
}) => {
  const { t } = useTranslation();

  return (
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
              placeholder={t('modals.namePlaceholder') || "Prénom et Nom de l'adhérent"}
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
                  placeholder={t('modals.phonePlaceholder') || "+212 6..."}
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
                  placeholder={t('modals.emailPlaceholder') || "votre@email.com"}
                  className={cn("w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 pl-12 pr-5 font-bold text-olive shadow-sm", error === 'modals.emailRequiredForStaff' && "ring-2 ring-rose-500")}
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
                placeholder={t('modals.addressPlaceholder') || "N° et nom de rue, quartier..."}
                className={cn("w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 px-5 font-bold text-olive shadow-sm", error === 'modals.addressRequired' && "ring-2 ring-rose-500")}
                value={formData.address || ''} 
                onChange={e => setFormData({...formData, address: e.target.value})}
              />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.zipCode')} *</label>
                <input 
                  placeholder={t('modals.zipCodePlaceholder') || "Ex : 46000"}
                  className={cn("w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 px-5 font-bold text-olive shadow-sm", error === 'modals.zipCodeRequired' && "ring-2 ring-rose-500")}
                  value={formData.zipCode || ''} 
                  onChange={e => handleZipChange(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.city')} *</label>
                <input 
                  placeholder={t('modals.cityPlaceholder') || "Ex : Safi"}
                  className={cn("w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 px-5 font-bold text-olive shadow-sm", error === 'modals.cityRequired' && "ring-2 ring-rose-500")}
                  value={formData.city || ''} 
                  onChange={e => setFormData({...formData, city: e.target.value})}
                />
              </div>
              <div className="space-y-2 col-span-2 md:col-span-1">
                <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.countryLabel')}</label>
                <input 
                  className={cn("w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 px-5 font-bold text-olive shadow-sm", error === 'modals.countryRequired' && "ring-2 ring-rose-500")}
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
            <div className={cn(
              "bg-white/40 p-6 md:p-8 rounded-[32px] border transition-all space-y-6",
              error === 'modals.tuteurRequired' ? "border-rose-300 bg-rose-50/30" : "border-gold/10"
            )}>
              <div className="flex items-center justify-between">
                <h5 className="text-sm font-black uppercase tracking-widest text-gold flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" /> {t('modals.tutor1')}
                </h5>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <input placeholder={(t('modals.name') || "Nom complet") + ' *'} value={formData.tutor1?.name || ''} onChange={e => setFormData({...formData, tutor1: {...formData.tutor1, name: e.target.value}})} className="w-full bg-white rounded-xl py-3 px-4 font-bold text-olive" />
                <input placeholder={(t('modals.tutorRelation') || "Lien de parenté") + ' *'} value={formData.tutor1?.relation || ''} onChange={e => setFormData({...formData, tutor1: {...formData.tutor1, relation: e.target.value}})} className="w-full bg-white rounded-xl py-3 px-4 font-bold text-olive" />
                <input placeholder={(t('modals.memberPhone') || "Numéro de téléphone") + ' *'} value={formData.tutor1?.phone || ''} onChange={e => setFormData({...formData, tutor1: {...formData.tutor1, phone: e.target.value}})} className="w-full bg-white rounded-xl py-3 px-4 font-bold text-olive" />
                <input placeholder={t('modals.emailLabel') || "Adresse e-mail"} value={formData.tutor1?.email || ''} onChange={e => setFormData({...formData, tutor1: {...formData.tutor1, email: e.target.value}})} className="w-full bg-white rounded-xl py-3 px-4 font-bold text-olive" />
              </div>
              <div className="space-y-4">
                <input placeholder={t('modals.address') || "Adresse postale"} value={formData.tutor1?.address || ''} onChange={e => setFormData({...formData, tutor1: {...formData.tutor1, address: e.target.value}})} className={cn("w-full bg-white rounded-xl py-3 px-4 font-bold text-olive", error === 'modals.tuteurRequired' && "ring-2 ring-rose-500")} />
                <div className="grid grid-cols-3 gap-4">
                  <input placeholder={t('modals.zipCode') || "Code postal"} value={formData.tutor1?.zipCode || ''} onChange={e => handleZipChange(e.target.value, 'tutor1')} className={cn("bg-white rounded-xl py-3 px-4 font-bold text-olive", error === 'modals.tuteurRequired' && "ring-2 ring-rose-500")} />
                  <input placeholder={t('modals.city') || "Ville"} value={formData.tutor1?.city || ''} onChange={e => setFormData({...formData, tutor1: {...formData.tutor1, city: e.target.value}})} className={cn("bg-white rounded-xl py-3 px-4 font-bold text-olive", error === 'modals.tuteurRequired' && "ring-2 ring-rose-500")} />
                  <input placeholder={t('modals.country') || t('modals.defaultCountry') || "Maroc"} value={formData.tutor1?.country || t('modals.defaultCountry')} onChange={e => setFormData({...formData, tutor1: {...formData.tutor1, country: e.target.value}})} className={cn("bg-white rounded-xl py-3 px-4 font-bold text-olive", error === 'modals.tuteurRequired' && "ring-2 ring-rose-500")} />
                </div>
              </div>
            </div>

            <div className="bg-white/40 p-6 md:p-8 rounded-[32px] border border-gold/5 space-y-6 opacity-80 hover:opacity-100 transition-opacity">
              <h5 className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                <UserPlus className="w-4 h-4" /> {t('modals.tutor2')}
              </h5>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <input placeholder={t('modals.name') || "Nom du second tuteur"} value={formData.tutor2?.name || ''} onChange={e => setFormData({...formData, tutor2: {...formData.tutor2, name: e.target.value}})} className="w-full bg-white rounded-xl py-3 px-4 font-bold text-olive" />
                <input placeholder={t('modals.memberPhone') || "Numéro de téléphone"} value={formData.tutor2?.phone || ''} onChange={e => setFormData({...formData, tutor2: {...formData.tutor2, phone: e.target.value}})} className="w-full bg-white rounded-xl py-3 px-4 font-bold text-olive" />
              </div>
            </div>
          </div>
        </FormSection>
      )}

      {/* BLOC 5 — PROFIL ÉQUESTRE */}
      <FormSection title={t('modals.equestrianProfile')} icon={HorseIcon} help={t('modals.galopLevelHelp')}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.galopLevel')} *</label>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => handleGalopSelect(0, 'none')} className={cn("px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border-2", (formData.galop === 0 || !formData.galop) ? "bg-olive border-olive text-white shadow-lg" : "bg-white border-olive/5 text-olive/40")}>{t('modals.noGalop')}</button>
              {galopLevels.filter(l => l.active !== false).map(lvl => (
                <button key={lvl.id} type="button" onClick={() => handleGalopSelect(lvl.order, lvl.id)} className={cn("px-4 py-3 rounded-xl text-[10px] font-black transition-all border-2", (formData.galopHistory || []).includes(lvl.id) ? "bg-olive border-olive text-white shadow-lg" : "bg-white border-olive/5 text-olive/40")}>{lvl.shortLabel}</button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.discipline')}</label>
            <select className={cn("w-full bg-white rounded-2xl border-none py-4 px-5 font-bold text-olive shadow-sm", error === 'modals.disciplineRequired' && "ring-2 ring-rose-500")} value={formData.discipline || ''} onChange={e => setFormData({...formData, discipline: e.target.value})}>
              <option value="">{t('modals.selectDiscipline')}</option>
              <option value="plat">{t('modals.disciplinePlat')}</option>
              <option value="cso">{t('modals.disciplineCSO')}</option>
              <option value="poney_club">{t('modals.disciplinePoney')}</option>
              <option value="loisir">{t('modals.disciplineLoisir')}</option>
            </select>
          </div>
        </div>
      </FormSection>

      {/* BLOC 6 — LIEN AVEC LES CHEVAUX */}
      <FormSection title={t('modals.ownershipTitle')} icon={UserIcon} help={t('modals.ownershipHelp')}>
        <div className="space-y-6">
          <p className="text-xs font-bold text-olive italic">{t('modals.ownershipQuestion')}</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {['none', 'one', 'many'].map(opt => (
              <button key={opt} type="button" onClick={() => setFormData({...formData, ownershipStatus: opt, ownedHorses: []})} className={cn("flex items-center gap-3 p-4 rounded-2xl border-2 transition-all", formData.ownershipStatus === opt ? "bg-white border-gold text-gold shadow-md" : "bg-stone-50 border-transparent text-olive/30")}>
                <span className="text-[10px] font-black uppercase tracking-widest">{t(`modals.owns${opt.charAt(0).toUpperCase() + opt.slice(1)}`)}</span>
              </button>
            ))}
          </div>

          {formData.ownershipStatus && formData.ownershipStatus !== 'none' && (
            <div className="space-y-4 pt-2">
              {/* Badges des chevaux déjà sélectionnés */}
              {(formData.ownedHorses || []).length > 0 && (
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">
                    {formData.ownershipStatus === 'one' ? t('modals.ownedHorse') : t('modals.ownedHorses')} ({formData.ownedHorses.length})
                  </label>
                  <div className="flex flex-wrap gap-2 animate-in fade-in">
                    {(formData.ownedHorses || []).map((id: string) => {
                      const horse = availableHorses.find((h: any) => (h.id || h.uid) === id);
                      return (
                        <div key={id} className="flex items-center gap-2.5 bg-white pl-4 pr-2 py-2 rounded-2xl border border-olive/10 shadow-sm">
                          <HorseIcon className="w-3.5 h-3.5 text-gold" />
                          <div className="flex flex-col">
                            <span className="text-xs font-bold text-olive">{horse?.name || id}</span>
                            {horse?.breed && <span className="text-[8px] font-black uppercase text-olive/40">{horse.breed}</span>}
                          </div>
                          <button
                            type="button"
                            onClick={() => setFormData({
                              ...formData,
                              ownedHorses: (formData.ownedHorses || []).filter((hid: string) => hid !== id)
                            })}
                            className="p-1.5 hover:bg-rose-50 rounded-xl text-olive/20 hover:text-rose-500 transition-colors ml-1"
                            title="Retirer ce cheval"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Recherche de cheval existant */}
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-olive/20 group-focus-within:text-gold transition-colors"><Search className="w-4 h-4" /></div>
                <input
                  type="text"
                  placeholder={t('modals.searchHorse') || "Rechercher un cheval (nom ou race)..."}
                  value={horseSearch}
                  onChange={e => setHorseSearch(e.target.value)}
                  className="w-full bg-white rounded-2xl border-none py-4 pl-12 pr-6 font-bold text-olive shadow-sm text-sm focus:ring-2 focus:ring-gold"
                />
                {horseSearch && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-[24px] shadow-2xl border border-olive/5 z-50 max-h-[300px] overflow-y-auto p-2">
                    {filteredHorses.length > 0 ? (
                      filteredHorses.map(horse => (
                        <button key={horse.id} type="button" onClick={() => {
                          const current = formData.ownedHorses || [];
                          const isSelected = current.includes(horse.id);
                          let next;
                          if (formData.ownershipStatus === 'one') { next = [horse.id]; setHorseSearch(''); }
                          else { next = isSelected ? current.filter((id: string) => id !== horse.id) : [...current, horse.id]; }
                          setFormData({...formData, ownedHorses: next});
                        }} className={cn("w-full flex items-center justify-between p-3 rounded-xl transition-all text-left", (formData.ownedHorses || []).includes(horse.id) ? "bg-olive/10 text-olive" : "hover:bg-stone-50 text-olive/60")}>
                          <div className="flex items-center gap-3">
                            <HorseIcon className="w-4 h-4 text-gold" />
                            <div>
                              <span className="font-bold text-xs">{horse.name}</span>
                              {horse.breed && <span className="text-[9px] text-olive/40 block">{horse.breed}</span>}
                            </div>
                          </div>
                          {(formData.ownedHorses || []).includes(horse.id) && <Check className="w-4 h-4 text-gold" />}
                        </button>
                      ))
                    ) : (
                      <div className="py-4 text-center space-y-2">
                        <p className="text-xs text-olive/40 italic">"{horseSearch}" — Aucun cheval trouvé</p>
                        {onOpenHorseForm && (
                          <button
                            type="button"
                            onClick={onOpenHorseForm}
                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-gold text-white rounded-full text-[9px] font-black uppercase tracking-widest hover:bg-olive transition-all"
                          >
                            <Plus className="w-3 h-3" /> Créer ce cheval
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Bouton d'ajout d'un nouveau cheval */}
              {onOpenHorseForm && (
                <div className="flex justify-between items-center pt-1">
                  <button
                    type="button"
                    onClick={onOpenHorseForm}
                    className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gold hover:text-olive transition-colors py-1 px-2 rounded-lg hover:bg-gold/10"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {t('modals.addHorseAction', { defaultValue: "Créer et rattacher un nouvel équidé" })}
                  </button>
                  {error === 'modals.horseSelectionInvalid' && (
                    <span className="text-[10px] font-bold text-rose-500">
                      {formData.ownershipStatus === 'one' ? t('modals.selectOneHorse') : t('modals.selectAtLeastTwoHorses')}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </FormSection>

      {/* ACCESS PREPARATION */}
      <FormSection title={t('modals.accessTitle')} icon={Lock} help={t('modals.createAccessHelp')}>
        <div className="bg-olive/5 p-8 rounded-[32px] border border-olive/5 space-y-6">
          <div className="flex items-center justify-between">
            <h5 className="text-sm font-black text-olive">{t('modals.createAccess')}</h5>
            <button type="button" onClick={() => setFormData({...formData, createMemberAccess: !formData.createMemberAccess})} className={cn("w-14 h-8 rounded-full transition-all relative flex items-center px-1", formData.createMemberAccess ? "bg-gold" : "bg-olive/20")}>
              <motion.div animate={{ x: formData.createMemberAccess ? 24 : 0 }} className="w-6 h-6 bg-white rounded-full shadow-md" />
            </button>
          </div>
        </div>
      </FormSection>

    </motion.div>
  );
};
