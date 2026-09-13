import React, { useRef } from 'react';
import { ActiveSection } from '../../types/showcase';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { Button } from '../ui/Button';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils';
import { MOTION_EASINGS } from '../../constants/showcase';
import { Check, Sparkles, ArrowRight } from 'lucide-react';

const PricingTiers: React.FC<{ section: ActiveSection; isPreview?: boolean }> = ({ section, isPreview }) => {
  const { content, effects, layout, media } = section;
  const { t, i18n } = useTranslation();
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);

  const isRTL = i18n.language === 'ar';
  const easing = MOTION_EASINGS.includes(effects.easing || '') ? effects.easing : 'easeOut';

  const { scrollYProgress } = useScroll({
    target: isPreview ? undefined : containerRef,
    offset: ["start end", "end start"]
  });

  const parallaxValue = useTransform(scrollYProgress, [0, 1], [-10 * (effects.parallaxSpeed || 0), 10 * (effects.parallaxSpeed || 0)]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: (effects.staggerDelay || 120) / 1000,
        delayChildren: 0.2
      }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 40, scale: 0.95 },
    visible: { 
      opacity: 1, 
      y: 0, 
      scale: 1,
      transition: { 
        type: ((prefersReducedMotion || effects.fallbackReducedMotion) ? "tween" : "spring") as "tween" | "spring",
        stiffness: 100,
        damping: 20,
        duration: (prefersReducedMotion || effects.fallbackReducedMotion) ? 0.4 : (effects.duration || 800) / 1000,
        ease: easing as any
      }
    }
  };

  const items = content.items || [];

  // 🔍 [DIAG:PricingTiers] Log runtime : données reçues
