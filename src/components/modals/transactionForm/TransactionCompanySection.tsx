import React from 'react';
import { useTranslation } from 'react-i18next';
import { Building2, Globe, BadgeCent, HelpCircle } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { HelpIcon } from '../../modals/shared';
import { MOROCCO_CITIES } from '../../../constants/moroccoCities';

interface CompanySectionProps {
  formData: any;
  onChange: (data: any) => void;
}

export const TransactionCompanySection: React.FC<CompanySectionProps> = ({ formData, onChange }) => {
  const { t } = useTranslation();

  const handlePostalCodeChange = (code: string) => {
    onChange({ ...formData, companyPostalCode: code, companyCity: MOROCCO_CITIES[code] || '' });
  };

  return (
    <div className="md:col-span-2 mt-4 space-y-8 bg-gold/[0.03] rounded-[32px] p-8 border border-gold/10">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center">
            <Building2 className="w-5 h-5 text-gold" />
          </div>
          <div>
            <h4 className="text-[11px] uppercase font-black tracking-widest text-gold leading-none mb-1">
              {t('modals.companyDetails') || "Détails Entreprise"}
            </h4>
            <p className="text-[9px] font-bold text-gold/60 italic">{t('modals.companyLegalInfo')}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 p-1.5 bg-white/50 rounded-2xl border border-gold/10">
          <button
            type="button"
            onClick={() => onChange({ ...formData, companyType: 'national', companyCountry: 'Maroc' })}
            className={cn(
              "px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all",
              formData.companyType === 'national' ? "bg-gold text-white shadow-md shadow-gold/20" : "text-gold/40 hover:text-gold/60"
            )}
          >
            {t('modals.companyTypeNational') || "National"}
          </button>
          <button
            type="button"
            onClick={() => onChange({ ...formData, companyType: 'foreign' })}
            className={cn(
              "px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all",
              formData.companyType === 'foreign' ? "bg-gold text-white shadow-md shadow-gold/20" : "text-gold/40 hover:text-gold/60"
            )}
          >
            {t('modals.companyTypeForeign') || "Étranger"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {/* Company name */}
        <div className="space-y-2">
          <div className="flex justify-between px-1">
            <label className="text-[9px] uppercase font-black text-olive/40 tracking-[0.1em]">
              {t('modals.companyName')} <span className="text-gold">*</span>
            </label>
            <span className="text-[8px] font-bold text-rose-500 uppercase tracking-tighter">{t('modals.mandatoryField')}</span>
          </div>
          <input
            className={cn(
              "w-full bg-white rounded-2xl border-none p-4 text-sm font-bold shadow-sm focus:ring-2 focus:ring-gold transition-all",
              !formData.companyName ? "ring-2 ring-rose-500/20 bg-rose-50/10 placeholder:text-rose-300" : "bg-white"
            )}
            placeholder={t('modals.companyNamePlaceholder') || "Ex : SARL Équestre, Fournisseur Alimentation..."}
            value={formData.companyName || ''}
            onChange={e => {
              const name = e.target.value;
              const dateStr = new Date().toLocaleDateString('fr-FR');
              const newTitle = formData.title || `${formData.type === 'expense' ? 'Dépense' : 'Facture'} - ${name} - ${dateStr}`;
              onChange({ ...formData, companyName: name, companyCountry: formData.companyCountry || 'Maroc', title: newTitle });
            }}
          />
        </div>

        {/* Country */}
        <div className="space-y-2">
          <label className="text-[9px] uppercase font-black text-olive/40 tracking-[0.1em]">{t('modals.country') || "Pays"} <span className="text-gold">*</span></label>
          <div className="relative">
            <select
              disabled={formData.companyType === 'national'}
              className={cn(
                "w-full bg-white rounded-2xl border-none p-4 text-sm font-bold shadow-sm focus:ring-2 focus:ring-gold appearance-none pr-10",
                formData.companyType === 'national' && "opacity-50 cursor-not-allowed bg-olive/[0.02]"
              )}
              value={formData.companyType === 'national' ? 'Maroc' : (formData.companyCountry || 'Maroc')}
              onChange={e => onChange({ ...formData, companyCountry: e.target.value })}
            >
              <option value="Maroc">Maroc</option>
              <option value="France">France</option>
              <option value="Espagne">Espagne</option>
              <option value="Belgique">Belgique</option>
              <option value="Autre">Autre...</option>
            </select>
            <Globe className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gold/30" />
          </div>
        </div>

        {/* Tax ID */}
        <div className="space-y-2">
          <div className="flex justify-between px-1">
            <label className="text-[9px] uppercase font-black text-olive/40 tracking-[0.1em]">
              {formData.companyCountry === 'Maroc' ? 'ICE' : formData.companyCountry === 'France' ? 'SIRET / SIREN' : 'ID Fiscal'}
            </label>
            <HelpIcon text={t('modals.taxIdHelp') || "Identifiant légal unique."} />
          </div>
          <input
            className="w-full bg-white rounded-2xl border-none p-4 text-sm font-bold shadow-sm focus:ring-2 focus:ring-gold"
            placeholder={t('taxIdPlaceholder') || "ICE / SIREN / N° Fiscal"} value={formData.taxId || ''}
            onChange={e => onChange({ ...formData, taxId: e.target.value })} />
        </div>

        {/* Legal address */}
        <div className="md:col-span-2 space-y-4">
          <label className="text-[9px] uppercase font-black text-olive/40 tracking-[0.1em]">
            {t('modals.legalAddress') || "Siège Social"} <span className="text-gold">*</span>
          </label>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-3">
              <input className="w-full bg-white rounded-xl border-none p-4 text-sm font-bold shadow-sm"
                placeholder={t('modals.streetNumber') || "N°"} value={formData.companyStreetNumber || ''}
                onChange={e => onChange({ ...formData, companyStreetNumber: e.target.value })} />
            </div>
            <div className="md:col-span-9">
              <input className="w-full bg-white rounded-xl border-none p-4 text-sm font-bold shadow-sm"
                placeholder={t('modals.streetName') || "Rue / Boulevard / Quartier..."} value={formData.companyStreetName || ''}
                onChange={e => onChange({ ...formData, companyStreetName: e.target.value })} />
            </div>
            <div className="md:col-span-4">
              <input className="w-full bg-white rounded-xl border-none p-4 text-sm font-bold shadow-sm"
                placeholder={t('modals.postalCode') || "Code postal (Ex: 46000)"} value={formData.companyPostalCode || ''}
                onChange={e => handlePostalCodeChange(e.target.value)} />
            </div>
            <div className="md:col-span-8 relative">
              <input className={cn("w-full bg-white rounded-xl border-none p-4 text-sm font-bold shadow-sm transition-all",
                MOROCCO_CITIES[formData.companyPostalCode || ''] ? "ring-2 ring-gold/20" : "")}
                placeholder={t('modals.city') || "Ville (Ex: Safi)"} value={formData.companyCity || ''}
                onChange={e => onChange({ ...formData, companyCity: e.target.value })} />
              {formData.companyPostalCode && MOROCCO_CITIES[formData.companyPostalCode] && formData.companyCity !== MOROCCO_CITIES[formData.companyPostalCode] && (
                <div className="absolute top-full left-0 right-0 mt-1 z-10 bg-white border border-gold/20 rounded-xl shadow-xl p-1 animate-in slide-in-from-top-2">
                  <button type="button" onClick={() => onChange({ ...formData, companyCity: MOROCCO_CITIES[formData.companyPostalCode] })}
                    className="w-full text-left px-4 py-2 hover:bg-gold/5 rounded-lg transition-all">
                    <p className="text-[10px] font-black uppercase text-gold tracking-widest leading-none mb-1">
                      {t('modals.citySuggestion')} {formData.companyPostalCode}
                    </p>
                    <p className="text-sm font-bold text-olive">{MOROCCO_CITIES[formData.companyPostalCode]}</p>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Email */}
        <div className="space-y-2">
          <label className="text-[9px] uppercase font-black text-olive/40 tracking-[0.1em]">{t('modals.email')}</label>
          <input type="email" className="w-full bg-white rounded-2xl border-none p-4 text-sm font-bold shadow-sm focus:ring-2 focus:ring-gold"
            placeholder={t('modals.emailPlaceholder') || "exemple@email.com"} value={formData.companyEmail || ''}
            onChange={e => onChange({ ...formData, companyEmail: e.target.value })} />
        </div>

        {/* Bank details */}
        <div className="md:col-span-2 lg:col-span-3 pt-4 border-t border-gold/10">
          <div className="flex items-center gap-2 mb-4">
            <BadgeCent className="w-3.5 h-3.5 text-gold" />
            <h5 className="text-[9px] uppercase font-black tracking-widest text-gold/60">{t('modals.bankDetails') || "Coordonnées Bancaires"}</h5>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[9px] uppercase font-black text-olive/40 tracking-[0.1em]">{t('modals.bankBranch')}</label>
              <input className="w-full bg-white rounded-2xl border-none p-4 text-sm font-bold shadow-sm focus:ring-2 focus:ring-gold"
                placeholder={t('modals.bankBranchPlaceholder') || "Ex : Agence Safi Médina"} value={formData.companyBank || ''}
                onChange={e => onChange({ ...formData, companyBank: e.target.value })} />
            </div>
            <div className="space-y-2">
              <label className="text-[9px] uppercase font-black text-olive/40 tracking-[0.1em]">{t('modals.ibanLabel')}</label>
              <input className="w-full bg-white rounded-2xl border-none p-4 text-sm font-mono font-bold shadow-sm focus:ring-2 focus:ring-gold"
                placeholder={t('modals.ibanPlaceholder') || "RIB (24 chiffres au Maroc)"} value={formData.companyIban || ''}
                onChange={e => onChange({ ...formData, companyIban: e.target.value })} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
