import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { Layout, BookOpen, Star, ShieldCheck, DollarSign, Share2, Video, Info, Globe, Smartphone, FileText, Camera, Plus, X, Eye, EyeOff } from 'lucide-react';
import { AssetUpload } from '../ui/AssetUpload';
import { Button } from '../ui/Button';
import { cn } from '../../lib/utils';
import { compressImage } from '../../lib/imageUtils';
import { useNotifications } from '../../context/NotificationContext';

import { HeroSection } from './showcase/HeroSection';
import { HeritageSection } from './showcase/HeritageSection';
import { ServicesSection } from './showcase/ServicesSection';
import { ExperienceSection } from './showcase/ExperienceSection';

interface ShowcaseModuleProps {
  vitrineConfig: any;
  setVitrineConfig: (v: any) => void;
  onUpdateConfig: () => Promise<void>;
  isTranslating?: boolean;
  isSuccess?: boolean;
  showNav?: boolean;
}

const Helper: React.FC<{ text: string }> = ({ text }) => (
  <div className="flex items-start gap-2 bg-gold/5 p-3 rounded-xl border border-gold/10 mt-1">
    <Info className="w-3 h-3 text-gold shrink-0 mt-0.5" />
    <p className="text-[10px] text-olive/60 leading-normal">{text}</p>
  </div>
);