//   console.log('🔍 [DIAG:PricingTiers] section reçue:', JSON.stringify({
//     type: section.type,
//     isPreview,
//     hasTitle: !!content.title,
//     title: content.title,
//     hasSubtitle: !!content.subtitle,
//     hasBadge: !!content.badge,
//     itemsCount: items.length,
//     itemsSample: items.slice(0, 2).map(i => ({ title: i.title, price: i.price, featuresCount: i.features?.length })),
//     ctaLabelPresent: !!content.ctaLabel,
//     cta2LabelPresent: !!content.cta2Label,
//     willRenderHeader: !!(content.title || content.subtitle || content.badge),
//     willRenderItems: items.length > 0,
//     willRenderCtas: !!(content.ctaLabel || content.cta2Label),
//   }, null, 2));

  const gapClass = {
    'none': 'gap-0',
    'small': 'gap-4 md:gap-6',
    'standard': 'gap-6 md:gap-8',
    'large': 'gap-8 md:gap-12'
  }[layout.spacing || 'standard'];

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
                "text-lg max-w-2xl mx-auto opacity-60 font-light",
                layout.bgType === 'dark' ? "text-white/70" : "text-olive/60"
              )}>
                {content.subtitle}
              </p>
            )}
            {content.body && (
              <p className={cn(
                "text-sm md:text-base max-w-3xl mx-auto leading-relaxed",
                layout.bgType === 'dark' ? "text-white/50" : "text-olive/60"
              )}>
                {content.body}
              </p>
            )}
          </div>
        )}

        {/* Pricing Grid */}
        {/* Media Background */}
        {media?.url && (
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            <img
              src={media.url}
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-10 scale-110"
              referrerPolicy="no-referrer"
            />
            <img
              src={media.url}
              alt=""
              className={cn(
                "absolute inset-0 w-full h-full object-cover opacity-[0.04]",
                media.position === 'top' ? 'object-top' : media.position === 'bottom' ? 'object-bottom' : 'object-center'
              )}
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-white/80" />
          </div>
        )}

        <motion.div
          variants={containerVariants}
          initial={isPreview ? "visible" : "hidden"}
          whileInView={isPreview ? undefined : "visible"}
          viewport={{ once: true, margin: "-80px" }}
          className={cn(
            "relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 items-stretch",
            gapClass
          )}
        >
          {items.map((item, idx) => {
            const isHighlighted = item.isHighlighted;
            const features = Array.isArray(item.features) ? item.features : [];

            return (
              <motion.div
                key={item.id || idx}
                variants={cardVariants}
                className={cn(
                  "relative flex flex-col transition-all duration-500",
                  layout.borderRadius || "rounded-[32px]",
                  layout.shadow || "shadow-sm",
                  isHighlighted 
                    ? "bg-gradient-to-b from-gold/5 to-gold/[0.02] border-2 border-gold/30 shadow-xl shadow-gold/10 scale-[1.02] md:scale-105 z-10" 
                    : cn(
                        layout.bgType === 'dark' 
                          ? "bg-white/5 border border-white/10" 
                          : "bg-white border border-stone-100 hover:border-gold/20 hover:shadow-xl"
                      ),
                  effects.hoverEffect === 'lift' ? "hover:-translate-y-2" : 
                  effects.hoverEffect === 'scale' ? "hover:scale-[1.03]" : 
                  effects.hoverEffect === 'glow' ? "hover:ring-4 hover:ring-gold/20" : ""
                )}
              >
                {/* Highlighted Badge */}
                {isHighlighted && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20">
                    <span className="inline-flex items-center gap-1.5 px-4 py-1 bg-gold text-olive text-[9px] font-black uppercase tracking-[0.2em] rounded-full shadow-lg shadow-gold/30">
                      <Sparkles className="w-3 h-3" />
                      {content.badge || 'Populaire'}
                    </span>
                  </div>
                )}

                <div className="p-8 md:p-10 flex flex-col h-full">
                  {/* Plan Header */}
                  <div className="text-center space-y-4 mb-8">
                    {/* Icon */}
                    {item.icon && (
                      <motion.div
                        style={{ y: (prefersReducedMotion || effects.parallaxSpeed === 0) ? 0 : parallaxValue }}
                        className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gold/10 text-gold mx-auto"
                      >
                        <Sparkles className="w-7 h-7" />
                      </motion.div>
                    )}

                    {/* Plan Name */}
                    <h3 className={cn(
                      "text-2xl font-serif italic",
                      layout.bgType === 'dark' ? "text-white" : "text-olive"
                    )}>
                      {item.title}
                    </h3>

                    {/* Description */}
                    {item.description && (
                      <p className={cn(
                        "text-sm opacity-50 leading-relaxed font-light max-w-xs mx-auto",
                        layout.bgType === 'dark' ? "text-white/70" : ""
                      )}>
                        {item.description}
                      </p>
                    )}

                    {/* Price */}
                    <div className="pt-4">
                      <span className={cn(
                        "text-5xl md:text-6xl font-serif italic font-bold",
                        layout.bgType === 'dark' ? "text-white" : "text-olive"
                      )}>
                        {item.price || '—'}
                      </span>
                      {(item.currency || item.period) && (
                        <span className={cn(
                          "text-lg ml-1",
                          layout.bgType === 'dark' ? "text-white/50" : "text-olive/40"
                        )}>
                          {item.currency}{item.period}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Divider */}
                  <div className={cn(
                    "w-12 h-px mx-auto mb-8",
                    isHighlighted ? "bg-gold/40" : "bg-stone-200"
                  )} />

                  {/* Features */}
                  <ul className="space-y-4 mb-10 flex-grow">
                    {features.map((feature, fIdx) => (
                      <li 
                        key={fIdx}
                        className="flex items-start gap-3"
                      >
                        <Check className={cn(
                          "w-5 h-5 flex-shrink-0 mt-0.5",
                          isHighlighted ? "text-gold" : "text-emerald-500"
                        )} />
                        <span className={cn(
                          "text-sm leading-relaxed",
                          layout.bgType === 'dark' ? "text-white/70" : "text-olive/60"
                        )}>
                          {typeof feature === 'string' ? feature : ''}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {/* CTA Button */}
                  <div className="mt-auto">
                    <Button
                      onClick={() => item.ctaLink && (window.location.href = item.ctaLink)}
                      className={cn(
                        "w-full text-[11px] font-black uppercase tracking-widest py-6 rounded-2xl transition-all duration-300",
                        isHighlighted 
                          ? "bg-gold text-olive hover:bg-stone-900 hover:text-white shadow-lg shadow-gold/20"
                          : cn(
                              "border-2",
                              layout.bgType === 'dark'
                                ? "border-white/20 text-white hover:bg-white hover:text-stone-900"
                                : "border-stone-200 text-olive hover:bg-olive hover:text-white hover:border-olive"
                            )
                      )}
                    >
                      <span className="flex items-center justify-center gap-2">
                        {item.ctaLabel || 'Choisir'}
                        <ArrowRight className={cn("w-4 h-4", isRTL && "rotate-180")} />
                      </span>
                    </Button>
                  </div>
                </div>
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

export default PricingTiers;
