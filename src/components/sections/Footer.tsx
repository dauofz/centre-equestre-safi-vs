import React from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Instagram, Facebook, Youtube, MessageCircle, 
  MapPin, Phone, Mail, ChevronRight, Trophy as HorseIcon 
} from 'lucide-react';
import { Button } from '../ui/Button';
import { useData } from '../../context/DataContext';

export const Footer: React.FC = () => {
  const { t } = useTranslation();
  const { vitrineConfig } = useData();

  return (
    <footer className="bg-ink text-cream pt-64 pb-20 rounded-t-[120px] md:rounded-t-[240px]">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-24 mb-64">
           {/* Brand */}
           <div className="space-y-12">
              <div className="flex items-center gap-4">
                 <div className="w-16 h-16 bg-gold rounded-2xl flex items-center justify-center text-ink shadow-2xl">
                    <HorseIcon className="w-8 h-8" />
                 </div>
                 <div className="flex flex-col">
                    <span className="text-gold font-black tracking-[0.4em] text-[10px] uppercase">{t('prestigeLabel')}</span>
                    <h2 className="text-[clamp(1.3rem,4vw,2.4rem)] font-serif italic tracking-tighter leading-none">{vitrineConfig?.heroTitle || t('appName')}</h2>
                 </div>
              </div>
              <p className="text-cream/40 font-serif italic text-lg leading-relaxed">{t('footerDesc')}</p>
              <div className="flex gap-4">
                 {[
                   { icon: Instagram, link: vitrineConfig?.instagramLink },
                   { icon: Facebook, link: vitrineConfig?.facebookLink },
                   { icon: Youtube, link: vitrineConfig?.youtubeLink },
                   { icon: MessageCircle, link: vitrineConfig?.whatsappNumber ? `https://wa.me/${vitrineConfig.whatsappNumber.replace(/\D/g, '')}` : '#' }
                 ].map((social, i) => (
                    <a key={i} href={social.link} target="_blank" rel="noreferrer" className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center hover:bg-gold hover:text-ink transition-all">
                       <social.icon className="w-5 h-5" />
                    </a>
                 ))}
              </div>
           </div>

           {/* Newsletter */}
           <div className="lg:col-span-2 space-y-12" id="newsletter">
              <h3 className="text-[clamp(1.6rem,5.5vw,3.2rem)] font-serif italic tracking-tighter leading-none">{t('stayConnected')}</h3>
              <div className="relative group max-w-xl">
                 <input 
                   type="email" 
                   placeholder={t('emailPlaceholder')}
                   className="w-full bg-transparent border-b-2 border-white/10 py-8 text-2xl font-serif italic focus:border-gold outline-none transition-all"
                 />
                 <button className="absolute right-0 bottom-4 w-12 h-12 bg-gold text-ink rounded-full flex items-center justify-center hover:scale-110 transition-transform">
                   <ChevronRight className="w-6 h-6" />
                 </button>
              </div>
           </div>

           {/* Contact */}
           <div className="space-y-12">
              <h4 className="text-gold font-black uppercase tracking-[0.4em] text-[10px]">{t('contact')}</h4>
              <ul className="space-y-8">
                 <li className="flex items-start gap-4">
                    <MapPin className="w-6 h-6 text-gold flex-shrink-0" />
                    <span className="text-cream/60 font-serif italic leading-snug">{vitrineConfig?.footerAddress || 'Safi, Maroc'}</span>
                 </li>
                 <li className="flex items-center gap-4">
                    <Phone className="w-6 h-6 text-gold" />
                    <span className="text-cream/60 font-serif italic">{vitrineConfig?.phone || '+212 ...'}</span>
                 </li>
                 <li className="flex items-center gap-4">
                    <Mail className="w-6 h-6 text-gold" />
                    <span className="text-cream/60 font-serif italic">{vitrineConfig?.email || 'contact@example.com'}</span>
                 </li>
              </ul>
           </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between pt-12 border-t border-white/5 text-[10px] font-black uppercase tracking-[0.3em] text-cream/20">
           <p>© {new Date().getFullYear()} {vitrineConfig?.heroTitle}. {t('allRightsReserved')}</p>
           <div className="flex gap-12 mt-8 md:mt-0">
              <a href="#" className="hover:text-gold transition-colors">{t('terms')}</a>
              <a href="#" className="hover:text-gold transition-colors">{t('privacy')}</a>
           </div>
        </div>
      </div>
    </footer>
  );
};
