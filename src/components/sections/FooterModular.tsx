import React, { useEffect, useState } from 'react';
import { ActiveSection } from '../../types/showcase';
import { motion, AnimatePresence } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils';
import * as LucideIcons from 'lucide-react';
import { Button } from '../ui/Button';

const FooterModular: React.FC<{ section: ActiveSection; isPreview?: boolean }> = ({ section, isPreview }) => {
  const { content, layout } = section;
  const { t, i18n } = useTranslation();
  const [showToTop, setShowToTop] = useState(false);

  const isRTL = i18n.language === 'ar';
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    if (isPreview) return;
    const handleScroll = () => setShowToTop(window.scrollY > 300);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isPreview]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderIcon = (iconName?: string, size: number = 20) => {
    if (!iconName) return null;
    const Icon = (LucideIcons as any)[iconName];
    return Icon ? <Icon size={size} /> : null;
  };

  const colsClass = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
  }[layout.columns || 4] || 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';

  const socials = content.socials || {};
  const socialIcons: Record<string, string> = {
    instagram: 'Instagram',
    facebook: 'Facebook',
    twitter: 'Twitter',
    youtube: 'Youtube',
    linkedin: 'Linkedin'
  };

  return (
    <footer 
      className={cn(
        "pt-24 pb-12 relative overflow-hidden",
        layout.bgType === 'dark' ? "bg-stone-900" : "bg-olive text-white"
      )}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className={cn(
        "container mx-auto px-6",
        layout.containerWidth === 'narrow' ? "max-w-4xl" : 
        layout.containerWidth === 'wide' ? "max-w-7xl" : "max-w-6xl"
      )}>
        <div className={cn("grid gap-12 md:gap-16 pb-20 border-b border-white/10", colsClass)}>
          
          {/* Brand Bloc */}
          <div className="space-y-6">
            {section.media?.url && (
              <img src={section.media.url} alt={content.title || ''} className="h-16 w-auto object-contain" />
            )}
            <h3 className="text-2xl font-serif italic text-gold">
              {content.title || t('appName')}
            </h3>
            {content.brandSlogan && (
              <p className="text-sm text-white/60 leading-relaxed max-w-xs font-light">
                {content.brandSlogan}
              </p>
            )}
            <div className="flex items-center gap-4">
              {Object.entries(socials).map(([key, url]) => (
                url && (
                  <a 
                    key={key}
                    href={url as string}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/80 hover:text-gold hover:border-gold hover:bg-gold/10 transition-all duration-300"
                  >
                    {renderIcon(socialIcons[key] || 'Link')}
                  </a>
                )
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-6">
            <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-gold">Navigation</h4>
            <ul className="space-y-3">
              {(content.items || []).map((item, idx) => (
                <li key={idx}>
                  <a 
                    href={item.ctaLink} 
                    className="text-sm text-white/50 hover:text-white transition-colors duration-300 flex items-center gap-2 group"
                  >
                    <span className="w-1 h-1 rounded-full bg-gold/0 group-hover:bg-gold transition-all duration-300" />
                    {item.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-6">
            <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-gold">Contact</h4>
            <address className="not-italic space-y-4">
              {content.contact?.address && (
                <div className="flex gap-4">
                  <LucideIcons.MapPin size={18} className="text-gold flex-shrink-0" />
                  <p className="text-sm text-white/50 font-light leading-relaxed">
                    {content.contact.address}
                  </p>
                </div>
              )}
              {content.contact?.phone && (
                <div className="flex gap-4">
                  <LucideIcons.Phone size={18} className="text-gold flex-shrink-0" />
                  <p className="text-sm text-white/50 font-light">
                    {content.contact.phone}
                  </p>
                </div>
              )}
              {content.contact?.email && (
                <div className="flex gap-4">
                  <LucideIcons.Mail size={18} className="text-gold flex-shrink-0" />
                  <p className="text-sm text-white/50 font-light truncate">
                    {content.contact.email}
                  </p>
                </div>
              )}
            </address>
          </div>

          {/* Newsletter */}
          <div className="space-y-6">
            <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-gold">Newsletter</h4>
            <p className="text-sm text-white/50 font-light">
              Restez informé des actualités et événements.
            </p>
            <form className="relative" onSubmit={(e) => e.preventDefault()}>
              <input 
                type="email" 
                placeholder={content.newsletter?.placeholder || "votre@email.com"}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 px-4 text-xs text-white placeholder:text-white/20 focus:outline-none focus:border-gold/50 transition-colors"
              />
              <button 
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-xl bg-gold text-olive flex items-center justify-center hover:bg-white transition-all duration-300"
              >
                <LucideIcons.ArrowRight size={16} />
              </button>
            </form>
          </div>

        </div>

        {/* Copyright */}
        <div className="mt-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <p className="text-[10px] font-medium uppercase tracking-widest text-white/30">
            © {currentYear} {content.copyright || t('appName')}. {t('allRightsReserved')}.
          </p>
          <div className="flex items-center gap-8">
            <a href="#" className="text-[10px] font-bold uppercase tracking-widest text-white/20 hover:text-white transition-colors">Mentions Légales</a>
            <a href="#" className="text-[10px] font-bold uppercase tracking-widest text-white/20 hover:text-white transition-colors">Confidentialité</a>
          </div>
        </div>
      </div>

      {/* Back to top */}
      <AnimatePresence>
        {showToTop && (
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            onClick={scrollToTop}
            className="fixed bottom-8 right-8 z-[90] w-14 h-14 rounded-full bg-gold text-olive shadow-2xl flex items-center justify-center hover:bg-white hover:scale-110 transition-all duration-300 group"
          >
            <LucideIcons.ChevronUp size={24} className="group-hover:-translate-y-1 transition-transform" />
          </motion.button>
        )}
      </AnimatePresence>
    </footer>
  );
};

export default FooterModular;
