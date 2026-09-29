import React from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Package, 
  Settings, 
  TrendingUp, 
  TrendingDown, 
  HelpCircle, 
  ChevronDown, 
  AlertTriangle,
  Clock,
  FileText,
  ShieldCheck
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { HelpIcon, FormSection } from './shared';

import { useHorsesList } from '../../hooks/queries';

interface StockFormProps {
  formData: any;
  setFormData: (data: any) => void;
}

export const StockForm: React.FC<StockFormProps> = ({
  formData,
  setFormData
}) => {
  const { t } = useTranslation();
  const availableHorses = useHorsesList();

  return (
    <div className="space-y-12">
      {/* Section: Identité & Classification */}
      <FormSection 
        title={t('stocks.stockFields.identification')} 
        icon={Package} 
        help={t('stocks.stockFields.itemNameHelp')}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('stocks.stockFields.itemName')}</label>
              <HelpIcon text={t('stocks.stockFields.itemNameHelp')} />
            </div>
            <input 
              required 
              className="w-full px-6 h-14 rounded-2xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:ring-2 focus:ring-gold/20 transition-all shadow-sm"
              value={formData.name || ''} 
              onChange={e => setFormData({...formData, name: e.target.value})}
              placeholder={t('stocks.stockFields.itemNamePlaceholder') || "Ex : Foin de Crau, Granulés 25kg, Selle cuir..."}
            />
          </div>

          <div className="lg:col-span-3 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('stocks.stockFields.family') || "Catégorie"}</label>
              <HelpIcon text={t('stocks.stockFields.familyHelp') || "Famille d'articles"} />
            </div>
            <div className="relative group">
              <select
                required
                className="w-full px-6 h-14 rounded-2xl bg-[#FAFAF8] border-none text-sm font-bold text-olive appearance-none pr-10 focus:ring-2 focus:ring-gold/20 transition-all shadow-sm"
                value={formData.family || ''}
                onChange={e => setFormData({...formData, family: e.target.value})}
              >
                <option value="">{t('stocks.selectCategory') || "Sélectionner une catégorie..."}</option>
                <option value="alimentation">{t('stocks.stockCat.alimentation') || t('stocks.alimentation') || "Alimentation"}</option>
                <option value="sellerie">{t('stocks.stockCat.sellerie') || t('stocks.sellerie') || "Sellerie & Équipement"}</option>
                <option value="soins">{t('stocks.stockCat.soins') || t('stocks.soins') || "Soins & Pharmacie"}</option>
                <option value="pansage">{t('stocks.stockCat.pansage') || t('stocks.pansage') || "Pansage & Écurie"}</option>
                <option value="horsewear">{t('stocks.stockCat.horsewear') || t('stocks.horsewear') || "Textile & Couvertures"}</option>
                <option value="entretien">{t('stocks.stockCat.entretien') || t('stocks.entretien') || "Entretien & Matériel"}</option>
                <option value="clotures">{t('stocks.stockCat.clotures') || t('stocks.clotures') || "Clôtures & Carrière"}</option>
                <option value="revente">{t('stocks.stockCat.revente') || t('stocks.revente') || "Boutique & Revente"}</option>
                <option value="sante">{t('stocks.stockCat.sante') || t('stocks.sante') || "Santé & Vétérinaire"}</option>
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-olive/20 group-hover:text-gold transition-colors">
                <ChevronDown className="w-4 h-4" />
              </div>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('stocks.stockFields.type')}</label>
              <HelpIcon text={t('stocks.stockFields.typeHelp')} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setFormData({...formData, type: 'consumable'})}
                className={cn(
                  "h-14 rounded-2xl border-2 text-[9px] font-black uppercase transition-all flex flex-col items-center justify-center leading-tight shadow-sm",
                  formData.type === 'consumable' ? "bg-gold border-gold text-white" : "bg-white border-olive/5 text-olive/30 hover:border-gold/30"
                )}
              >
                <span>{t('stocks.stockFields.consumable') || "Consommable"}</span>
                <span className="opacity-60 text-[7px] font-bold">{t('stocks.stockFields.fastRotation') || "Rotation rapide"}</span>
              </button>
              <button
                type="button"
                onClick={() => setFormData({...formData, type: 'durable'})}
                className={cn(
                  "h-14 rounded-2xl border-2 text-[9px] font-black uppercase transition-all flex flex-col items-center justify-center leading-tight shadow-sm",
                  formData.type === 'durable' ? "bg-gold border-gold text-white" : "bg-white border-olive/5 text-olive/30 hover:border-gold/30"
                )}
              >
                <span>{t('stocks.stockFields.durable') || "Durable"}</span>
                <span className="opacity-60 text-[7px] font-bold">{t('stocks.stockFields.asset') || "Immobilisation / Matériel"}</span>
              </button>
            </div>
          </div>
        </div>
      </FormSection>

      {/* Section: Logistique & Fournisseurs */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 flex flex-col gap-6">
          <FormSection title={t('stocks.stockFields.usage')} icon={Settings}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('stocks.stockFields.assignment')}</label>
                  <HelpIcon text={t('stocks.stockFields.assignmentHelp')} />
                </div>
                <div className="relative group">
                  <select
                    className="w-full px-6 h-14 rounded-2xl bg-[#FAFAF8] border-none text-sm font-bold text-olive appearance-none pr-10 focus:ring-2 focus:ring-gold/20 transition-all shadow-sm"
                    value={formData.assignmentType || 'general'}
                    onChange={e => setFormData({...formData, assignmentType: e.target.value})}
                  >
                    <option value="general">{t('stocks.stockFields.assignment_none') || "Non affecté (Stock général)"}</option>
                    <option value="horse">{t('stocks.stockFields.assignment_horse') || "Affecté à un équidé"}</option>
                    <option value="zone">{t('stocks.stockFields.assignment_zone') || "Affecté à une zone / écurie"}</option>
                    <option value="rider">{t('stocks.stockFields.assignment_rider') || "Affecté à un cavalier"}</option>
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-olive/20 group-hover:text-gold transition-colors">
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </div>
              </div>

              {formData.assignmentType === 'horse' && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('stocks.stockFields.assignment_horse', { defaultValue: "Cheval affecté" })}</label>
                    <HelpIcon text={t('stocks.stockFields.assignmentHelp', { defaultValue: "Nom du cheval affecté" })} />
                  </div>
                  <input 
                    list="stocks-horses-datalist"
                    className="w-full px-6 h-14 rounded-2xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:ring-2 focus:ring-gold/20 transition-all shadow-sm"
                    value={formData.horseName || ''}
                    onChange={e => setFormData({...formData, horseName: e.target.value})}
                    placeholder={t('stocks.stockFields.horseAssignmentPlaceholder', { defaultValue: "Nom du cheval..." })}
                  />
                  <datalist id="stocks-horses-datalist">
                    {availableHorses.map((h: any) => (
                      <option key={h.id} value={h.name} />
                    ))}
                  </datalist>
                </div>
              )}

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('stocks.stockFields.location', { defaultValue: "Emplacement" })}</label>
                  <HelpIcon text={t('stocks.stockFields.locationHelp', { defaultValue: "Lieu de stockage dans le centre" })} />
                </div>
                <input 
                  className="w-full px-6 h-14 rounded-2xl bg-[#FAFAF8] border-none text-sm font-bold text-olive font-mono focus:ring-2 focus:ring-gold/20 transition-all shadow-sm"
                  value={formData.location || ''} 
                  onChange={e => setFormData({...formData, location: e.target.value})}
                  placeholder={t('stocks.stockFields.locationPlaceholder', { defaultValue: "Ex : Hangar A, Sellerie 1, Armoire soins..." })}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('stocks.stockFields.supplier', { defaultValue: "Fournisseur" })}</label>
                  <HelpIcon text={t('stocks.stockFields.supplierHelp', { defaultValue: "Fournisseur ou marque" })} />
                </div>
                <input 
                  className="w-full px-6 h-14 rounded-2xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:ring-2 focus:ring-gold/20 transition-all shadow-sm"
                  value={formData.supplier || ''} 
                  onChange={e => setFormData({...formData, supplier: e.target.value})}
                  placeholder={t('stocks.stockFields.supplierPlaceholder', { defaultValue: "Ex : CavalStore, Pharmacie Centrale..." })}
                />
              </div>
            </div>
          </FormSection>
        </div>

        {/* Colonne Latérale: Quantité & Alerte */}
        <div className="lg:col-span-4">
          <div className="bg-white rounded-[40px] border-2 border-olive/5 p-8 space-y-8 h-full bg-[linear-gradient(135deg,rgba(255,255,255,1)_0%,rgba(163,163,138,0.02)_100%)] shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
              <Package className="w-24 h-24 rotate-12" />
            </div>
            
            <div className="space-y-2 relative">
              <div className="flex items-center justify-between">
                <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('stocks.stockFields.quantity')}</label>
                <HelpIcon text={t('stocks.stockFields.quantityHelp')} />
              </div>
              <div className="flex items-center gap-3">
                <input 
                  required 
                  type="number"
                  className="w-full h-16 rounded-3xl bg-white border-2 border-gold/10 text-3xl font-black text-olive focus:outline-none focus:ring-4 focus:ring-gold/10 transition-all text-center shadow-inner"
                  value={formData.quantity || ''} 
                  onChange={(e) => setFormData({...formData, quantity: e.target.value})}
                />
                <select 
                   className="w-24 bg-olive/5 rounded-2xl border-none font-black text-olive text-[10px] h-16 px-2 text-center focus:ring-2 focus:ring-gold/20 transition-all"
                   value={formData.unit || 'u'}
                   onChange={e => setFormData({...formData, unit: e.target.value})}
                >
                   <option value="u">{t('stocks.units').toUpperCase()}</option>
                   <option value="kg">KG</option>
                   <option value="l">LITRE</option>
                   <option value="sac">{t('stocks.sacs').toUpperCase()}</option>
                   <option value="balle">{t('stocks.balles').toUpperCase()}</option>
                </select>
              </div>
            </div>

            <div className="space-y-2 relative">
              <div className="flex items-center justify-between">
                <label className="text-[10px] uppercase font-black tracking-widest text-rose-500 italic">{t('stocks.stockFields.threshold')}</label>
                <HelpIcon text={t('stocks.stockFields.thresholdHelp')} />
              </div>
              <input 
                required 
                type="number"
                className="w-full h-14 rounded-2xl bg-rose-50 border border-rose-100 text-xl font-bold text-rose-600 focus:outline-none text-center shadow-sm"
                value={formData.threshold || ''} 
                onChange={(e) => setFormData({...formData, threshold: e.target.value})}
              />
              <p className="text-[9px] text-rose-400 font-bold uppercase tracking-widest text-center">{t('stocks.stockFields.thresholdAide')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Section Traçabilité & Observations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <FormSection title={formData.type === 'durable' ? t('stocks.stockFields.condition') : t('stocks.stockFields.expiryDate')} icon={formData.type === 'durable' ? ShieldCheck : Clock}>
          {formData.type === 'durable' ? (
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[9px] uppercase font-black text-olive/40 italic">{t('stocks.stockFields.inventoryNumber')}</label>
                  <HelpIcon text={t('stocks.stockFields.inventoryNumberHelp')} />
                </div>
                <input 
                   className="w-full px-4 h-11 rounded-xl bg-[#FAFAF8] border-none text-sm font-bold text-olive font-mono focus:ring-2 focus:ring-gold/20 transition-all shadow-sm"
                   value={formData.inventoryId || ''} onChange={e => setFormData({...formData, inventoryId: e.target.value})} placeholder={t('stocks.stockFields.inventoryPlaceholder') || "Ex : INV-2024-001"}
                />
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[9px] uppercase font-black text-olive/40 italic">{t('stocks.stockFields.condition') || "État"}</label>
                  <HelpIcon text={t('stocks.stockFields.conditionHelp') || "État de conservation du matériel"} />
                </div>
                <select className="w-full px-4 h-11 rounded-xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:ring-2 focus:ring-gold/20 transition-all shadow-sm" value={formData.condition || 'new'} onChange={e => setFormData({...formData, condition: e.target.value})}>
                  <option value="new">{t('stocks.cond_new') || t('cond_new') || "Neuf"}</option>
                  <option value="good">{t('stocks.cond_good') || t('cond_good') || "Bon état"}</option>
                  <option value="worn">{t('stocks.cond_worn') || t('cond_worn') || "Usagé"}</option>
                  <option value="damaged">{t('stocks.cond_damaged') || t('cond_damaged') || "Détérioré / À réparer"}</option>
                </select>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[9px] uppercase font-black text-olive/40 italic">{t('stocks.stockFields.expiryDate') || "Date de péremption"}</label>
                  <HelpIcon text={t('stocks.stockFields.expiryDateHelp') || "Pour les soins et consommables"} />
                </div>
                <input 
                  type="date" 
                  className="w-full px-3 h-11 rounded-xl bg-[#FAFAF8] border-none text-[11px] font-bold text-olive tracking-tighter focus:ring-2 focus:ring-gold/20 transition-all shadow-sm" 
                  value={formData.expiryDate || ''} 
                  onChange={e => setFormData({...formData, expiryDate: e.target.value})} 
                />
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[9px] uppercase font-black text-olive/40 italic">{t('stocks.stockFields.batchNumber') || "Numéro de lot"}</label>
                  <HelpIcon text={t('stocks.stockFields.batchNumberHelp') || "Traçabilité fabricant"} />
                </div>
                <input 
                  className="w-full px-4 h-11 rounded-xl bg-[#FAFAF8] border-none text-sm font-bold text-olive font-mono focus:ring-2 focus:ring-gold/20 transition-all shadow-sm" 
                  value={formData.batchNo || ''} 
                  onChange={e => setFormData({...formData, batchNo: e.target.value})} 
                  placeholder={t('stocks.stockFields.batchPlaceholder') || "Ex : LOT-2024-A"} 
                />
              </div>
            </div>
          )}
        </FormSection>

        <FormSection title={t('stocks.stockFields.notes') || "Notes & Remarques"} icon={FileText}>
           <div className="space-y-4">
             <div className="flex items-center justify-between px-1">
               <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('stocks.stockFields.notes') || "Notes complémentaires"}</label>
               <HelpIcon text={t('stocks.stockFields.notesHelp') || "Précisions utiles"} />
             </div>
             <textarea 
                rows={3}
                className="w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm"
                value={formData.notes || ''}
                onChange={e => setFormData({...formData, notes: e.target.value})}
                placeholder={t('stocks.stockFields.notesPlaceholder', { defaultValue: "Ajoutez une consigne, remarque ou précaution d'usage..." })}
              />
           </div>
        </FormSection>
      </div>
    </div>
  );
};
