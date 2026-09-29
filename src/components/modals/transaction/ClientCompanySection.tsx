import React from 'react';
import { useTranslation } from 'react-i18next';
import { Building2, BadgeCent } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { TransactionData } from '../../../types';
import { MOROCCO_CITIES } from '../../../constants/moroccoCities';

interface ClientCompanySectionProps {
  formData: Partial<TransactionData>;
  setFormData: (data: any) => void;
  handlePostalCodeChange: (code: string, isCompany: boolean) => void;
}

export const ClientCompanySection: React.FC<ClientCompanySectionProps> = ({
  formData, setFormData, handlePostalCodeChange
}) => {
  const { t } = useTranslation();

  if (!formData.isCompany) return null;

  return (
    <div className="md:col-span-2 mt-4 space-y-8 bg-gold/[0.03] rounded-[32px] p-8 border border-gold/10">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center">
            <Building2 className="w-5 h-5 text-gold" />
          </div>
          <div>
            <h4 className="text-[11px] uppercase font-black tracking-widest text-gold leading-none mb-1">{t('modals.companyDetails') || "Détails Entreprise"}</h4>
            <p className="text-[9px] font-bold text-gold/60 italic">{t('modals.companyLegalInfo')}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            type="button"
            onClick={() => setFormData({...formData, companyType: 'national', companyCountry: 'Maroc'})}
            className={cn(
              "px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all",
              formData.companyType === 'national' ? "bg-gold text-white shadow-md shadow-gold/20" : "text-gold/40 hover:text-gold/60"
            )}
          >
            {t('modals.companyTypeNational') || "National"}
          </button>
          <button 
            type="button"
            onClick={() => setFormData({...formData, companyType: 'foreign'})}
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
        <div className="space-y-2">
          <label className="text-[9px] uppercase font-black text-olive/40 tracking-[0.1em]">{t('modals.companyName')} <span className="text-gold">*</span></label>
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
              let newTitle = formData.title;
              if (!newTitle) {
                const typeLabel = t(`type_${formData.type}`) || t('type_invoice');
                const orderNum = formData.orderNumber ? `#${formData.orderNumber.toString().padStart(3, '0')}` : '';
                newTitle = `${typeLabel} ${orderNum} - ${name} - ${dateStr}`;
              }
              setFormData({...formData, companyName: name, title: newTitle});
            }}
          />
        </div>

        <div className="space-y-2">
          <label className="text-[9px] uppercase font-black text-olive/40 tracking-[0.1em]">{t('modals.registrationNumber')}</label>
          <input 
            className="w-full bg-white rounded-2xl border-none p-4 text-sm font-bold shadow-sm focus:ring-2 focus:ring-gold"
            placeholder={t('modals.registrationNumberPlaceholder') || "ICE / SIREN / RC"}
            value={formData.taxId || ''}
            onChange={e => setFormData({...formData, taxId: e.target.value})}
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <label className="text-[9px] uppercase font-black text-olive/40 tracking-[0.1em]">{t('modals.postalCode')}</label>
          </div>
          <input 
            className="w-full bg-white rounded-2xl border-none p-4 text-sm font-bold shadow-sm focus:ring-2 focus:ring-gold"
            placeholder="79000"
            value={formData.companyPostalCode || ''}
            onChange={e => handlePostalCodeChange(e.target.value, true)}
          />
          {formData.companyPostalCode && MOROCCO_CITIES[formData.companyPostalCode] && !formData.companyCity && (
            <div className="bg-gold/5 rounded-xl p-2 border border-gold/10">
              <button
                type="button"
                onClick={() => setFormData({...formData, companyCity: MOROCCO_CITIES[formData.companyPostalCode!]})}
                className="w-full text-left px-4 py-2 hover:bg-gold/5 rounded-lg transition-all"
              >
                <p className="text-[10px] font-black uppercase text-gold tracking-widest leading-none mb-1">{t('modals.citySuggestion')} {formData.companyPostalCode}</p>
                <p className="text-sm font-bold text-olive">{MOROCCO_CITIES[formData.companyPostalCode]}</p>
              </button>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-[9px] uppercase font-black text-olive/40 tracking-[0.1em]">{t('modals.email')}</label>
          <input 
            type="email"
            className="w-full bg-white rounded-2xl border-none p-4 text-sm font-bold shadow-sm focus:ring-2 focus:ring-gold"
            placeholder={t('modals.emailPlaceholder') || "exemple@email.com"}
            value={formData.companyEmail || ''}
            onChange={e => setFormData({...formData, companyEmail: e.target.value})}
          />
        </div>

        <div className="md:col-span-2 lg:col-span-3 pt-4 border-t border-gold/10">
          <div className="flex items-center gap-2 mb-4">
            <BadgeCent className="w-3.5 h-3.5 text-gold" />
            <h5 className="text-[9px] uppercase font-black tracking-widest text-gold/60">{t('modals.bankDetails') || "Coordonnées Bancaires"}</h5>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[9px] uppercase font-black text-olive/40 tracking-[0.1em]">{t('modals.bankBranch')}</label>
              <input 
                className="w-full bg-white rounded-2xl border-none p-4 text-sm font-bold shadow-sm focus:ring-2 focus:ring-gold"
                placeholder={t('modals.bankBranchPlaceholder') || "Ex : Agence Safi Médina"}
                value={formData.companyBank || ''}
                onChange={e => setFormData({...formData, companyBank: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[9px] uppercase font-black text-olive/40 tracking-[0.1em]">{t('modals.ibanLabel')}</label>
              <input 
                className="w-full bg-white rounded-2xl border-none p-4 text-sm font-mono font-bold shadow-sm focus:ring-2 focus:ring-gold"
                placeholder={t('modals.ibanPlaceholder') || "RIB (24 chiffres au Maroc)"}
                value={formData.companyIban || ''}
                onChange={e => setFormData({...formData, companyIban: e.target.value})}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
