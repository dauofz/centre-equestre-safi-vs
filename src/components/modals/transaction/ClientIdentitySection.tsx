import React from 'react';
import { useTranslation } from 'react-i18next';
import { User as UserIcon, Building2, ChevronDown, Smartphone, Phone, Globe, BadgeCent, History, Trophy, Calendar } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { HelpIcon } from '../shared';
import { TransactionData } from '../../../types';
import { MOROCCO_CITIES } from '../../../constants/moroccoCities';

interface ClientIdentitySectionProps {
  formData: Partial<TransactionData>;
  setFormData: (data: any) => void;
  members: any[];
  horses: any[];
  handleMemberChange: (uid: string) => void;
  handlePostalCodeChange: (code: string, isCompany: boolean) => void;
}

export const ClientIdentitySection: React.FC<ClientIdentitySectionProps> = ({
  formData, setFormData, members, horses, handleMemberChange, handlePostalCodeChange
}) => {
  const { t } = useTranslation();

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2 mb-1">
        <div className="flex items-center gap-2">
          <UserIcon className="w-3.5 h-3.5 text-gold" />
          <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">
            {formData.type === 'expense' ? t('modals.tierSupplier') : t('modals.tierClient')} <span className="text-gold">*</span>
          </label>
        </div>
        <button 
          type="button"
          onClick={() => {
            const member = members.find(m => m.uid === formData.memberUid);
            const isNowCompany = !formData.isCompany;
            setFormData({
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
      </div>
      
      {!formData.isCompany ? (
        <div className="space-y-3">
          <div className="relative">
            <select
              className={cn(
                "w-full bg-[#FAFAF8] rounded-2xl border-none focus:ring-2 focus:ring-gold py-3 px-5 font-bold text-olive appearance-none transition-all",
              )}
              value={formData.memberUid || ''}
              onChange={e => handleMemberChange(e.target.value)}
            >
              <option value="">{t('modals.selectMember')}</option>
              {members.map(m => (
                <option key={m.uid} value={m.uid}>{m.displayName} ({m.email})</option>
              ))}
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none" />
          </div>
          {!formData.memberUid && (
            <input 
              className="w-full bg-[#FAFAF8] rounded-2xl border-none p-4 text-sm font-bold shadow-sm focus:ring-2 focus:ring-gold"
              placeholder={t('modals.supplierPlaceholder') || "Nom du tiers..."}
              value={formData.supplier || ''}
              onChange={e => setFormData({...formData, supplier: e.target.value})}
            />
          )}
        </div>
      ) : (
        <input 
          className="w-full bg-[#FAFAF8] rounded-2xl border-none p-4 text-sm font-bold shadow-sm focus:ring-2 focus:ring-gold"
          placeholder={t('modals.companyNamePlaceholder') || "Ex : SARL Équestre, Fournisseur Alimentation..."}
          value={formData.companyName || ''}
          onChange={e => setFormData({...formData, companyName: e.target.value})}
        />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-olive/5">
        <div className="space-y-2">
          <div className="flex items-center gap-2 mb-1">
            <Phone className="w-3.5 h-3.5 text-gold" />
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.phone')}</label>
          </div>
          <div className="flex gap-2">
            <input 
              type="tel"
              className="flex-1 bg-[#FAFAF8] rounded-2xl border-none p-4 text-sm font-bold shadow-sm focus:ring-2 focus:ring-gold"
              placeholder="+212 6XX..."
              value={formData.phone || ''}
              onChange={e => setFormData({...formData, phone: e.target.value})}
            />
            <button 
              type="button"
              onClick={() => setFormData({...formData, isWhatsapp: !formData.isWhatsapp})}
              className={cn(
                "px-3 rounded-xl transition-all text-[8px] font-black uppercase",
                formData.isWhatsapp ? "bg-emerald-500 text-white" : "bg-stone-100 text-stone-400"
              )}
            >
              <Smartphone className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 mb-1">
            <Globe className="w-3.5 h-3.5 text-gold" />
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.email')}</label>
          </div>
          <input 
            type="email"
            className="w-full bg-[#FAFAF8] rounded-2xl border-none p-4 text-sm font-bold shadow-sm focus:ring-2 focus:ring-gold"
            placeholder={t('modals.emailPlaceholder') || "exemple@email.com"}
            value={formData.email || ''}
            onChange={e => setFormData({...formData, email: e.target.value})}
          />
        </div>
      </div>
    </div>
  );
};
