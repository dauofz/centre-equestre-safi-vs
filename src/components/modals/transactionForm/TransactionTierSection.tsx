import React from 'react';
import { useTranslation } from 'react-i18next';
import { User as UserIcon, ChevronDown, Smartphone, Phone, Globe, Building2 } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { HelpIcon } from '../../modals/shared';
import { ToggleSwitch } from '../../ui/ToggleSwitch';
import { MOROCCO_CITIES } from '../../../constants/moroccoCities';

interface TierSectionProps {
  formData: any;
  onChange: (data: any) => void;
  members: any[];
  isExpense: boolean;
}

export const TransactionTierSection: React.FC<TierSectionProps> = ({ formData, onChange, members, isExpense }) => {
  const { t } = useTranslation();

  const handlePostalCodeChange = (code: string) => {
    const city = MOROCCO_CITIES[code] || '';
    onChange({ ...formData, postalCode: code, city });
  };

  return (
    <div className="bg-white rounded-[32px] p-8 border border-olive/5 shadow-sm space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Tier selection */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 mb-1">
            <div className="flex items-center gap-2">
              <UserIcon className="w-3.5 h-3.5 text-gold" />
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">
                {isExpense ? t('modals.tierSupplier') : t('modals.tierClient')} <span className="text-gold">*</span>
              </label>
            </div>
            <ToggleSwitchWrapper formData={formData} onChange={onChange} members={members} t={t} />
          </div>

          {!formData.isCompany ? (
            <IndividualTierSelect formData={formData} onChange={onChange} members={members} isExpense={isExpense} t={t} />
          ) : (
            <div className="p-4 bg-gold/5 border border-gold/10 rounded-2xl">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-gold" />
                <span className="text-[10px] font-bold text-gold">
                  {t('modals.companyModeActive') || "Mode Entreprise activé"}
                </span>
              </div>
              <p className="text-[9px] text-olive/40 mt-1 italic">{t('modals.companyLegalInfo')}</p>
            </div>
          )}
        </div>

        {/* Phones */}
        <PhonesSection formData={formData} onChange={onChange} t={t} />
      </div>

      {/* Address for individuals */}
      {!formData.isCompany && (
        <AddressSection formData={formData} onChange={onChange} handlePostalCodeChange={handlePostalCodeChange} t={t} />
      )}
    </div>
  );
};

/* ─── Sub-components ─── */

function ToggleSwitchWrapper({ formData, onChange, members, t }: any) {
  return (
    <button
      type="button"
      onClick={() => {
        const member = (members || []).find((m: any) => m.uid === formData.memberUid);
        const isNowCompany = !formData.isCompany;
        onChange({
          ...formData,
          isCompany: isNowCompany,
          companyCountry: formData.companyCountry || 'Maroc',
          companyType: formData.companyType || 'national',
          companyName: isNowCompany ? (formData.companyName || member?.displayName || formData.supplier || '') : formData.companyName
        });
      }}
      className={cn(
        "flex items-center gap-1.5 px-2 py-0.5 rounded-lg border transition-all text-[8px] font-black uppercase tracking-tighter shadow-sm",
        formData.isCompany
          ? "bg-olive text-white border-olive"
          : "bg-white text-olive/40 border-olive/10 hover:border-olive/20"
      )}
    >
      {formData.isCompany ? (
        <><Building2 className="w-2.5 h-2.5" /> {t('modals.legalPerson') || "Personne Morale"}</>
      ) : (
        <><UserIcon className="w-2.5 h-2.5" /> {t('modals.physicalPerson') || "Personne Physique"}</>
      )}
    </button>
  );
}

function IndividualTierSelect({ formData, onChange, members, isExpense, t }: any) {
  return (
    <div className="space-y-3">
      <div className="relative">
        <select
          className={cn(
            "w-full bg-[#FAFAF8] rounded-2xl border-none focus:ring-2 focus:ring-gold py-3 px-5 font-bold text-olive appearance-none transition-all",
            (!formData.memberUid && !formData.supplier?.trim()) && "ring-2 ring-rose-500/20"
          )}
          value={formData.memberUid || ''}
          onChange={e => {
            const uid = e.target.value;
            const member = members.find((m: any) => m.uid === uid);
            const dateStr = new Date().toLocaleDateString('fr-FR');
            const typeLabel = formData.type ? (t(`modals.type${formData.type.charAt(0).toUpperCase() + formData.type.slice(1)}`) || 'Opération') : 'Opération';
            const newTitle = `${typeLabel} - ${member?.displayName || 'Tiers'} - ${dateStr}`;
            onChange({ ...formData, memberUid: uid, userId: uid, title: newTitle, supplier: '' });
          }}
        >
          <option value="">{t('modals.selectMember')}</option>
          {members.map((m: any) => (
            <option key={m.uid} value={m.uid}>{m.displayName}</option>
          ))}
        </select>
        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none" />
      </div>

      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-olive/5" />
        <span className="text-[7px] font-black text-olive/20 uppercase tracking-widest whitespace-nowrap">{t('modals.manualEntry')}</span>
        <div className="h-px flex-1 bg-olive/5" />
      </div>

      <div className="relative group">
        <input
          className={cn(
            "w-full bg-[#FAFAF8] rounded-2xl border-none focus:ring-2 focus:ring-gold py-3 px-5 font-bold text-olive transition-all pr-24",
            (!formData.memberUid && !formData.supplier?.trim()) && "ring-2 ring-rose-500/20 placeholder:text-rose-400 bg-rose-50/10"
          )}
          value={formData.supplier || ''}
          onChange={e => {
            const name = e.target.value;
            const dateStr = new Date().toLocaleDateString('fr-FR');
            const typeLabel = formData.type ? (t(`modals.type${formData.type.charAt(0).toUpperCase() + formData.type.slice(1)}`) || '') : (isExpense ? 'Dépense' : 'Opération');
            onChange({ ...formData, supplier: name, memberUid: '', userId: '', title: `${typeLabel} - ${name || 'Tiers'} - ${dateStr}` });
          }}
          placeholder={isExpense ? (t('modals.supplierPlaceholder') || "Rechercher un fournisseur ou prestataire...") : (t('modals.clientPlaceholder') || "Rechercher un cavalier ou client...")}
        />
        {!formData.supplier && !formData.memberUid && (
          <button
            type="button"
            onClick={() => onChange({ ...formData, supplier: isExpense ? 'Fournisseur Divers' : 'Client Divers', memberUid: '', userId: '' })}
            className="absolute right-2 top-1.5 px-3 py-1.5 rounded-xl bg-gold/10 text-gold text-[8px] font-black uppercase tracking-tighter hover:bg-gold/20 transition-all"
          >
            {t('modals.guestClient')}
          </button>
        )}
      </div>
    </div>
  );
}