export const ShowcaseModule: React.FC<ShowcaseModuleProps> = ({
  vitrineConfig,
  setVitrineConfig,
  onUpdateConfig,
  isTranslating = false,
  showNav = true
}) => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<'hero' | 'heritage' | 'services' | 'facilities' | 'experience' | 'pricing' | 'social' | 'media' | 'headerFooter'>('hero');
  const tabsRef = React.useRef<HTMLDivElement>(null);

  const { showConfirm } = useNotifications();

  // Handle automatic centering of active tab
  React.useEffect(() => {
    if (tabsRef.current) {
      const activeBtn = tabsRef.current.querySelector(`[data-active="true"]`) as HTMLElement;
      if (activeBtn) {
        const container = tabsRef.current;
        const scrollLeft = activeBtn.offsetLeft - (container.offsetWidth / 2) + (activeBtn.offsetWidth / 2);
        container.scrollTo({
          left: Math.max(0, scrollLeft),
          behavior: 'smooth'
        });
      }
    }
  }, [activeTab]);

  const handlePublish = async () => {
    showConfirm({
      title: 'Publication',
      message: 'Êtes-vous sûr de vouloir publier ces modifications sur le site public ?',
      confirmLabel: 'Publier maintenant',
      onConfirm: async () => {
        try {
          await onUpdateConfig();
        } catch (e) {
          console.error('Publish error:', e);
        }
      }
    });
  };

  const tabs = [
    { id: 'hero', label: t('showcaseSectionHero'), icon: Layout },
    { id: 'heritage', label: t('showcaseSectionHeritage'), icon: BookOpen },
    { id: 'services', label: t('showcaseSectionServices'), icon: ShieldCheck },
    { id: 'facilities', label: t('facilitiesLabel'), icon: Star },
    { id: 'experience', label: t('teamLabel'), icon: Star },
    { id: 'pricing', label: t('showcaseSectionPricing'), icon: DollarSign },
    { id: 'social', label: t('showcaseSectionSocial'), icon: Share2 },
    { id: 'media', label: t('mediaSettings'), icon: Video },
    { id: 'headerFooter', label: t('showHeaderFooter'), icon: FileText },
  ] as const;

  const renderFacilitiesSection = () => (
    <div className="space-y-12">
      <div className="flex items-center justify-between bg-stone-100 p-6 rounded-[32px] border border-stone-200">
        <div className="flex items-center gap-4">
          <div className={cn(
            "w-12 h-12 rounded-2xl flex items-center justify-center transition-colors",
            vitrineConfig.showFacilities !== false ? "bg-emerald-500 text-white" : "bg-stone-300 text-stone-500"
          )}>
            {vitrineConfig.showFacilities !== false ? <Eye className="w-6 h-6" /> : <EyeOff className="w-6 h-6" />}
          </div>
          <div>
            <h4 className="text-sm font-black uppercase tracking-widest text-olive">Services & Domaine</h4>
            <p className="text-[10px] font-bold text-olive/40 italic">Activer ou masquer la présentation des infrastructures</p>
          </div>
        </div>
        <button 
          onClick={() => setVitrineConfig({...vitrineConfig, showFacilities: vitrineConfig.showFacilities === false})}
          className={cn(
            "px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
            vitrineConfig.showFacilities !== false ? "bg-white text-emerald-600 shadow-sm" : "bg-stone-200 text-stone-500"
          )}
        >
          {vitrineConfig.showFacilities !== false ? 'Activée' : 'Désactivée'}
        </button>
      </div>

      <div className="space-y-2 max-w-xl">
        <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">Intitulé de la section</label>
        <input 
          value={vitrineConfig.facilitiesTitle || ''}
          onChange={(e) => setVitrineConfig({...vitrineConfig, facilitiesTitle: e.target.value})}
          className="w-full bg-white rounded-2xl border border-olive/10 py-4 px-6 text-olive text-sm font-bold shadow-sm" 
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 3xl:grid-cols-6 gap-8">
        {[1, 2, 3].map(idx => (
          <div key={idx} className="p-8 bg-white border border-olive/10 rounded-[40px] space-y-6 shadow-sm">
             <div className="space-y-2">
                <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">Titre de l'équipement {idx}</label>
                <input 
                  value={vitrineConfig[`facility${idx}Title`] || ''}
                  onChange={(e) => setVitrineConfig({...vitrineConfig, [`facility${idx}Title`]: e.target.value})}
                  className="w-full bg-sand/10 rounded-2xl border-transparent py-3 px-5 text-olive text-sm font-bold focus:bg-white focus:border-gold/30 outline-none transition-all" 
                />
             </div>
             <AssetUpload 
               label="Photo ou Vidéo descriptive"
               type="any"
               value={vitrineConfig[`facility${idx}Image`]}
               onUpload={(url) => setVitrineConfig({...vitrineConfig, [`facility${idx}Image`]: url})}
               aspectRatio={idx === 1 ? "aspect-[16/9]" : "aspect-[4/5]"}
             />
             <div className="space-y-2">
                <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">Description détaillée</label>
                <textarea 
                  value={vitrineConfig[`facility${idx}Desc`] || ''}
                  onChange={(e) => setVitrineConfig({...vitrineConfig, [`facility${idx}Desc`]: e.target.value})}
                  className="w-full bg-sand/10 rounded-2xl border-transparent py-3 px-5 text-olive text-xs min-h-[80px] focus:bg-white focus:border-gold/30 outline-none transition-all" 
                />
             </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderSocialSection = () => (
    <div className="space-y-12">
      <div className="flex items-center justify-between bg-stone-100 p-6 rounded-[32px] border border-stone-200">
        <div className="flex items-center gap-4">
          <div className={cn(
            "w-12 h-12 rounded-2xl flex items-center justify-center transition-colors",
            vitrineConfig.showSocial !== false ? "bg-emerald-500 text-white" : "bg-stone-300 text-stone-500"
          )}>
            {vitrineConfig.showSocial !== false ? <Eye className="w-6 h-6" /> : <EyeOff className="w-6 h-6" />}
          </div>
          <div>
            <h4 className="text-sm font-black uppercase tracking-widest text-olive">Réseaux & Contact</h4>
            <p className="text-[10px] font-bold text-olive/40 italic">Activer ou masquer les liens sociaux sur la page d'accueil</p>
          </div>
        </div>
        <button 
          onClick={() => setVitrineConfig({...vitrineConfig, showSocial: vitrineConfig.showSocial === false})}
          className={cn(
            "px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
            vitrineConfig.showSocial !== false ? "bg-white text-emerald-600 shadow-sm" : "bg-stone-200 text-stone-500"
          )}
        >
          {vitrineConfig.showSocial !== false ? 'Activée' : 'Désactivée'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="space-y-8">
          <h5 className="text-[10px] uppercase font-black tracking-[0.2em] text-olive/60 flex items-center gap-2">
            <Globe className="w-4 h-4" /> {t('socialNetworks')}
          </h5>
          <div className="grid grid-cols-1 gap-6">
            {[
              { label: 'Facebook', key: 'facebookLink' },
              { label: 'Instagram', key: 'instagramLink' },
              { label: 'YouTube', key: 'youtubeLink' },
              { label: 'TikTok', key: 'tiktokLink' },
            ].map(social => (
              <div key={social.key} className="space-y-2">
                <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{social.label}</label>
                <input 
                  value={vitrineConfig[social.key] || ''}
                  onChange={(e) => setVitrineConfig({...vitrineConfig, [social.key]: e.target.value})}
                  className="w-full bg-white rounded-2xl border border-olive/10 py-3 px-5 text-olive text-sm font-mono" 
                  placeholder="https://..."
                />
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-8">
          <h5 className="text-[10px] uppercase font-black tracking-[0.2em] text-olive/60 flex items-center gap-2">
            <Smartphone className="w-4 h-4" /> {t('contact')} & WhatsApp
          </h5>
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">Numéro WhatsApp Clientèle</label>
              <input 
                value={vitrineConfig.whatsappNumber || ''}
                onChange={(e) => setVitrineConfig({...vitrineConfig, whatsappNumber: e.target.value})}
                className="w-full bg-white rounded-2xl border border-olive/10 py-4 px-6 text-olive text-sm font-bold" 
                placeholder="+212600000000" 
              />
            </div>
          </div>
          <div className="pt-8 border-t border-olive/10 space-y-4">
            <div className="grid grid-cols-2 gap-4">
               <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">Symbole de devise</label>
                  <input value={vitrineConfig.currencySymbol || 'DH'} onChange={(e) => setVitrineConfig({...vitrineConfig, currencySymbol: e.target.value})} className="w-full bg-white rounded-2xl border border-olive/10 py-3 px-5 text-olive text-sm font-bold text-center" />
               </div>
               <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">Code ISO</label>
                  <input value={vitrineConfig.currencyCode || 'MAD'} onChange={(e) => setVitrineConfig({...vitrineConfig, currencyCode: e.target.value})} className="w-full bg-white rounded-2xl border border-olive/10 py-3 px-5 text-olive text-sm font-bold text-center" />
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderPricingSection = () => {
    const pricing = vitrineConfig.pricing || [];
    
    const updateItem = (idx: number, data: any) => {
      const newPricing = [...pricing];
      newPricing[idx] = { ...newPricing[idx], ...data };
      setVitrineConfig({ ...vitrineConfig, pricing: newPricing });
    };

    return (
      <div className="space-y-12">
        <div className="flex items-center justify-between">
           <h4 className="text-xl font-serif italic text-olive">Grille tarifaire</h4>
           <Button 
            onClick={() => {
              const newPricing = [...pricing, { title: 'Nouveau Tarif', price: '0 DH', billing: 'Séance' }];
              setVitrineConfig({ ...vitrineConfig, pricing: newPricing });
            }}
            variant="outline" 
            size="sm"
          >
            <Plus className="w-3 h-3 mr-2" /> Ajouter un tarif
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 3xl:grid-cols-6 gap-8">
          {pricing.map((item: any, idx: number) => (
            <div key={idx} className="p-8 bg-white rounded-[40px] border border-olive/10 shadow-sm space-y-6 relative group transform transition-all hover:scale-[1.02]">
               <button 
                onClick={() => {
                  const newPricing = pricing.filter((_: any, i: number) => i !== idx);
                  setVitrineConfig({ ...vitrineConfig, pricing: newPricing });
                }}
                className="absolute top-4 right-4 p-2 text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity"
               >
                 <X className="w-4 h-4" />
               </button>

               <div className="space-y-4">
                 <div className="space-y-1">
                   <label className="text-[9px] uppercase font-black text-olive/30 ml-2">Intitulé de l'offre</label>
                   <input 
                    value={item.title} 
                    onChange={(e) => updateItem(idx, { title: e.target.value })} 
                    className="w-full bg-sand/10 rounded-2xl border-transparent py-3 px-5 text-olive text-sm font-bold focus:bg-white focus:border-gold/30 outline-none transition-all" 
                   />
                 </div>

                 <div className="grid grid-cols-2 gap-3">
                   <div className="space-y-1">
                     <label className="text-[9px] uppercase font-black text-olive/30 ml-2">Montant</label>
                     <input 
                      value={item.price || ''} 
                      onChange={(e) => updateItem(idx, { price: e.target.value })} 
                      className="w-full bg-sand/10 rounded-2xl border-transparent py-3 px-5 text-olive text-sm font-serif italic focus:bg-white focus:border-gold/30 outline-none transition-all" 
                     />
                   </div>
                   <div className="space-y-1">
                     <label className="text-[9px] uppercase font-black text-olive/30 ml-2">Fréquence</label>
                     <select 
                      value={item.billing || 'Séance'} 
                      onChange={(e) => updateItem(idx, { billing: e.target.value })} 
                      className="w-full bg-sand/10 rounded-2xl border-transparent py-3 px-5 text-olive text-[10px] font-bold focus:bg-white focus:border-gold/30 outline-none transition-all appearance-none"
                     >
                        <option value="Séance">La séance</option>
                        <option value="Mois">Par mois</option>
                        <option value="Trimestre">Par trimestre</option>
                        <option value="An">Par an</option>
                        <option value="Forfait">Par forfait</option>
                     </select>
                   </div>
                 </div>

                 <div className="flex items-center gap-2 pt-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <div 
                        onClick={() => updateItem(idx, { visible: !item.visible })}
                        className={cn(
                          "w-10 h-5 rounded-full relative transition-colors",
                          item.visible !== false ? "bg-emerald-500" : "bg-stone-300"
                        )}
                      >
                        <div className={cn(
                          "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
                          item.visible !== false ? "left-6" : "left-1"
                        )} />
                      </div>
                      <span className="text-[9px] font-black uppercase text-olive/40 tracking-wider">Visible sur le site</span>
                    </label>
                 </div>
               </div>
            </div>
          ))}

          {/* Cartes d'abonnement annuel suggérées */}
          <div className="p-8 bg-gold/5 rounded-[40px] border border-gold/20 border-dashed flex flex-col items-center justify-center text-center gap-4 group hover:bg-gold/10 transition-all">
            <DollarSign className="w-8 h-8 text-gold" />
            <div className="space-y-1">
              <h5 className="text-sm font-bold text-olive">Offres Annuelles</h5>
              <p className="text-[10px] text-olive/40 px-4 leading-relaxed">Ajouter les packs recommandés pour les mineurs et majeurs</p>
            </div>
            <div className="flex flex-col gap-2 w-full px-4">
              <Button 
                onClick={() => {
                  const newPricing = [...pricing, 
                    { title: 'Abonnement Annuel (Mineur)', price: '2500 DH', billing: 'An', visible: true },
                    { title: 'Abonnement Annuel (Majeur)', price: '3500 DH', billing: 'An', visible: true }
                  ];
                  setVitrineConfig({ ...vitrineConfig, pricing: newPricing });
                }}
                className="w-full text-[9px] py-3 h-auto"
              >
                Générer les packs -25%
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderHeaderFooterSection = () => (
    <div className="space-y-12">
      <div className="flex items-center justify-between bg-stone-100 p-6 rounded-[32px] border border-stone-200">
        <div className="flex items-center gap-4">
          <div className={cn(
            "w-12 h-12 rounded-2xl flex items-center justify-center transition-colors",
            vitrineConfig.showHeaderFooter !== false ? "bg-emerald-500 text-white" : "bg-stone-300 text-stone-500"
          )}>
            {vitrineConfig.showHeaderFooter !== false ? <Eye className="w-6 h-6" /> : <EyeOff className="w-6 h-6" />}
          </div>
          <div>
            <h4 className="text-sm font-black uppercase tracking-widest text-olive">En-tête & Bas de page</h4>
            <p className="text-[10px] font-bold text-olive/40 italic">Activer ou masquer les informations de contact globales</p>
          </div>
        </div>
        <button 
          onClick={() => setVitrineConfig({...vitrineConfig, showHeaderFooter: vitrineConfig.showHeaderFooter === false})}
          className={cn(
            "px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
            vitrineConfig.showHeaderFooter !== false ? "bg-white text-emerald-600 shadow-sm" : "bg-stone-200 text-stone-500"
          )}
        >
          {vitrineConfig.showHeaderFooter !== false ? 'Activée' : 'Désactivée'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="space-y-8">
          <AssetUpload 
            label="Logo du Centre"
            type="image"
            value={vitrineConfig.logoUrl}
            onUpload={(url) => setVitrineConfig({...vitrineConfig, logoUrl: url})}
            helperText="Format PNG transparent recommandé"
          />
        </div>
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">Email de contact</label>
            <input value={vitrineConfig.email || ''} onChange={(e) => setVitrineConfig({...vitrineConfig, email: e.target.value})} className="w-full bg-white rounded-2xl border border-olive/10 py-3 px-5 text-olive text-sm" placeholder="contact@centre.com" />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">Téléphone général</label>
            <input value={vitrineConfig.phone || ''} onChange={(e) => setVitrineConfig({...vitrineConfig, phone: e.target.value})} className="w-full bg-white rounded-2xl border border-olive/10 py-3 px-5 text-olive text-sm" placeholder="+212 ..." />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">Adresse postale</label>
            <textarea value={vitrineConfig.footerAddress || ''} onChange={(e) => setVitrineConfig({...vitrineConfig, footerAddress: e.target.value})} className="w-full bg-white rounded-2xl border border-olive/10 py-3 px-5 text-olive text-sm min-h-[80px]" placeholder="Route de la plage, Safi..." />
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-12">
      <div 
        ref={tabsRef} 
        className={cn(
          "sticky z-[80] bg-white/95 backdrop-blur-md border-b border-stone-200 py-3 px-6 flex items-center gap-2 overflow-x-auto no-scrollbar -mx-6 mb-12 shadow-sm transition-all duration-700",
          showNav 
            ? "top-[72px] md:top-[80px]" 
            : "top-0"
        )}
      >
        {tabs.map(tab => (
          <button
            key={tab.id}
            data-active={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={cn(
              "flex-shrink-0 px-6 py-4 rounded-2xl transition-all duration-300 flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em]",
              activeTab === tab.id 
                ? "bg-stone-900 text-white shadow-2xl scale-105" 
                : "text-olive/40 hover:text-olive hover:bg-stone-50"
            )}
          >
            <tab.icon className={cn("w-4 h-4", activeTab === tab.id ? "text-gold" : "text-olive/20")} />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="min-h-[500px]">
        <AnimatePresence mode="wait">
          <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            {activeTab === 'hero' && <HeroSection vitrineConfig={vitrineConfig} setVitrineConfig={setVitrineConfig} />}
            {activeTab === 'heritage' && <HeritageSection vitrineConfig={vitrineConfig} setVitrineConfig={setVitrineConfig} />}
            {activeTab === 'services' && <ServicesSection vitrineConfig={vitrineConfig} setVitrineConfig={setVitrineConfig} />}
            {activeTab === 'facilities' && renderFacilitiesSection()}
            {activeTab === 'experience' && <ExperienceSection vitrineConfig={vitrineConfig} setVitrineConfig={setVitrineConfig} />}
            {activeTab === 'social' && renderSocialSection()}
            {activeTab === 'pricing' && renderPricingSection()}
            {activeTab === 'headerFooter' && renderHeaderFooterSection()}
            {activeTab === 'media' && (
              <div className="max-w-2xl space-y-8">
                 <AssetUpload 
                    label={t('videoHero')}
                    type="video"
                    value={vitrineConfig.videoHero}
                    onUpload={(url) => setVitrineConfig({...vitrineConfig, videoHero: url, videoHeroType: 'upload'})}
                    helperText="Privilégiez les vidéos courtes et légères pour un chargement fluide."
                    aspectRatio="aspect-video"
                 />
                 <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">Lien Vidéo Externe (Optionnel)</label>
                    <input 
                      value={vitrineConfig.videoHeroUrl || ''} 
                      onChange={(e) => setVitrineConfig({...vitrineConfig, videoHeroUrl: e.target.value, videoHeroType: 'url'})} 
                      className="w-full bg-white rounded-3xl border border-olive/10 py-4 px-6 text-sm font-mono text-gold outline-none" 
                      placeholder="https://youtube.com/..."
                    />
                 </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex flex-col items-center pt-24 pb-12 gap-8 border-t border-olive/10 mt-24">
        <Button onClick={handlePublish} disabled={isTranslating} size="lg" className="w-full max-w-[280px] mx-auto py-4 rounded-xl bg-stone-900 text-white text-[10px] font-black uppercase tracking-widest">
          {isTranslating ? 'Publication en cours...' : 'Publier les modifications'}
        </Button>
      </div>
    </div>
  );
};
