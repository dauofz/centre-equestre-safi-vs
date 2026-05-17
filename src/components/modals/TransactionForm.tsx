import React from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Plus, 
  Trash2, 
  ChevronDown, 
  Calendar, 
  User as UserIcon, 
  TrendingUp, 
  TrendingDown, 
  FileText,
  BadgeCent,
  Trophy,
  History,
  Upload,
  Info,
  Building2,
  Globe,
  FileCheck,
  X,
  Phone,
  MessageCircle,
  Smartphone
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { HelpIcon } from './shared';
import { Tooltip } from '../ui/Tooltip';
import { TransactionData, TransactionLine, PaymentMode } from '../../types';
import { AssetUpload } from '../ui/AssetUpload';

interface TransactionFormProps {
  formData: Partial<TransactionData>;
  setFormData: (data: any) => void;
  members: any[];
  horses?: any[];
}

const MOROCCO_CITIES: Record<string, string> = {
  '10000': 'Rabat',
  '20000': 'Casablanca',
  '30000': 'Fès',
  '40000': 'Marrakech',
  '50000': 'Meknès',
  '60000': 'Oujda',
  '70100': 'Laâyoune',
  '80000': 'Agadir',
  '90000': 'Tanger',
  '44000': 'Essaouira',
  '46000': 'Safi',
  '12000': 'Témara',
  '11000': 'Salé',
  '20800': 'Mohammédia',
  '24000': 'El Jadida',
  '25000': 'Béni Mellal',
  '26000': 'Settat',
  '35000': 'Taza',
  '53000': 'Ifrane',
  '93000': 'Tétouan',
  '92000': 'Asilah',
};