function PhonesSection({ formData, onChange, t }: any) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 mb-1">
            <Smartphone className="w-3.5 h-3.5 text-gold" />
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">
              {t('modals.mobilePhone')} {formData.isWhatsapp && <span className="text-gold">*</span>}
            </label>
          </div>
          <div className="flex gap-4">
            <input
              className={cn(
                "flex-1 bg-[#FAFAF8] rounded-2xl border-none focus:ring-2 focus:ring-gold py-3 px-5 font-bold text-olive",
                formData.isWhatsapp && !formData.phone && "ring-2 ring-rose-500/20"
              )}
              value={formData.phone || ''}
              onChange={e => onChange({ ...formData, phone: e.target.value })}
              placeholder="06 12 34 56 78"
            />
            <div className="flex items-center gap-3 px-4 py-2 bg-[#FAFAF8] rounded-2xl border border-olive/5">
              <ToggleSwitch
                enabled={!!formData.isWhatsapp}
                onChange={(val) => onChange({ ...formData, isWhatsapp: val })}
                size="sm"
                activeColor="bg-green-500"
                label="WhatsApp"
              />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 mb-1">
            <Phone className="w-3.5 h-3.5 text-olive/30" />
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">
              {formData.isCompany ? t('modals.companyPhone') : t('modals.landlinePhone')}
            </label>
          </div>
          <div className="flex gap-4">
            <input
              className="flex-1 bg-[#FAFAF8] rounded-2xl border-none focus:ring-2 focus:ring-gold py-3 px-5 font-bold text-olive"
              value={formData.landline || ''}
              onChange={e => onChange({ ...formData, landline: e.target.value })}
              placeholder="05 24 33 22 11"
            />
            {formData.isCompany && (
              <div className="flex items-center gap-3 px-4 py-2 bg-[#FAFAF8] rounded-2xl border border-olive/5">
                <ToggleSwitch
                  enabled={!!formData.companyWhatsapp}
                  onChange={(val) => onChange({ ...formData, companyWhatsapp: val })}
                  size="sm"
                  activeColor="bg-green-500"
                  label="WhatsApp"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function AddressSection({ formData, onChange, handlePostalCodeChange, t }: any) {
  return (
    <div className="mt-4 pt-6 border-t border-olive/5 space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Globe className="w-3.5 h-3.5 text-gold" />
        <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.billingAddress')}</label>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-3">
          <input className="w-full bg-[#FAFAF8] rounded-xl border-none py-3 px-4 text-sm font-bold"
            placeholder={t('modals.streetNumber') || "N°"} value={formData.streetNumber || ''}
            onChange={e => onChange({ ...formData, streetNumber: e.target.value })} />
        </div>
        <div className="md:col-span-9">
          <input className="w-full bg-[#FAFAF8] rounded-xl border-none py-3 px-4 text-sm font-bold"
            placeholder={t('modals.streetName') || "Rue / Boulevard / Quartier..."} value={formData.streetName || ''}
            onChange={e => onChange({ ...formData, streetName: e.target.value })} />
        </div>
        <div className="md:col-span-4">
          <input className="w-full bg-[#FAFAF8] rounded-xl border-none py-3 px-4 text-sm font-bold"
            placeholder={t('modals.postalCode') || "Code postal (Ex: 46000)"} value={formData.postalCode || ''}
            onChange={e => handlePostalCodeChange(e.target.value)} />
        </div>
        <div className="md:col-span-8 relative">
          <input className={cn("w-full bg-[#FAFAF8] rounded-xl border-none py-3 px-4 text-sm font-bold transition-all",
            MOROCCO_CITIES[formData.postalCode || ''] ? "ring-2 ring-gold/20" : "")}
            placeholder={t('modals.city') || "Ville (Ex: Safi)"} value={formData.city || ''}
            onChange={e => onChange({ ...formData, city: e.target.value })} />
          {formData.postalCode && MOROCCO_CITIES[formData.postalCode] && formData.city !== MOROCCO_CITIES[formData.postalCode] && (
            <div className="absolute top-full left-0 right-0 mt-1 z-10 bg-white border border-olive/10 rounded-xl shadow-xl p-1 animate-in slide-in-from-top-2">
              <button type="button"
                onClick={() => onChange({ ...formData, city: MOROCCO_CITIES[formData.postalCode] })}
                className="w-full text-left px-4 py-2 hover:bg-gold/5 rounded-lg transition-all">
                <p className="text-[10px] font-black uppercase text-gold tracking-widest leading-none mb-1">
                  {t('modals.citySuggestion')} {formData.postalCode}
                </p>
                <p className="text-sm font-bold text-olive">{MOROCCO_CITIES[formData.postalCode]}</p>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
