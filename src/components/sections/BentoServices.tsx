import React, { useRef } from 'react';
import { ActiveSection } from '../../types/showcase';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { Button } from '../ui/Button';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils';
import { MOTION_EASINGS } from '../../constants/showcase';
import * as LucideIcons from 'lucide-react';

const BentoServices: React.FC<{ section: ActiveSection; isPreview?: boolean }> = ({ section, isPreview }) => {
  const { content, effects, layout } = section;
  const { i18n } = useTranslation();
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);

  const isRTL = i18n.language === 'ar';
  const easing = MOTION_EASINGS.includes(effects.easing || '') ? effects.easing : 'easeOut';

  const { scrollYProgress } = useScroll({
    target: isPreview ? undefined : containerRef,
    offset: ["start end", "end start"]
  });

  const parallaxValue = useTransform(scrollYProgress, [0, 1], [-10 * (effects.parallaxSpeed || 0), 10 * (effects.parallaxSpeed || 0)]);

  const renderIcon = (iconName?: string) => {
    if (!iconName) return null;
    const Icon = (LucideIcons as any)[iconName];
    return Icon ? <Icon className="w-8 h-8 md:w-10 md:h-10" /> : null;
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: (effects.staggerDelay || 100) / 1000,
        delayChildren: 0.2
      }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.9, y: 30 },
    visible: { 
      opacity: 1, 
      scale: 1, 
      y: 0,
      transition: { 
        type: ((prefersReducedMotion || effects.fallbackReducedMotion) ? "tween" : "spring") as "tween" | "spring",
        stiffness: 100,
        damping: 20,
        duration: (prefersReducedMotion || effects.fallbackReducedMotion) ? 0.4 : undefined
      }
    }
  };

  const gapClass = {
    'none': 'gap-0',
    'small': 'gap-4 md:gap-5',
    'standard': 'gap-5 md:gap-8',
    'large': 'gap-8 md:gap-12'
  }[layout.spacing || 'standard'];

  const items = content.items || [];

  return (
    <section 
      ref={containerRef}
      className={cn(
        "py-24 relative overflow-hidden",
        layout.bgType === 'dark' ? "bg-stone-900" : 
        layout.bgType === 'gradient' ? "bg-gradient-to-b from-stone-50 to-white" : "bg-stone-50"
      )}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className={cn(
        "container mx-auto px-6",
        layout.containerWidth === 'narrow' ? "max-w-4xl" : 
        layout.containerWidth === 'wide' ? "max-w-7xl" : 
        layout.containerWidth === 'full' ? "max-w-none px-4" : "max-w-6xl"
      )}>
        {/* Header */}
        {(content.title || content.subtitle || content.badge) && (
          <div className={cn(
            "mb-16 space-y-4",
            layout.alignment === 'left' ? "text-start" : 
            layout.alignment === 'right' ? "text-end" : "text-center"
          )}>
            {content.badge && (
              <span className="inline-block px-4 py-1.5 bg-gold/10 border border-gold/20 rounded-full text-[10px] font-black uppercase tracking-[0.2em] text-gold">
                {content.badge}
              </span>
            )}
            {content.title && (
              <h2 className={cn(
                "text-4xl md:text-6xl font-serif italic leading-tight",
                layout.bgType === 'dark' ? "text-white" : "text-olive"
              )}>
                {content.title}
              </h2>
            )}
            {content.subtitle && (
              <p className={cn(
                "text-lg max-w-2xl mx-auto opacity-60",
                layout.bgType === 'dark' ? "text-white" : "text-olive"
              )}>
                {content.subtitle}
              </p>
            )}
          </div>
        )}

        {/* Bento Grid */}
        <motion.div
          variants={containerVariants}
          initial={isPreview ? "visible" : "hidden"}
          whileInView={isPreview ? undefined : "visible"}
          viewport={{ once: true, margin: "-100px" }}
          className={cn(
            "grid grid-cols-1 md:grid-cols-4 auto-rows-auto",
            gapClass
          )}
        >
          {items.map((item, idx) => {
            const colSpan = item.span?.col === 2 ? 'md:col-span-2' : 'md:col-span-1';
            const rowSpan = item.span?.row === 2 ? 'md:row-span-2' : 'md:row-span-1';
            
            return (
              <motion.div
                key={item.id || idx}
                variants={cardVariants}
                className={cn(
                  "relative group flex flex-col p-8 transition-all duration-500",
                  colSpan,
                  rowSpan,
                  layout.borderRadius || "rounded-[40px]",
                  layout.shadow || "shadow-sm hover:shadow-2xl",
                  item.bgOverride === 'dark' ? "bg-stone-900 text-white" : 
                  item.bgOverride === 'light' ? "bg-white text-olive" :
                  layout.bgType === 'dark' ? "bg-white/5 border border-white/10 text-white" : "bg-white border border-stone-100 text-olive",
                  item.imageUrl && "text-white",
                  effects.hoverEffect === 'lift' ? "hover:-translate-y-2" : 
                  effects.hoverEffect === 'scale' ? "hover:scale-[1.02]" : 
                  effects.hoverEffect === 'glow' ? "hover:ring-2 hover:ring-gold/30" : ""
                )}
              >
                {/* Card Media — image/video background (positionné AVANT le contenu dans le DOM pour ne pas le cacher) */}
                {item.imageUrl && item.type === 'video' ? (
                  <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <video
                      src={item.imageUrl}
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="w-full h-full object-cover opacity-80 group-hover:opacity-95 transition-all duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/50 to-black/30" />
                  </div>
                ) : item.imageUrl ? (
                  <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <img
                      src={item.imageUrl}
                      alt=""
                      className="w-full h-full object-cover opacity-80 group-hover:opacity-95 transition-all duration-700 group-hover:scale-105"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/50 to-black/30" />
                  </div>
                ) : null}

                {/* Badge/Label */}
                {item.badge && (
                  <div className="absolute top-6 end-6 z-10">
                    <span className="px-3 py-1 bg-gold/10 text-gold text-[9px] font-black uppercase tracking-widest rounded-full border border-gold/20">
                      {item.badge}
                    </span>
                  </div>
                )}

                {/* Icon */}
                {item.icon && (
                  <motion.div 
                    style={{ y: (prefersReducedMotion || effects.parallaxSpeed === 0) ? 0 : parallaxValue }}
                    className="mb-8 text-gold relative z-10"
                  >
                    {renderIcon(item.icon)}
                  </motion.div>
                )}

                {/* Content */}
                <div className="flex-grow space-y-4 relative z-10">
                  <h3 className="text-xl md:text-2xl font-serif italic group-hover:text-gold transition-colors">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="text-sm opacity-60 leading-relaxed font-light">
                      {item.description}
                    </p>
                  )}
                </div>

                {/* Card CTA */}
                {item.ctaLabel && (
                  <div className="pt-8 relative z-10">
                    <button 
                      onClick={() => item.ctaLink && (window.location.href = item.ctaLink)}
                      className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-gold group-hover:gap-4 transition-all duration-300"
                    >
                      {item.ctaLabel}
                      <LucideIcons.ArrowRight className={cn("w-4 h-4", isRTL && "rotate-180")} />
                    </button>
                  </div>
                )}
              </motion.div>
            );
          })}
        </motion.div>

        {/* Global CTA */}
        {(content.ctaLabel || content.cta2Label) && (
          <div className="mt-20 flex flex-wrap justify-center gap-6">
            {content.ctaLabel && (
              <Button 
                onClick={() => content.ctaLink && (window.location.href = content.ctaLink)}
                className="bg-gold text-olive hover:bg-stone-900 hover:text-white transition-all text-[11px] font-black uppercase tracking-widest px-12 py-6 rounded-full"
              >
                {content.ctaLabel}
              </Button>
            )}
            {content.cta2Label && (
              <Button 
                variant="outline"
                onClick={() => content.cta2Link && (window.location.href = content.cta2Link)}
                className="border-gold text-gold hover:bg-gold hover:text-white transition-all text-[11px] font-black uppercase tracking-widest px-12 py-6 rounded-full"
              >
                {content.cta2Label}
              </Button>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default BentoServices;
