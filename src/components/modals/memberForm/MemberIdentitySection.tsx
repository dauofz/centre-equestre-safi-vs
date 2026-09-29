import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { User as UserIcon, ShieldCheck, Check, MapPin, Phone, Mail, UserPlus, Settings } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { HelpIcon, FormSection } from '../shared';
import { AssetUpload } from '../../ui/AssetUpload';

interface IdentitySectionProps {
  formData: any;
  onChange: (data: any) => void;
  error: string | null;
}

export const MemberIdentitySection: React.FC<IdentitySectionProps> = ({ formData, onChange, error }) => {
  const { t } = useTranslation();

  const isMinor = useMemo(() => {
    if (!formData.birthDate) return false;
    const today = new Date();
    const birthDate = new Date(formData.birthDate);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
    return age < 18;
  }, [formData.birthDate]);

  const handleZipChange = (val: string, targetPrefix: string = '') => {
    const updated = { ...formData };
    if (targetPrefix === 'tutor1') {
      updated.tutor1 = { ...formData.tutor1, zipCode: val };
      if (val === '46000') updated.tutor1.city = 'Safi';
    } else if (targetPrefix === 'tutor2') {
      updated.tutor2 = { ...formData.tutor2, zipCode: val };
      if (val === '46000') updated.tutor2.city = 'Safi';
    } else {
      updated.zipCode = val;
      if (val === '46000') updated.city = 'Safi';
    }
    onChange(updated);
  };

  return (
    <motion.div
      key="identity"
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-12"
    >
      {/* Identity */}
      <FormSection title={t('modals.identite')} icon={UserIcon} help={t('modals.identityVerification')}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
          <AssetUpload
            label={t('modals.portrait')}
            type="image"
            value={formData.portraitUrl}
            onUpload={(url) => onChange({ ...formData, portraitUrl: url })}
            helperText={t('modals.portraitHelp')}
          />
          <AssetUpload
            label={t('modals.identityDocument')}
            type="any"
            value={formData.identityDocUrl}
            onUpload={(url) => onChange({ ...formData, identityDocUrl: url })}
            helperText={t('modals.idDocHelp')}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.name')} *</label>
            <input required placeholder={t('modals.namePlaceholder') || "Prénom et Nom de l'adhérent"}
              className={cn("w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 px-5 font-bold text-olive text-sm shadow-sm", error === 'modals.nameRequired' && "ring-2 ring-rose-500")}
              value={formData.displayName || ''}
              onChange={e => onChange({ ...formData, displayName: e.target.value })} />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.birthDate')} *</label>
              <HelpIcon text={t('modals.birthDateHelp')} />
            </div>
            <input required type="date"
              className={cn("w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 px-5 font-bold text-olive shadow-sm", error === 'modals.birthDateRequired' && "ring-2 ring-rose-500")}
              value={formData.birthDate || ''}
              onChange={e => onChange({ ...formData, birthDate: e.target.value })} />
          </div>
        </div>
      </FormSection>

      {/* Contact & Address (if major) */}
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
                <input placeholder={t('modals.phonePlaceholder') || "+212 6..."}
                  className={cn("w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 pl-12 pr-5 font-bold text-olive shadow-sm", error === 'modals.emailOrPhoneRequired' && "ring-2 ring-rose-500")}
                  value={formData.phone || ''}
                  onChange={e => onChange({ ...formData, phone: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.emailLabel')}</label>
                <HelpIcon text={t('modals.emailHelp')} />
              </div>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20" />
                <input type="email" placeholder={t('modals.emailPlaceholder') || "votre@email.com"}
                  className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 pl-12 pr-5 font-bold text-olive shadow-sm"
                  value={formData.email || ''}
                  onChange={e => onChange({ ...formData, email: e.target.value })} />
              </div>
            </div>
          </div>
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.address')} *</label>
              <input placeholder={t('modals.addressPlaceholder') || "N° et nom de rue, quartier..."}
                className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 px-5 font-bold text-olive shadow-sm"
                value={formData.address || ''}
                onChange={e => onChange({ ...formData, address: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.zipCode')} *</label>
                <input placeholder={t('modals.zipCodePlaceholder') || "Ex : 46000"}
                  className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 px-5 font-bold text-olive shadow-sm"
                  value={formData.zipCode || ''}
                  onChange={e => handleZipChange(e.target.value)} />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.city')} *</label>
                <input placeholder={t('modals.cityPlaceholder') || "Ex : Safi"}
                  className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 px-5 font-bold text-olive shadow-sm"
                  value={formData.city || ''}
                  onChange={e => onChange({ ...formData, city: e.target.value })} />
              </div>
              <div className="space-y-2 col-span-2 md:col-span-1">
                <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.countryLabel')}</label>
                <input className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 px-5 font-bold text-olive shadow-sm"
                  value={formData.country || t('modals.defaultCountry')}
                  onChange={e => onChange({ ...formData, country: e.target.value })} />
              </div>
            </div>
          </div>
        </FormSection>
      )}

      {/* Tutors (if minor) */}
      {isMinor && <MemberTutorsSection formData={formData} onChange={onChange} error={error} t={t} handleZipChange={handleZipChange} />}

    </motion.div>
  );
};

/* ─── Tutors Section ─── */

function MemberTutorsSection({ formData, onChange, error, t, handleZipChange }: any) {
  return (
    <FormSection title={t('modals.tutorSectionTitle')} icon={ShieldCheck} help={t('modals.tuteurRequired')}>
      <div className="space-y-12">
        {/* Tutor 1 */}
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
            {['name', 'relation', 'phone', 'email'].map(field => (
              <div key={field} className="space-y-2">
                <label className="text-[10px] uppercase font-black text-olive/40">
                  {t(field === 'name' ? 'modals.name' : field === 'relation' ? 'modals.tutorRelation' : field === 'phone' ? 'modals.memberPhone' : 'modals.emailLabel')}
                  {field !== 'email' && ' *'}
                </label>
                <input
                  type={field === 'email' ? 'email' : 'text'}
                  placeholder={field === 'relation' ? t('modals.tutorRelationPlaceholder') : field === 'phone' ? t('modals.phonePlaceholder') : ''}
                  value={formData.tutor1?.[field] || ''}
                  onChange={e => onChange({ ...formData, tutor1: { ...formData.tutor1, [field]: e.target.value } })}
                  className="w-full bg-white rounded-xl py-3 px-4 font-bold text-olive shadow-sm border-none focus:ring-2 focus:ring-gold"
                />
              </div>
            ))}
          </div>
          <TutorAddress tutor={formData.tutor1} prefix="tutor1" onChange={onChange} formData={formData} handleZipChange={handleZipChange} t={t} error={error} />
          <TutorPermissions tutor={formData.tutor1} prefix="tutor1" onChange={onChange} formData={formData} t={t} />
        </div>

        {/* Tutor 2 */}
        <div className="bg-white/40 p-6 md:p-8 rounded-[32px] border border-gold/5 space-y-6 opacity-80 hover:opacity-100 transition-opacity text-olive/60">
          <div className="flex items-center justify-between">
            <h5 className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
              <UserPlus className="w-4 h-4" /> {t('modals.tutor2')}
            </h5>
            <HelpIcon text={t('modals.tutor2Help')} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {['name', 'phone'].map(field => (
              <div key={field} className="space-y-2">
                <label className="text-[10px] uppercase font-black text-olive/40">
                  {t(field === 'name' ? 'modals.name' : 'modals.memberPhone')}
                </label>
                <input
                  placeholder={field === 'phone' ? t('modals.phonePlaceholder') || "+212 ..." : ''}
                  value={formData.tutor2?.[field] || ''}
                  onChange={e => onChange({ ...formData, tutor2: { ...formData.tutor2, [field]: e.target.value } })}
                  className="w-full bg-white rounded-xl py-3 px-4 font-bold text-olive shadow-sm border-none focus:ring-2 focus:ring-gold"
                />
              </div>
            ))}
          </div>
          <TutorAddress tutor={formData.tutor2} prefix="tutor2" onChange={onChange} formData={formData} handleZipChange={handleZipChange} t={t} error={error} />
        </div>
      </div>
    </FormSection>
  );
}

function TutorAddress({ tutor, prefix, onChange, formData, handleZipChange, t, error }: any) {
  const ringClass = error === 'modals.tuteurRequired' ? 'ring-2 ring-rose-500' : '';
  return (
    <div className="space-y-4 pt-4">
      <div className="space-y-2">
        <label className="text-[10px] uppercase font-black text-olive/40">{t('modals.address')} *</label>
        <input value={tutor?.address || ''}
          onChange={e => onChange({ ...formData, [prefix]: { ...tutor, address: e.target.value } })}
          className={`w-full bg-white rounded-xl py-3 px-4 font-bold text-olive shadow-sm border-none focus:ring-2 focus:ring-gold ${ringClass}`} />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <input placeholder={t('modals.zipCode') || "Code postal"} value={tutor?.zipCode || ''}
          onChange={e => handleZipChange(e.target.value, prefix)}
          className={`bg-white rounded-xl py-3 px-4 font-bold text-olive shadow-sm border-none focus:ring-2 focus:ring-gold ${ringClass}`} />
        <input placeholder={t('modals.city') || "Ville"} value={tutor?.city || ''}
          onChange={e => onChange({ ...formData, [prefix]: { ...tutor, city: e.target.value } })}
          className={`bg-white rounded-xl py-3 px-4 font-bold text-olive shadow-sm border-none focus:ring-2 focus:ring-gold ${ringClass}`} />
        <input placeholder={t('modals.country') || t('modals.defaultCountry') || "Maroc"} value={tutor?.country || t('modals.defaultCountry')}
          onChange={e => onChange({ ...formData, [prefix]: { ...tutor, country: e.target.value } })}
          className={`bg-white rounded-xl py-3 px-4 font-bold text-olive shadow-sm border-none focus:ring-2 focus:ring-gold ${ringClass}`} />
      </div>
    </div>
  );
}

function TutorPermissions({ tutor, prefix, onChange, formData, t }: any) {
  const opts = [
    { id: 'isMain', label: t('modals.tutorMainContact') },
    { id: 'allowComm', label: t('modals.tutorAllowComm') },
    { id: 'allowManage', label: t('modals.tutorAllowManage') },
  ];
  return (
    <div className="flex flex-wrap gap-4 pt-4">
      {opts.map(opt => (
        <button key={opt.id} type="button"
          onClick={() => onChange({ ...formData, [prefix]: { ...tutor, [opt.id]: !tutor?.[opt.id] } })}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-full text-[9px] font-black uppercase tracking-widest transition-all border-2",
            tutor?.[opt.id] ? "bg-gold border-gold text-white" : "bg-white border-gold/10 text-gold/40 hover:border-gold/30"
          )}>
          {tutor?.[opt.id] ? <Check className="w-3 h-3" /> : <Settings className="w-3 h-3" />}
          {opt.label}
        </button>
      ))}
    </div>
  );
}
