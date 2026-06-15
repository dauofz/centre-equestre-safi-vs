import React from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Instagram, Facebook, Youtube, MessageCircle, 
  MapPin, Phone, Mail, ChevronRight 
} from 'lucide-react';
import { HorseIcon } from '../ui/HorseIcon';
import { ClubLogo } from '../ui/ClubLogo';
import { Button } from '../ui/Button';
import { useData } from '../../context/DataContext';
import { scrollToId, cn } from '../../lib/utils';

export const Footer: React.FC = () => {
  const { t } = useTranslation();
  const { vitrineConfig } = useData();

  return (
    <footer className="bg-ink text-cream pt-32 pb-12 rounded-t-[80px] md:rounded-t-[160px] border-t border-gold/20 overflow-hidden relative selection:bg-gold/30">
      {/* Decorative premium elements */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden opacity-20">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-gold/10 rounded-full blur-[120px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-[1px] bg-gradient-to-r from-transparent via-gold/30 to-transparent" />
      </div>

      <div className="container mx-auto px-6 relative z-10">
        {/* Large Signature Watermark */}
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap pointer-events-none opacity-[0.03] select-none">
          <span className="text-[15vw] font-serif italic font-black leading-none uppercase tracking-tighter">
            {vitrineConfig?.heroTitle || 'Safi'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-16 lg:gap-8 mb-24 relative">
           {/* Brand & Identity (Col 1-4) */}
           <div className="lg:col-span-4 space-y-10">
              <div className="space-y-6">
                <div className="flex items-center gap-5">
                   <div className={cn(
                     "w-14 h-14 rounded-2xl flex items-center justify-center transition-transform hover:scale-105 overflow-hidden shadow-2xl p-0.5",
                     (!vitrineConfig?.logoUrl || vitrineConfig.logoUrl.trim() === "") ? "bg-white border border-white/10" : "bg-white border border-white/10"
                   )}>
                      {vitrineConfig?.logoUrl && vitrineConfig.logoUrl.trim() !== "" ? (
                        <img src={vitrineConfig.logoUrl || null} alt="Logo" className="w-full h-full object-contain p-2" />
                      ) : (
                        <ClubLogo className="w-full h-full" variant="color" />
                      )}
                   </div>
                   <div className="flex flex-col">
                      <span className="text-gold font-black tracking-[0.3em] text-[10px] sm:text-[11px] uppercase mb-1 drop-shadow-sm">{t('prestigeLabel')}</span>
                      <h2 className="text-2xl sm:text-3xl font-serif italic tracking-tighter leading-none text-cream">{vitrineConfig?.heroTitle || t('appName')}</h2>
                   </div>
                </div>
                <p className="text-cream/40 font-serif italic text-lg leading-relaxed max-w-sm">
                  {vitrineConfig?.footerDesc || t('footerDesc')}
                </p>
              </div>

              <div className="flex gap-4">
                 {[
                   { icon: Instagram, link: vitrineConfig?.instagramLink, label: 'Instagram' },
                   { icon: Facebook, link: vitrineConfig?.facebookLink, label: 'Facebook' },
                   { icon: Youtube, link: vitrineConfig?.youtubeLink, label: 'YouTube' },
                   { icon: MessageCircle, link: vitrineConfig?.whatsappNumber ? `https://wa.me/${vitrineConfig.whatsappNumber.replace(/\D/g, '')}` : '#', label: 'WhatsApp' }
                 ].map((social, i) => (
                    <a 
                      key={i} 
                      href={social.link} 
                      target="_blank" 
                      rel="noreferrer" 
                      aria-label={social.label}
                      className="w-12 h-12 rounded-2xl border border-white/5 flex items-center justify-center text-cream/40 hover:bg-gold hover:text-ink hover:border-gold hover:shadow-xl hover:shadow-gold/20 transition-all duration-500 scale-off group cursor-pointer"
                    >
                       <social.icon className="w-5 h-5 transition-all group-hover:scale-110" />
                    </a>
                 ))}
              </div>
           </div>

           {/* Navigation (Col 5-6) */}
           <div className="lg:col-span-2 space-y-8">
              <div className="inline-block pb-2 border-b border-gold/30">
                <h4 className="text-gold font-black uppercase tracking-[0.3em] text-[10px]">{t('exploreLabel')}</h4>
              </div>
              <nav className="flex flex-col gap-5">
                {[
                  { id: 'services', label: t('servicesLabel') },
                  { id: 'heritage', label: t('showcaseSectionHeritage') },
                  { id: 'horses-showcase', label: t('horses-showcaseLabel') },
                  { id: 'pricing', label: t('tarifs') }
                ].map(item => (
                  <button 
                    key={item.id}
                    onClick={() => scrollToId(item.id)}
                    className="text-left text-cream/60 hover:text-gold transition-all text-sm font-bold uppercase tracking-widest flex items-center gap-4 group"
                  >
                    <span className="w-1 h-1 bg-gold rounded-full scale-0 group-hover:scale-100 transition-transform duration-300" />
                    {item.label}
                  </button>
                ))}
              </nav>
           </div>

           {/* Contact (Col 7-9) */}
           <div className="lg:col-span-3 space-y-8">
              <div className="inline-block pb-2 border-b border-gold/30">
                <h4 className="text-gold font-black uppercase tracking-[0.3em] text-[10px]">{t('contact')}</h4>
              </div>
              <ul className="space-y-6">
                 <li className="flex items-start gap-4 group cursor-default">
                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0 group-hover:bg-gold transition-all group-hover:text-ink">
                      <MapPin className="w-5 h-5 opacity-40 group-hover:opacity-100" />
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-[9px] font-black uppercase tracking-widest text-cream/20">Adresse Principale</span>
                      <span className="text-cream/60 text-sm leading-relaxed font-bold">{vitrineConfig?.footerAddress || 'Safi, Maroc'}</span>
                    </div>
                 </li>
                 <li className="flex items-center gap-4 group cursor-pointer hover:translate-x-1 transition-transform">
                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0 group-hover:bg-gold transition-all group-hover:text-ink">
                      <Phone className="w-5 h-5 opacity-40 group-hover:opacity-100" />
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-[9px] font-black uppercase tracking-widest text-cream/20">Téléphone Direct</span>
                      <span className="text-cream text-sm font-bold">{vitrineConfig?.phone || '+212 ...'}</span>
                    </div>
                 </li>
                 <li className="flex items-center gap-4 group cursor-pointer hover:translate-x-1 transition-transform">
                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0 group-hover:bg-gold transition-all group-hover:text-ink">
                      <Mail className="w-5 h-5 opacity-40 group-hover:opacity-100" />
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-[9px] font-black uppercase tracking-widest text-cream/20">Email Officiel</span>
                      <span className="text-cream text-sm font-bold truncate max-w-[180px]">{vitrineConfig?.email || 'contact@example.com'}</span>
                    </div>
                 </li>
              </ul>
           </div>

           {/* Circle Subscribed (Col 10-12) */}
           <div className="lg:col-span-3 bg-stone-900/40 p-8 rounded-[40px] border border-white/5 flex flex-col gap-6 backdrop-blur-sm self-start">
              <h4 className="text-gold font-black uppercase tracking-[0.3em] text-[10px]">{t('stayConnected')}</h4>
              <p className="text-cream/40 text-xs italic font-serif leading-relaxed">
                Inscrivez-vous à notre cercle d'initiés pour recevoir l'agenda des stages et compétitions.
              </p>
              <div className="relative group w-full">
                 <input 
                   type="email" 
                   placeholder={t('emailPlaceholder') || 'Votre email...'}
                   className="w-full bg-ink/80 border border-white/10 rounded-2xl py-4 pl-6 pr-14 text-sm outline-none focus:ring-1 focus:ring-gold/30 transition-all placeholder:text-cream/10"
                 />
                 <button className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-gold text-ink rounded-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-xl shadow-gold/10">
                   <ChevronRight className="w-5 h-5" />
                 </button>
              </div>
           </div>
        </div>

        {/* Legal & Bottom bar */}
        <div className="flex flex-col md:flex-row items-center justify-between pt-12 border-t border-white/5 gap-8">
           <div className="flex flex-col items-center md:items-start gap-2">
             <p className="text-[10px] font-black uppercase tracking-[0.3em] text-cream/20">
               © {new Date().getFullYear()} {vitrineConfig?.heroTitle || 'CES SAFI'}. {t('allRightsReserved')}
             </p>
             <p className="text-[8px] font-black uppercase tracking-[0.4em] text-gold/20">{t('institutionTagline')}</p>
           </div>
           
           <div className="flex gap-10">
              <a href="#" className="text-[10px] font-black uppercase tracking-[0.3em] text-cream/20 hover:text-gold transition-colors">{t('terms')}</a>
              <a href="#" className="text-[10px] font-black uppercase tracking-[0.3em] text-cream/20 hover:text-gold transition-colors">{t('privacy')}</a>
           </div>
        </div>
      </div>
    </footer>
  );
};