export const TransactionForm: React.FC<TransactionFormProps> = ({
  formData,
  setFormData,
  members,
  horses = []
}) => {
  const { t } = useTranslation();
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileUploaded = (url: string) => {
    setFormData((prev: any) => ({
      ...prev,
      attachmentUrl: url,
      attachmentName: url ? 'Pièce jointe' : undefined
    }));
  };

  const handlePostalCodeChange = (code: string, isCompany: boolean) => {
    const city = MOROCCO_CITIES[code] || '';
    if (isCompany) {
      setFormData((prev: any) => ({ 
        ...prev, 
        companyPostalCode: code, 
        companyCity: city 
      }));
    } else {
      setFormData((prev: any) => ({ 
        ...prev, 
        postalCode: code, 
        city: city 
      }));
    }
  };

  const getFontSize = (val: number | string) => {
    const str = val.toString();
    const len = str.length;
    if (len > 12) return 'text-base';
    if (len > 10) return 'text-lg';
    if (len > 8) return 'text-xl md:text-2xl';
    if (len > 6) return 'text-2xl md:text-3xl';
    return 'text-3xl md:text-4xl';
  };

  const isInvoice = formData.type === 'invoice';
  const isPayment = formData.type === 'payment';
  const isExpense = formData.type === 'expense';
  const isQuote = formData.type === 'quote';
  const isCreditNote = formData.type === 'credit_note';

  const updateTotals = (lines: TransactionLine[]) => {
    const totalTTC = lines.reduce((acc, line) => acc + line.total, 0);
    setFormData((prev: any) => ({ 
      ...prev, 
      lines, 
      totalTTC,
      amountPaid: prev.type === 'payment' ? totalTTC : (prev.immediatePayment ? totalTTC : prev.amountPaid || 0)
    }));
  };

  const addLine = () => {
    const newLine: TransactionLine = {
      id: crypto.randomUUID(),
      designation: '',
      quantity: 1,
      unitPrice: 0,
      tvaRate: 20,
      total: 0
    };
    updateTotals([...(formData.lines || []), newLine]);
  };

  const removeLine = (id: string) => {
    updateTotals((formData.lines || []).filter(l => l.id !== id));
  };

  const updateLine = (id: string, updates: Partial<TransactionLine>) => {
    const newLines = (formData.lines || []).map(line => {
      if (line.id === id) {
        const updated = { ...line, ...updates };
        updated.total = (updated.quantity * updated.unitPrice) * (1 + (updated.tvaRate / 100));
        return updated;
      }
      return line;
    });
    updateTotals(newLines);
    
    // Auto-fill title if empty and we are editing the first line
    if (id === formData.lines?.[0]?.id && updates.designation && !formData.title) {
       setFormData((prev: any) => ({ ...prev, title: updates.designation }));
    }
  };

  const needsHorse = (isInvoice || isQuote || isCreditNote) && ['pension', 'care'].includes(formData.category || '');
  const needsPeriod = (isInvoice || isQuote || isCreditNote) && ['pension', 'stage'].includes(formData.category || '');

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      {/* BLOC 1 : TYPE DE PIÈCE & LIBELLÉ */}
      <div className="bg-white rounded-[32px] p-8 border border-olive/5 shadow-sm space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
            <div className="flex items-center gap-2 mb-1">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.title')} <span className="text-gold">*</span></label>
              <HelpIcon text={t('modals.titleHelp')} />
            </div>
            <input 
              required 
              className={cn(
                "w-full bg-[#FAFAF8] rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 px-6 font-bold text-olive text-lg transition-all",
                !formData.title && "ring-2 ring-rose-500/20"
              )}
              value={formData.title || ''} 
              onChange={e => {
                const newTitle = e.target.value;
                setFormData({...formData, title: newTitle});
              }}
              placeholder={t('modals.titlePlaceholder')}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 mb-1">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.operationNature')} <span className="text-gold">*</span></label>
              <HelpIcon text={t('modals.typeHelp')} />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
              {[
                { id: 'invoice', label: t('modals.typeInvoice') || "Facture", icon: TrendingUp, color: 'emerald', help: t('modals.invoiceHelp') || "Génère une créance à payer par le client." },
                { id: 'quote', label: t('modals.typeQuote') || "Devis", icon: FileText, color: 'blue', help: t('modals.quoteHelp') || "Proposition commerciale sans impact immédiat." },
                { id: 'payment', label: t('modals.typePayment') || "Paiement", icon: BadgeCent, color: 'gold', help: t('modals.paymentHelp') || "Enregistre un règlement reçu." },
                { id: 'credit_note', label: t('modals.typeCreditNote') || "Avoir", icon: History, color: 'purple', help: t('modals.creditNoteHelp') || "Annule ou réduit le montant d'une facture." },
                { id: 'expense', label: t('modals.typeExpense') || "Dépense", icon: TrendingDown, color: 'rose', help: t('modals.expenseHelp') || "Enregistre une facture fournisseur." }
              ].map(opt => (
                <div key={opt.id}>
                  <Tooltip content={opt.help}>
                    <button
                      type="button"
                      onClick={() => {
                        const newType = opt.id;
                        let newTitle = formData.title;
                        if (!newTitle) {
                          const dateStr = new Date().toLocaleDateString('fr-FR');
                          const typeLabel = t(`modals.type${opt.id.charAt(0).toUpperCase() + opt.id.slice(1)}`) || opt.label;
                          newTitle = `${typeLabel} - ${dateStr}`;
                        }
                        setFormData({...formData, type: newType, title: newTitle});
                      }}
                      className={cn(
                        "w-full py-3 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all",
                        formData.type === opt.id 
                          ? `bg-${opt.color}-50 border-${opt.color}-500 text-${opt.color}-600` 
                          : "bg-white border-olive/5 text-olive/20 hover:bg-olive/[0.02]"
                      )}
                    >
                      <opt.icon className="w-4 h-4" />
                      <span className="text-[8px] font-black uppercase tracking-widest">{opt.label}</span>
                    </button>
                  </Tooltip>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* BLOC 2 : TIERS & CONTEXTE */}
      <div className="bg-white rounded-[32px] p-8 border border-olive/5 shadow-sm space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-2">
                <UserIcon className="w-3.5 h-3.5 text-gold" />
                <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">
                  {isExpense ? t('modals.tierSupplier') : t('modals.tierClient')} <span className="text-gold">*</span>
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
                      (!formData.memberUid && !formData.userId && !formData.supplier?.trim()) && "ring-2 ring-rose-500/20"
                    )}
                    value={formData.memberUid || ''}
                    onChange={e => {
                      const uid = e.target.value;
                      const member = members.find(m => m.uid === uid);
                      const dateStr = new Date().toLocaleDateString('fr-FR');
                      let newTitle = formData.title;
                      if (!newTitle || newTitle.includes('Opération') || newTitle.includes('Dépense')) {
                        const typeValue = formData.type || '';
                        const typeLabel = (typeValue ? t(`modals.type${typeValue.charAt(0).toUpperCase() + typeValue.slice(1)}`) : '') || 'Opération';
                        newTitle = `${typeLabel} - ${member?.displayName || 'Tiers'} - ${dateStr}`;
                      }
                      setFormData({...formData, memberUid: uid, userId: uid, title: newTitle, supplier: ''});
                    }}
                  >
                    <option value="">{t('modals.selectMember')}</option>
                    {members.map(m => (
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
                      (!formData.memberUid && !formData.userId && !formData.supplier?.trim()) && "ring-2 ring-rose-500/20 placeholder:text-rose-400 bg-rose-50/10"
                    )}
                    value={formData.supplier || ''}
                    onChange={e => {
                      const name = e.target.value;
                      const dateStr = new Date().toLocaleDateString('fr-FR');
                      let newTitle = formData.title;
                      if (!newTitle || newTitle.includes('Opération') || newTitle.includes('Dépense') || newTitle.includes(' - ')) {
                        const typeValue = formData.type || '';
                        const typeLabel = (typeValue ? t(`modals.type${typeValue.charAt(0).toUpperCase() + typeValue.slice(1)}`) : '') || (isExpense ? 'Dépense' : 'Opération');
                        newTitle = `${typeLabel} - ${name || 'Tiers'} - ${dateStr}`;
                      }
                      setFormData({...formData, supplier: name, memberUid: '', userId: '', title: newTitle});
                    }}
                    placeholder={isExpense ? t('modals.supplierPlaceholder') : t('modals.clientPlaceholder')}
                  />
                  {!formData.supplier && !formData.memberUid && (
                    <button
                      type="button"
                      onClick={() => {
                        const guestName = isExpense ? 'Fournisseur Divers' : 'Client Divers';
                        setFormData({ ...formData, supplier: guestName, memberUid: '', userId: '' });
                      }}
                      className="absolute right-2 top-1.5 px-3 py-1.5 rounded-xl bg-gold/10 text-gold text-[8px] font-black uppercase tracking-tighter hover:bg-gold/20 transition-all"
                    >
                      {t('modals.guestClient')}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-4 bg-gold/5 border border-gold/10 rounded-2xl">
                 <div className="flex items-center gap-2">
                   <Building2 className="w-4 h-4 text-gold" />
                                       <span className="text-[10px] font-bold text-gold">{t('modals.companyModeActive') || "Mode Entreprise activé"}</span>

                 </div>
                                   <p className="text-[9px] text-olive/40 mt-1 italic">{t('modals.companyLegalInfo')}</p>

              </div>
            )}
          </div>

          <div className="md:col-span-2 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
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
                    onChange={e => setFormData({...formData, phone: e.target.value})}
                    placeholder={t('modals.phonePlaceholder') || "06 12 34 56 78"}
                    required={formData.isWhatsapp}
                  />
                  <div className="flex items-center gap-3 px-4 py-2 bg-[#FAFAF8] rounded-2xl border border-olive/5">
                    <button
                      type="button"
                      onClick={() => setFormData({...formData, isWhatsapp: !formData.isWhatsapp})}
                      className={cn(
                        "w-10 h-6 rounded-full transition-all relative shrink-0",
                        formData.isWhatsapp ? "bg-green-500" : "bg-olive/10"
                      )}
                    >
                      <div className={cn(
                        "absolute top-1 w-4 h-4 rounded-full bg-white transition-all",
                        formData.isWhatsapp ? "left-5" : "left-1"
                      )} />
                    </button>
                    <span className="text-[9px] font-black uppercase text-olive/60">WhatsApp</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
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
                    onChange={e => setFormData({...formData, landline: e.target.value})}
                    placeholder={t('modals.phonePlaceholder') || "05 24 33 22 11"}
                  />
                  {formData.isCompany && (
                    <div className="flex items-center gap-3 px-4 py-2 bg-[#FAFAF8] rounded-2xl border border-olive/5">
                      <button
                        type="button"
                        onClick={() => setFormData({...formData, companyWhatsapp: !formData.companyWhatsapp})}
                        className={cn(
                          "w-10 h-6 rounded-full transition-all relative shrink-0",
                          formData.companyWhatsapp ? "bg-green-500" : "bg-olive/10"
                        )}
                      >
                        <div className={cn(
                          "absolute top-1 w-4 h-4 rounded-full bg-white transition-all",
                          formData.companyWhatsapp ? "left-5" : "left-1"
                        )} />
                      </button>
                      <span className="text-[9px] font-black uppercase text-olive/60">WhatsApp</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Address fields for Particulier */}
            {!formData.isCompany && (
              <div className="mt-4 pt-6 border-t border-olive/5 space-y-4">
                <div className="flex items-center gap-2 mb-2">
                  <Globe className="w-3.5 h-3.5 text-gold" />
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.billingAddress')}</label>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  <div className="md:col-span-3">
                    <input 
                      className="w-full bg-[#FAFAF8] rounded-xl border-none py-3 px-4 text-sm font-bold"
                      placeholder={t('modals.streetNumber')}
                      value={formData.streetNumber || ''}
                      onChange={e => setFormData({...formData, streetNumber: e.target.value})}
                    />
                  </div>
                  <div className="md:col-span-9">
                    <input 
                      className="w-full bg-[#FAFAF8] rounded-xl border-none py-3 px-4 text-sm font-bold"
                      placeholder={t('modals.streetName')}
                      value={formData.streetName || ''}
                      onChange={e => setFormData({...formData, streetName: e.target.value})}
                    />
                  </div>
                  <div className="md:col-span-4">
                    <input 
                      className="w-full bg-[#FAFAF8] rounded-xl border-none py-3 px-4 text-sm font-bold"
                      placeholder={t('modals.postalCode') || "Code Postal"}
                      value={formData.postalCode || ''}
                      onChange={e => handlePostalCodeChange(e.target.value, false)}
                    />
                  </div>
                  <div className="md:col-span-8 relative">
                    <input 
                      className={cn(
                        "w-full bg-[#FAFAF8] rounded-xl border-none py-3 px-4 text-sm font-bold transition-all",
                        MOROCCO_CITIES[formData.postalCode || ''] ? "ring-2 ring-gold/20" : ""
                      )}
                      placeholder={t('modals.city') || "Ville"}
                      value={formData.city || ''}
                      onChange={e => setFormData({...formData, city: e.target.value})}
                    />
                    {formData.postalCode && MOROCCO_CITIES[formData.postalCode] && formData.city !== MOROCCO_CITIES[formData.postalCode] && (
                      <div className="absolute top-full left-0 right-0 mt-1 z-10 bg-white border border-olive/10 rounded-xl shadow-xl p-1 animate-in slide-in-from-top-2">
                        <button
                          type="button"
                          onClick={() => setFormData({...formData, city: MOROCCO_CITIES[formData.postalCode!]})}
                          className="w-full text-left px-4 py-2 hover:bg-gold/5 rounded-lg transition-all"
                        >
                          <p className="text-[10px] font-black uppercase text-gold tracking-widest leading-none mb-1">{t('modals.citySuggestion')} {formData.postalCode}</p>
                          <p className="text-sm font-bold text-olive">{MOROCCO_CITIES[formData.postalCode]}</p>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* BLOC : COORDONNÉES ENTREPRISE (PRO) */}
          {formData.isCompany && (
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

                <div className="flex items-center gap-3 p-1.5 bg-white/50 rounded-2xl border border-gold/10">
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
                  <div className="flex justify-between px-1">
                    <label className="text-[9px] uppercase font-black text-olive/40 tracking-[0.1em]">{t('modals.companyName')} <span className="text-gold">*</span></label>
                    <span className="text-[8px] font-bold text-rose-500 uppercase tracking-tighter">{t('modals.mandatoryField')}</span>
                  </div>
                  <input 
                    className={cn(
                      "w-full bg-white rounded-2xl border-none p-4 text-sm font-bold shadow-sm focus:ring-2 focus:ring-gold transition-all",
                      !formData.companyName ? "ring-2 ring-rose-500/20 bg-rose-50/10 placeholder:text-rose-300" : "bg-white"
                    )}
                    placeholder={t('modals.companyNamePlaceholder')}
                    value={formData.companyName || ''}
                    onChange={e => {
                      const name = e.target.value;
                      const dateStr = new Date().toLocaleDateString('fr-FR');
                      let newTitle = formData.title;
                      if (!newTitle) {
                        const typeLabel = t(`type_${formData.type}`) || formData.type || 'Facture';
                        newTitle = `${typeLabel} - ${name} - ${dateStr}`;
                      }
                      setFormData({
                        ...formData, 
                        companyName: name,
                        companyCountry: formData.companyCountry || 'Maroc',
                        title: newTitle
                      });
                    }}
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between px-1">
                    <label className="text-[9px] uppercase font-black text-olive/40 tracking-[0.1em]">{t('modals.country') || "Pays"} <span className="text-gold">*</span></label>
                  </div>
                  <div className="relative">
                    <select 
                      disabled={formData.companyType === 'national'}
                      className={cn(
                        "w-full bg-white rounded-2xl border-none p-4 text-sm font-bold shadow-sm focus:ring-2 focus:ring-gold appearance-none pr-10",
                        formData.companyType === 'national' && "opacity-50 cursor-not-allowed bg-olive/[0.02]"
                      )}
                      value={formData.companyType === 'national' ? 'Maroc' : (formData.companyCountry || 'Maroc')}
                      onChange={e => setFormData({...formData, companyCountry: e.target.value})}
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

                <div className="space-y-2">
                  <div className="flex justify-between px-1">
                    <label className="text-[9px] uppercase font-black text-olive/40 tracking-[0.1em]">
                      {formData.companyCountry === 'Maroc' ? 'ICE' : formData.companyCountry === 'France' ? 'SIRET / SIREN' : 'ID Fiscal'}
                    </label>
                    <HelpIcon text={t('modals.taxIdHelp') || "Identifiant légal unique."} />
                  </div>
                  <input 
                    className="w-full bg-white rounded-2xl border-none p-4 text-sm font-bold shadow-sm focus:ring-2 focus:ring-gold"
                    placeholder={t('taxIdPlaceholder')}
                    value={formData.taxId || ''}
                    onChange={e => setFormData({...formData, taxId: e.target.value})}
                  />
                </div>

                <div className="md:col-span-2 space-y-4">
                  <div className="flex justify-between px-1">
                    <label className="text-[9px] uppercase font-black text-olive/40 tracking-[0.1em]">{t('modals.legalAddress') || "Siège Social"} <span className="text-gold">*</span></label>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-3">
                      <input 
                        className="w-full bg-white rounded-xl border-none p-4 text-sm font-bold shadow-sm"
                        placeholder={t('modals.streetNumber')}
                        value={formData.companyStreetNumber || ''}
                        onChange={e => setFormData({...formData, companyStreetNumber: e.target.value})}
                      />
                    </div>
                    <div className="md:col-span-9">
                      <input 
                        className="w-full bg-white rounded-xl border-none p-4 text-sm font-bold shadow-sm"
                        placeholder={t('modals.streetName')}
                        value={formData.companyStreetName || ''}
                        onChange={e => setFormData({...formData, companyStreetName: e.target.value})}
                      />
                    </div>
                    <div className="md:col-span-4">
                      <input 
                        className="w-full bg-white rounded-xl border-none p-4 text-sm font-bold shadow-sm"
                        placeholder={t('modals.postalCode')}
                        value={formData.companyPostalCode || ''}
                        onChange={e => handlePostalCodeChange(e.target.value, true)}
                      />
                    </div>
                    <div className="md:col-span-8 relative">
                      <input 
                        className={cn(
                          "w-full bg-white rounded-xl border-none p-4 text-sm font-bold shadow-sm transition-all",
                          MOROCCO_CITIES[formData.companyPostalCode || ''] ? "ring-2 ring-gold/20" : ""
                        )}
                        placeholder={t('modals.city')}
                        value={formData.companyCity || ''}
                        onChange={e => setFormData({...formData, companyCity: e.target.value})}
                      />
                      {formData.companyPostalCode && MOROCCO_CITIES[formData.companyPostalCode] && formData.companyCity !== MOROCCO_CITIES[formData.companyPostalCode] && (
                        <div className="absolute top-full left-0 right-0 mt-1 z-10 bg-white border border-gold/20 rounded-xl shadow-xl p-1 animate-in slide-in-from-top-2">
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
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="px-1">
                    <label className="text-[9px] uppercase font-black text-olive/40 tracking-[0.1em]">{t('modals.email')}</label>
                  </div>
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
                      <div className="px-1">
                        <label className="text-[9px] uppercase font-black text-olive/40 tracking-[0.1em]">{t('modals.bankBranch')}</label>
                      </div>
                      <input 
                        className="w-full bg-white rounded-2xl border-none p-4 text-sm font-bold shadow-sm focus:ring-2 focus:ring-gold"
                        placeholder={t('modals.bankBranchPlaceholder')}
                        value={formData.companyBank || ''}
                        onChange={e => setFormData({...formData, companyBank: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="px-1">
                        <label className="text-[9px] uppercase font-black text-olive/40 tracking-[0.1em]">{t('modals.ibanLabel')}</label>
                      </div>
                      <input 
                        className="w-full bg-white rounded-2xl border-none p-4 text-sm font-mono font-bold shadow-sm focus:ring-2 focus:ring-gold"
                        placeholder={t('modals.ibanPlaceholder')}
                        value={formData.companyIban || ''}
                        onChange={e => setFormData({...formData, companyIban: e.target.value})}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}


          <div className="space-y-2">
            <div className="flex items-center gap-2 mb-1">
              <History className="w-3.5 h-3.5 text-gold" />
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.operationCategory')} <span className="text-gold">*</span></label>
              <HelpIcon text={t('categoryHelp')} />
            </div>
            <div className="relative">
              <select
                className="w-full bg-[#FAFAF8] rounded-2xl border-none focus:ring-2 focus:ring-gold py-3 px-5 font-bold text-olive appearance-none"
                value={formData.category || ''}
                onChange={e => {
                  const newCat = e.target.value;
                  const dateStr = new Date().toLocaleDateString('fr-FR');
                  const categoryLabel = {
                    'pension': 'Pension',
                    'lesson': 'Cours',
                    'stage': 'Stage',
                    'care': 'Soins',
                    'shop': 'Vente Boutique',
                    'other': 'Service Divers',
                    'feed': 'Achat Foin',
                    'equipment': 'Achat Matériel',
                    'vet': 'Frais Vétérinaire',
                    'pharmacy': 'Achats Pharmacie',
                    'structure': 'Entretien Structure'
                  }[newCat] || newCat;

                  const typeValue = formData.type || '';
                  const typeLabel = (typeValue ? t(`modals.type${typeValue.charAt(0).toUpperCase() + typeValue.slice(1)}`) : '') || (isExpense ? 'Dépense' : 'Opération');
                  const orderNum = formData.orderNumber ? `#${formData.orderNumber.toString().padStart(3, '0')}` : '';
                  const newTitle = `${typeLabel} ${orderNum} - ${categoryLabel} - ${dateStr}`;
                  
                  setFormData({...formData, category: newCat, title: newTitle});
                }}
              >
                <option value="">{t('modals.categoryPlaceholder')}</option>
                {isExpense ? (
                  <>
                    <option value="feed">{t('modals.catFeed')}</option>
                    <option value="equipment">{t('modals.catEquipment')}</option>
                    <option value="vet">{t('modals.catVet')}</option>
                    <option value="pharmacy">{t('modals.catPharmacy')}</option>
                    <option value="structure">{t('modals.catStructure')}</option>
                    <option value="other">{t('modals.catOther')}</option>
                  </>
                ) : (
                  <>
                    <option value="pension">{t('modals.catPension')}</option>
                    <option value="lesson">{t('modals.catLesson')}</option>
                    <option value="stage">{t('modals.catStage')}</option>
                    <option value="care">{t('modals.catCare')}</option>
                    <option value="shop">{t('modals.catShop')}</option>
                    <option value="other">{t('modals.catOther')}</option>
                  </>
                )}
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none" />
            </div>
          </div>
        </div>

        {(needsHorse || needsPeriod) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t border-olive/5">
            {needsHorse && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 mb-1">
                  <Trophy className="w-3.5 h-3.5 text-gold" />
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.horseConcerned')}</label>
                  <HelpIcon text={t('modals.horseConcernedHelp')} />
                </div>
                <div className="relative">
                  <select
                    className="w-full bg-[#FAFAF8] rounded-2xl border-none focus:ring-2 focus:ring-gold py-3 px-5 font-bold text-olive appearance-none"
                    value={formData.horseId || ''}
                    onChange={e => {
                      const horseId = e.target.value;
                      const horse = horses.find(h => h.id === horseId);
                      setFormData({
                        ...formData, 
                        horseId,
                        horseName: horse?.name || ''
                      });
                    }}
                  >
                    <option value="">{t('modals.selectHorse')}</option>
                    {horses.map(h => (
                      <option key={h.id} value={h.id}>{h.name}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none" />
                </div>
              </div>
            )}
            {needsPeriod && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 mb-1">
                  <Calendar className="w-3.5 h-3.5 text-gold" />
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('modals.periodConcerned')}</label>
                  <HelpIcon text={t('modals.periodConcernedHelp')} />
                </div>
                <div className="flex gap-2">
                  <select 
                    className="flex-1 bg-[#FAFAF8] rounded-2xl border-none py-3 px-4 font-bold text-olive"
                    value={formData.period?.month || new Date().getMonth() + 1}
                    onChange={e => setFormData({
                      ...formData, 
                      period: { ...(formData.period || { year: new Date().getFullYear() }), month: parseInt(e.target.value) }
                    })}
                  >
                    {Array.from({length: 12}).map((_, i) => (
                      <option key={i+1} value={i+1}>{new Date(2024, i).toLocaleString('fr-FR', { month: 'long' })}</option>
                    ))}
                  </select>
                  <select 
                    className="w-24 bg-[#FAFAF8] rounded-2xl border-none py-3 px-4 font-bold text-olive"
                    value={formData.period?.year || new Date().getFullYear()}
                    onChange={e => setFormData({
                      ...formData, 
                      period: { ...(formData.period || { month: new Date().getMonth() + 1 }), year: parseInt(e.target.value) }
                    })}
                  >
                    {[2024, 2025, 2026, 2027].map(y => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* BLOC 3 : LIGNES (DÉTAILS) OU MONTANT PAIEMENT */}
      {isPayment ? (
        <div className="bg-white rounded-[32px] p-8 border border-gold/20 shadow-sm space-y-6">
          <div className="flex items-center gap-2 mb-1">
            <BadgeCent className="w-4 h-4 text-gold" />
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 font-black">{t('modals.amountPaid')}</label>
            <HelpIcon text={t('modals.amountHelp')} />
          </div>
          <div className="relative group max-w-sm">
            <input 
              type="number"
              className="w-full bg-[#FAFAF8] rounded-2xl border-none focus:ring-2 focus:ring-gold py-6 px-8 font-black text- olive text-3xl text-right pr-20"
              value={formData.totalTTC || 0}
              onChange={e => setFormData({...formData, totalTTC: parseFloat(e.target.value) || 0, amountPaid: parseFloat(e.target.value) || 0})}
              placeholder="0.00"
              required
            />
            <span className="absolute right-8 top-1/2 -translate-y-1/2 font-serif italic text-xl text-olive/20">MAD</span>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-2">
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-olive/30 italic">{t('modals.linesTitle')}</h4>
              <Tooltip content={t('modals.linesTitleHelp') || "Les lignes de détail constituent le cœur du document."}>
                <Info className="w-3 h-3 text-olive/20 cursor-help" />
              </Tooltip>
            </div>
            <Tooltip content={t('modals.addLineHelp') || "Ajoutez une ligne par prestation."}>
              <button
                type="button"
                onClick={addLine}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gold/10 text-gold hover:bg-gold/20 transition-all text-[9px] font-black uppercase tracking-widest"
              >
                <Plus className="w-3 h-3" />
                {t('modals.addline')}
              </button>
            </Tooltip>
          </div>

          <div className="space-y-3">
            {(!formData.lines || formData.lines.length === 0) ? (
              <div className="bg-[#FAFAF8] rounded-[32px] border-2 border-dashed border-olive/10 p-12 text-center space-y-4">
                <div className="w-16 h-16 bg-white rounded-[24px] shadow-sm flex items-center justify-center mx-auto">
                  <BadgeCent className="w-8 h-8 text-olive/20" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-black uppercase tracking-widest text-olive/40 italic">{t('noTransactions')}</p>
                  <p className="text-[10px] font-bold text-olive/20">{t('modals.categoryPlaceholder')}</p>
                </div>
                <button
                  type="button"
                  onClick={addLine}
                  className="px-8 py-4 rounded-2xl bg-white border border-gold text-gold text-[10px] font-black uppercase tracking-widest hover:bg-gold hover:text-white transition-all shadow-sm"
                >
                  {t('modals.addline')}
                </button>
              </div>
            ) : (
              formData.lines.map((line) => (
                <div 
                  key={line.id}
                  className="bg-white rounded-[24px] border border-olive/5 p-5 shadow-sm hover:border-gold/20 transition-all group"
                >
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                    <div className="md:col-span-4 lg:col-span-4 space-y-1">
                      <div className="flex items-center gap-2 mb-1">
                        <label className="text-[8px] uppercase font-black tracking-widest text-olive/30 italic">{t('modals.designation')} <span className="text-gold">*</span></label>
                      </div>
                      <input 
                        required
                        placeholder={t('modals.designation')}
                        className="w-full bg-transparent border-0 p-0 font-bold text-sm text-olive placeholder:text-olive/20 focus:ring-0"
                        value={line.designation}
                        onChange={e => updateLine(line.id, { designation: e.target.value })}
                      />
                    </div>
                    <div className="md:col-span-1 lg:col-span-1.5">
                      <div className="flex items-center gap-2 mb-1">
                        <label className="text-[8px] uppercase font-black tracking-widest text-olive/30 text-center w-full italic">{t('modals.quantity')} <span className="text-gold">*</span></label>
                      </div>
                      <div className="flex items-center bg-[#FAFAF8] rounded-xl px-2 py-2 ring-1 ring-olive/[0.03]">
                        <input 
                          type="number"
                          className="w-full bg-transparent border-0 p-0 font-black text-olive text-center text-sm focus:ring-0"
                          value={line.quantity || ''}
                          onChange={e => updateLine(line.id, { quantity: parseFloat(e.target.value) || 0 })}
                          placeholder="1"
                        />
                      </div>
                    </div>
                    <div className="md:col-span-4 lg:col-span-4">
                      <div className="flex items-center gap-2 mb-1">
                        <label className="text-[8px] uppercase font-black tracking-[0.1em] text-gold font-black">
                          {formData.isCompany ? t('unitPriceHT') : t('unitPriceTTC')} <span className="text-gold">*</span>
                        </label>
                        <HelpIcon text={t('modals.amountHelp')} />
                      </div>
                      <div className="flex items-center bg-gold/5 rounded-2xl px-5 py-4 focus-within:ring-2 focus-within:ring-gold/30 ring-1 ring-gold/20 transition-all shadow-sm relative">
                        <input 
                          type="number"
                          step="0.01"
                          className={cn(
                            "w-full bg-transparent border-0 p-0 font-black text-olive text-right focus:ring-0 transition-all duration-300",
                            getFontSize(line.unitPrice)
                          )}
                          value={line.unitPrice || ''}
                          onChange={e => updateLine(line.id, { unitPrice: parseFloat(e.target.value) || 0 })}
                          placeholder="0.00"
                        />
                        <span className="text-[10px] font-black text-gold/40 ml-3 tracking-tighter uppercase shrink-0">MAD</span>
                      </div>
                    </div>
                    <div className="md:col-span-2 lg:col-span-1.5 px-2">
                       <div className="flex items-center gap-2 mb-1">
                        <label className="text-[8px] uppercase font-black tracking-widest text-olive/30 italic">{t('total')}</label>
                      </div>
                      <div className="font-black text-olive text-right">
                        {(line.total || 0).toLocaleString()}
                      </div>
                    </div>
                    <div className="md:col-span-1 flex justify-center">
                      <button 
                        type="button"
                        onClick={() => removeLine(line.id)}
                        className="p-3 text-rose-500/20 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* BLOC : DATES & PAIEMENT */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-[32px] p-8 border border-olive/5 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-olive/40 flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5" /> {t('administration') || 'Administration'}
            </h4>
          </div>
          <div className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 mb-1">
                <label className="text-[9px] uppercase font-black tracking-widest text-olive/40 italic">{t('date')}</label>
                <HelpIcon text={t('periodHelp')} />
              </div>
              <div className="relative group">
                <input 
                  type="date"
                  className="w-full bg-[#FAFAF8] rounded-xl border-none h-14 px-3 font-bold text-olive text-[11px] tracking-tighter focus:ring-2 focus:ring-gold/20 transition-all pr-10"
                  value={formData.issueDate || new Date().toISOString().split('T')[0]}
                  onChange={e => setFormData({...formData, issueDate: e.target.value})}
                />
                <Calendar className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none group-focus-within:text-gold/50 transition-colors" />
              </div>
            </div>
            {!isPayment && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 mb-1">
                  <label className="text-[9px] uppercase font-black tracking-widest text-olive/40 italic">{t('due_date') || 'Échéance'}</label>
                  <HelpIcon text={t('modals.statusHelp')} />
                </div>
                <div className="relative group">
                  <input 
                    type="date"
                    className="w-full bg-[#FAFAF8] rounded-xl border-none h-14 px-3 font-bold text-olive text-[11px] tracking-tighter focus:ring-2 focus:ring-gold/20 transition-all pr-10"
                    value={formData.dueDate || ''}
                    onChange={e => setFormData({...formData, dueDate: e.target.value})}
                  />
                  <Calendar className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none group-focus-within:text-gold/50 transition-colors" />
                </div>
              </div>
            )}
          </div>
        </div>

        <div className={cn(
          "bg-white rounded-[32px] p-8 border border-olive/5 shadow-sm space-y-6 transition-all",
          (isPayment || formData.immediatePayment) ? "opacity-100" : "opacity-40"
        )}>
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-olive/40 flex items-center gap-2">
              <BadgeCent className="w-3.5 h-3.5" /> {t('modals.paymentStatus')}
            </h4>
            {!isPayment && (
              <label className="flex items-center gap-2 cursor-pointer group">
                <input 
                  type="checkbox"
                  className="w-4 h-4 rounded-lg border-olive/10 text-gold focus:ring-gold/30"
                  checked={!!formData.immediatePayment}
                  onChange={e => setFormData({...formData, immediatePayment: e.target.checked})}
                />
                <span className="text-[8px] font-black uppercase tracking-widest text-olive/30 group-hover:text-olive/60 transition-colors">{t('modals.immediatePayment')}</span>
              </label>
            )}
          </div>
          
          <div className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 mb-1">
                <label className="text-[9px] uppercase font-black tracking-widest text-olive/40 italic">{t('modals.paymentMethod')}</label>
                <HelpIcon text={t('modals.paymentMethodHelp')} />
              </div>
              <div className="relative">
                <select 
                  className="w-full bg-[#FAFAF8] rounded-xl border-none h-14 px-4 font-bold text-olive text-sm appearance-none"
                  value={formData.payment?.mode || 'cash'}
                  onChange={e => setFormData({
                    ...formData, 
                    payment: { ...(formData.payment || { date: new Date().toISOString().split('T')[0], amount: formData.totalTTC || 0 }), mode: e.target.value as PaymentMode }
                  })}
                  disabled={!isPayment && !formData.immediatePayment}
                >
                  <option value="cash">{t('modals.cash') || "Espèces"}</option>
                  <option value="transfer">{t('modals.transfer') || "Virement"}</option>
                  <option value="cheque">{t('modals.cheque') || "Chèque"}</option>
                  <option value="card">{t('modals.card') || "Carte Bancaire"}</option>
                </select>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 mb-1">
                <label className="text-[9px] uppercase font-black tracking-widest text-olive/40 italic">{t('modals.reference') || 'Référence'}</label>
                <HelpIcon text={t('modals.internalNotesPlaceholder')} />
              </div>
              <input 
                className="w-full bg-[#FAFAF8] rounded-xl border-none h-14 px-4 font-bold text-olive text-sm"
                placeholder={t('modals.internalNotesPlaceholder')}
                value={formData.payment?.reference || ''}
                onChange={e => setFormData({
                  ...formData, 
                  payment: { ...(formData.payment || { date: new Date().toISOString().split('T')[0], amount: formData.totalTTC || 0, mode: 'cash' }), reference: e.target.value }
                })}
                disabled={!isPayment && !formData.immediatePayment}
              />
            </div>
          </div>
        </div>
      </div>

      {/* BLOC : NOTES & ANNEXES */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white rounded-[32px] p-8 border border-olive/5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 mb-1">
            <FileText className="w-3.5 h-3.5 text-gold" />
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 font-black underline decoration-gold/30">{t('modals.internalNotes')}</label>
            <HelpIcon text={t('modals.internalNotesHelp') || "Commentaires internes pour l’équipe."} />
          </div>
          <textarea 
            placeholder={t('modals.internalNotesPlaceholder')}
            className="w-full bg-[#FAFAF8] rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 px-6 font-medium text-olive min-h-[120px] text-sm leading-relaxed"
            value={formData.notes || ''}
            onChange={e => setFormData({...formData, notes: e.target.value})}
          />
        </div>

        <div className="bg-white rounded-[32px] p-8 border border-olive/5 shadow-sm space-y-4">
          <AssetUpload 
            label={t('modals.attachJustificatif') || "Joindre un justificatif"}
            value={formData.attachmentUrl}
            onUpload={handleFileUploaded}
            helperText={t('modals.justificatifHelp') || 'Facture fournisseur, reçu ou ticket de caisse.'}
          />
        </div>
      </div>
    </div>
  );
};
