import React, { useState } from 'react';
import { ActiveSection } from '../../types/showcase';
import { motion, useReducedMotion } from 'motion/react';
import { Button } from '../ui/Button';
import { useTranslation } from 'react-i18next';
import { cn, scrollToId, handlePhoneCall } from '../../lib/utils';
import * as LucideIcons from 'lucide-react';
import { MOTION_EASINGS } from '../../constants/showcase';

const CTADark: React.FC<{ section: ActiveSection; isPreview?: boolean }> = ({ section, isPreview }) => {
  const { content, effects, layout, media } = section;
  const { t, i18n } = useTranslation();
  const prefersReducedMotion = useReducedMotion();
  const [callFeedback, setCallFeedback] = useState<string | null>(null);

  const isRTL = i18n.language === 'ar';
  const easing = MOTION_EASINGS.includes(effects.easing || '') ? effects.easing : 'easeOut';

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: (effects.staggerDelay || 150) / 1000,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: (effects.duration || 800) / 1000,
        ease: easing as any
      }
    }
  };

  const renderIcon = (iconName?: string) => {
    if (!iconName) return null;
    const Icon = (LucideIcons as any)[iconName];
    return Icon ? <Icon className="w-16 h-16 md:w-20 md:h-20 text-gold/20 mb-8" /> : null;
  };

  return (
    <section 
      className={cn(
        "py-24 relative overflow-hidden",
        layout.bgType === 'dark' ? "bg-stone-900" : 
        layout.bgType === 'gradient' ? "bg-gradient-to-br from-stone-900 via-olive to-stone-900" : "bg-olive text-white"
      )}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      {/* Background Photo/Video if configured */}
      {media?.url && (
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          {media.type === 'video' ? (
            <video
              src={media.url}
              autoPlay
              muted
              loop
              playsInline
              className="w-full h-full object-cover opacity-35"
            />
          ) : (
            <img
              src={media.url}
              alt=""
              className="w-full h-full object-cover opacity-35"
              loading="lazy"
            />
          )}
          <div className="absolute inset-0 bg-stone-950/75 backdrop-blur-[1px]" />
        </div>
      )}

      {/* Background Pattern/Icon */}
      {media?.icon && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none">
          {renderIcon(media.icon)}
        </div>
      )}

      <div className={cn(
        "container mx-auto px-6 relative z-10",
        layout.containerWidth === 'narrow' ? "max-w-3xl" : "max-w-5xl"
      )}>
        <motion.div
          variants={containerVariants}
          initial={isPreview ? "visible" : "hidden"}
          whileInView={isPreview ? undefined : "visible"}
          viewport={{ once: true }}
          className={cn(
            "flex flex-col items-center space-y-8",
            layout.alignment === 'left' ? "md:items-start text-start" : 
            layout.alignment === 'right' ? "md:items-end text-end" : "items-center text-center"
          )}
        >
          {content.badge && (
            <motion.span 
              variants={itemVariants}
              className="px-4 py-1.5 bg-gold/10 border border-gold/20 rounded-full text-[10px] font-black uppercase tracking-[0.2em] text-gold"
            >
              {content.badge}
            </motion.span>
          )}

          <motion.h2 
            variants={itemVariants}
            className="text-4xl md:text-6xl lg:text-7xl font-serif italic text-white leading-tight"
          >
            {content.title}
          </motion.h2>

          {content.subtitle && (
            <motion.p 
              variants={itemVariants}
              className="text-lg md:text-xl text-white/60 max-w-2xl font-light leading-relaxed"
            >
              {content.subtitle}
            </motion.p>
          )}

          <motion.div 
            variants={itemVariants}
            className="flex flex-col items-center gap-4 pt-4"
          >
            <div className="flex flex-wrap items-center justify-center gap-6">
              {content.ctaLabel && (
                <motion.div
                  animate={effects.pulse && !prefersReducedMotion ? {
                    scale: [1, 1.05, 1],
                    transition: { repeat: Infinity, duration: 2, ease: "easeInOut" }
                  } : {}}
                >
                  <Button 
                    type="button"
                    onClick={async () => {
                      const link = content.ctaLink?.trim() || 'tel:+212524621020';
                      if (link.startsWith('tel:')) {
                        const { phone } = await handlePhoneCall(link);
                        setCallFeedback(`Appel au ${phone} (numéro copié)`);
                        setTimeout(() => setCallFeedback(null), 4500);
                      } else if (link.startsWith('#')) {
                        scrollToId(link);
                      } else {
                        window.location.href = link;
                      }
                    }}
                    className={cn(
                      "bg-gold text-olive hover:bg-white hover:text-olive transition-all text-xs font-black uppercase tracking-widest px-12 py-6 rounded-full shadow-2xl cursor-pointer",
                      effects.hoverEffect === 'lift' ? "hover:-translate-y-2" : 
                      effects.hoverEffect === 'scale' ? "hover:scale-110" : ""
                    )}
                  >
                    <LucideIcons.Phone className="w-4 h-4 mr-2" />
                    {content.ctaLabel}
                  </Button>
                </motion.div>
              )}

              {content.cta2Label && (
                <Button 
                  type="button"
                  variant="outline"
                  onClick={() => {
                    const link = content.cta2Link?.trim() || '#tarifs';
                    if (link.startsWith('#') || ['tarifs', 'pricing', 'prix', 'formules'].includes(link.toLowerCase())) {
                      scrollToId(link);
                    } else if (link.startsWith('http')) {
                      window.open(link, '_blank', 'noopener,noreferrer');
                    } else {
                      window.location.href = link;
                    }
                  }}
                  className="border-white/20 text-white hover:bg-white hover:text-olive transition-all text-xs font-black uppercase tracking-widest px-12 py-6 rounded-full cursor-pointer"
                >
                  {content.cta2Label}
                </Button>
              )}
            </div>

            {callFeedback && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gold/20 border border-gold/40 text-gold text-xs font-semibold backdrop-blur-md shadow-lg"
              >
                <LucideIcons.PhoneCall className="w-3.5 h-3.5 animate-pulse" />
                <span>{callFeedback}</span>
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default CTADark;
