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

interface StockFormProps {
  formData: any;
  setFormData: (data: any) => void;
}

export const StockForm: React.FC<StockFormProps> = ({
  formData,
  setFormData
}) => {
  const { t } = useTranslation();

  return (
    <div className="space-y-12">
      {/* Section: Identité & Classification */}
      <FormSection 
        title="Définition de l'article" 
        icon={Package} 
        help="Identification précise de la ressource stockée pour un suivi rigoureux de l'inventaire."
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">Intitulé / Désignation</label>
              <HelpIcon text="Saisissez le nom complet du produit. Soyez précis pour faciliter la recherche ultérieure (ex: Foin de Crau 2ème coupe)." />
            </div>
            <input 
              required 
              className="w-full px-6 h-14 rounded-2xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:ring-2 focus:ring-gold/20 transition-all shadow-sm"
              value={formData.name || ''} 
              onChange={e => setFormData({...formData, name: e.target.value})}
              placeholder="Ex: Foin de Crau, Selle Obstacle 17'..."
            />
          </div>

          <div className="lg:col-span-3 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">Famille Métier</label>
              <HelpIcon text="La catégorie permet d'organiser votre inventaire et de filtrer les rapports de consommation par pôle d'activité." />
            </div>
            <div className="relative group">
              <select
                required
                className="w-full px-6 h-14 rounded-2xl bg-[#FAFAF8] border-none text-sm font-bold text-olive appearance-none pr-10 focus:ring-2 focus:ring-gold/20 transition-all shadow-sm"
                value={formData.family || ''}
                onChange={e => setFormData({...formData, family: e.target.value})}
              >
                <option value="">Choisir une famille...</option>
                <option value="alimentation">Alimentation & Fourrage</option>
                <option value="sellerie">Sellerie & Équipement</option>
                <option value="pharmacie">Pharmacie & Soins</option>
                <option value="marechalerie">Maréchalerie</option>
                <option value="grooming">Pansage & Entretien</option>
                <option value="horsewear">Textile Cheval (Couvertures)</option>
                <option value="maintenance">Maintenance Écurie</option>
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-olive/20 group-hover:text-gold transition-colors">
                <ChevronDown className="w-4 h-4" />
              </div>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">Nature de la ressource</label>
              <HelpIcon text="Un article 'Durable' est un équipement inventoriable. Un 'Consommable' est un produit détruit lors de son utilisation (ex: granulés)." />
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
                <span>Consommable</span>
                <span className="opacity-60 text-[7px] font-bold">Rotation rapide</span>
              </button>
              <button
                type="button"
                onClick={() => setFormData({...formData, type: 'durable'})}
                className={cn(
                  "h-14 rounded-2xl border-2 text-[9px] font-black uppercase transition-all flex flex-col items-center justify-center leading-tight shadow-sm",
                  formData.type === 'durable' ? "bg-gold border-gold text-white" : "bg-white border-olive/5 text-olive/30 hover:border-gold/30"
                )}
              >
                <span>Durable</span>
                <span className="opacity-60 text-[7px] font-bold">Immobilisation</span>
              </button>
            </div>
          </div>
        </div>
      </FormSection>

      {/* Section: Logistique & Fournisseurs */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 flex flex-col gap-6">
          <FormSection title="Logistique & Localisation" icon={Settings}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">Affectation Principale</label>
                  <HelpIcon text="Définit qui utilise prioritairement cet article ou à qui il est facturé par défaut." />
                </div>
                <div className="relative group">
                  <select
                    className="w-full px-6 h-14 rounded-2xl bg-[#FAFAF8] border-none text-sm font-bold text-olive appearance-none pr-10 focus:ring-2 focus:ring-gold/20 transition-all shadow-sm"
                    value={formData.assignmentType || 'general'}
                    onChange={e => setFormData({...formData, assignmentType: e.target.value})}
                  >
                    <option value="general">Stock Général (Commun)</option>
                    <option value="horse">Affecté à un Cheval</option>
                    <option value="instructor">Affecté à un Enseignant</option>
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-olive/20 group-hover:text-gold transition-colors">
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </div>
              </div>

              {formData.assignmentType === 'horse' && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">Nom du Cheval</label>
                    <HelpIcon text="Précisez le nom du cheval propriétaire de cet équipement ou pour lequel ces consommables sont réservés." />
                  </div>
                  <input 
                    className="w-full px-6 h-14 rounded-2xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:ring-2 focus:ring-gold/20 transition-all shadow-sm"
                    value={formData.horseName || ''}
                    onChange={e => setFormData({...formData, horseName: e.target.value})}
                    placeholder="Rechercher le cheval..."
                  />
                </div>
              )}

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">Rangement / Zone</label>
                  <HelpIcon text="Indiquez l'emplacement physique exact pour retrouver l'article rapidement (ex: Écurie C, Armoire 4)." />
                </div>
                <input 
                  className="w-full px-6 h-14 rounded-2xl bg-[#FAFAF8] border-none text-sm font-bold text-olive font-mono focus:ring-2 focus:ring-gold/20 transition-all shadow-sm"
                  value={formData.location || ''} 
                  onChange={e => setFormData({...formData, location: e.target.value})}
                  placeholder="EX: ÉCURIE A, BOX 12..."
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">Marque / Fournisseur</label>
                  <HelpIcon text="Détail utile pour les commandes de réassort et le suivi de la garantie." />
                </div>
                <input 
                  className="w-full px-6 h-14 rounded-2xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:ring-2 focus:ring-gold/20 transition-all shadow-sm"
                  value={formData.supplier || ''} 
                  onChange={e => setFormData({...formData, supplier: e.target.value})}
                  placeholder="Nom du fournisseur..."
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
                <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">Quantité Actuelle</label>
                <HelpIcon text="Nombre précis d'unités présentes en stock au moment de l'inventaire." />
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
                   <option value="u">UNITÉ</option>
                   <option value="kg">KG</option>
                   <option value="l">LITRE</option>
                   <option value="sac">SAC</option>
                   <option value="balle">BALLE</option>
                </select>
              </div>
            </div>

            <div className="space-y-2 relative">
              <div className="flex items-center justify-between">
                <label className="text-[10px] uppercase font-black tracking-widest text-rose-500 italic">Seuil de Sécurité</label>
                <HelpIcon text="Dès que le stock descend sous ce niveau, une alerte visuelle apparaîtra sur votre tableau de bord." />
              </div>
              <input 
                required 
                type="number"
                className="w-full h-14 rounded-2xl bg-rose-50 border border-rose-100 text-xl font-bold text-rose-600 focus:outline-none text-center shadow-sm"
                value={formData.threshold || ''} 
                onChange={(e) => setFormData({...formData, threshold: e.target.value})}
              />
              <p className="text-[9px] text-rose-400 font-bold uppercase tracking-widest text-center">Point de commande automatique</p>
            </div>
          </div>
        </div>
      </section>

      {/* Section Traçabilité & Observations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <FormSection title={formData.type === 'durable' ? 'État & Immobilisation' : 'Traçabilité & Sanitaire'} icon={formData.type === 'durable' ? ShieldCheck : Clock}>
          {formData.type === 'durable' ? (
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[9px] uppercase font-black text-olive/40 italic">N° d'Inventaire</label>
                  <HelpIcon text="Code unique affecté à cet équipement pour le marquage physique (ex: INV-2024-001)." />
                </div>
                <input 
                   className="w-full px-4 h-11 rounded-xl bg-[#FAFAF8] border-none text-sm font-bold text-olive font-mono focus:ring-2 focus:ring-gold/20 transition-all shadow-sm"
                   value={formData.inventoryId || ''} onChange={e => setFormData({...formData, inventoryId: e.target.value})} placeholder="INV-..."
                />
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[9px] uppercase font-black text-olive/40 italic">État Général</label>
                  <HelpIcon text="État de conservation du matériel pour estimer les futurs besoins de remplacement." />
                </div>
                <select className="w-full px-4 h-11 rounded-xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:ring-2 focus:ring-gold/20 transition-all shadow-sm" value={formData.condition || 'new'} onChange={e => setFormData({...formData, condition: e.target.value})}>
                  <option value="new">Neuf / Excellent</option>
                  <option value="good">Bon état</option>
                  <option value="worn">Usagé</option>
                  <option value="damaged">Endommagé</option>
                </select>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[9px] uppercase font-black text-olive/40 italic">Date de Péremption</label>
                  <HelpIcon text="Indispensable pour les produits alimentaires et vétérinaires. Permet d'anticiper le gaspillage." />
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
                  <label className="text-[9px] uppercase font-black text-olive/40 italic">N° de Lot</label>
                  <HelpIcon text="Référence fabricant permettant d'identifier une série spécifique en cas de rappel produit ou de problème de qualité." />
                </div>
                <input 
                  className="w-full px-4 h-11 rounded-xl bg-[#FAFAF8] border-none text-sm font-bold text-olive font-mono focus:ring-2 focus:ring-gold/20 transition-all shadow-sm" 
                  value={formData.batchNo || ''} 
                  onChange={e => setFormData({...formData, batchNo: e.target.value})} 
                  placeholder="LOT-..." 
                />
              </div>
            </div>
          )}
        </FormSection>

        <FormSection title="Commentaires & Notes" icon={FileText}>
           <div className="space-y-4">
             <div className="flex items-center justify-between px-1">
               <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">Notes Internes</label>
               <HelpIcon text="Précisions utiles sur l'usage, la conservation ou les consignes de sécurité spécifiques à cet article." />
             </div>
             <textarea 
                rows={3}
                className="w-full px-6 py-4 rounded-3xl bg-[#FAFAF8] border-none text-sm font-bold text-olive focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all shadow-sm"
                value={formData.notes || ''}
                onChange={e => setFormData({...formData, notes: e.target.value})}
                placeholder="Ex: Température de stockage < 20°C, Manipuler avec des gants..."
              />
           </div>
        </FormSection>
      </div>
    </div>
  );
};
