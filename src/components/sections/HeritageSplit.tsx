import React, { useRef, useState, useCallback, useEffect } from 'react';
import { ActiveSection, MultilingualContent } from '../../types/showcase';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { Button } from '../ui/Button';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils';
import { DEFAULT_MEDIA, MOTION_EASINGS } from '../../constants/showcase';
import * as LucideIcons from 'lucide-react';

const HeritageSplit: React.FC<{ section: ActiveSection; isPreview?: boolean }> = ({ section, isPreview }) => {
  const { content, media, effects, layout } = section;
  const { i18n } = useTranslation();
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const [errorCount, setErrorCount] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  const toggleSound = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (videoRef.current) {
        videoRef.current.muted = next;
        videoRef.current.volume = next ? 0 : 1;
      }
      return next;
    });
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (videoRef.current) {
        try {
          videoRef.current.pause();
          videoRef.current.muted = true;
          videoRef.current.currentTime = 0;
        } catch {
          // ignore
        }
      }
    };
  }, []);

  // Parallax logic for image
  const { scrollYProgress } = useScroll({
    target: isPreview ? undefined : containerRef,
    offset: ["start end", "end start"]
  });

  const parallaxSpeed = effects.parallaxSpeed ?? 0.3;
  const imageX = useTransform(scrollYProgress, [0, 1], [-50 * parallaxSpeed, 50 * parallaxSpeed]);

  const resolve = (obj?: MultilingualContent | string) => {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    const lang = (i18n.language || 'fr') as keyof MultilingualContent;
    return obj[lang] || obj['fr'] || '';
  };

  const handleNavigate = (link?: string) => {
    if (!link) return;
    if (link.startsWith('http')) {
      window.open(link, '_blank', 'noopener,noreferrer');
    } else {
      window.location.href = link;
    }
  };

  const handleMediaError = () => {
    setErrorCount(prev => prev + 1);
    console.error('Media load error in HeritageSplit');
  };

  const isRTL = i18n.language === 'ar';
  const easing = MOTION_EASINGS.includes(effects.easing || '') ? effects.easing : 'easeOut';

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: (effects.staggerDelay || 150) / 1000,
        delayChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.95, y: 20 },
    visible: { 
      opacity: 1, 
      scale: 1,
      y: 0,
      transition: { 
        type: ((prefersReducedMotion || effects.fallbackReducedMotion) ? "tween" : "spring") as "tween" | "spring",
        stiffness: 100,
        damping: 20
      }
    }
  };

  const finalItemVariants = (prefersReducedMotion || effects.fallbackReducedMotion) 
    ? { ...itemVariants, hidden: { opacity: 0, y: 0, scale: 1 }, visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.4 } } }
    : itemVariants;

  const renderIcon = (iconName?: string) => {
    if (!iconName) return null;
    const Icon = (LucideIcons as any)[iconName];
    return Icon ? <Icon className="w-5 h-5 md:w-6 md:h-6" /> : null;
  };

  const imagePos = layout.imagePosition || 'left';
  const aspectClass = {
    'square': 'aspect-square',
    '4/5': 'aspect-[4/5]',
    '3/4': 'aspect-[3/4]',
    '16/9': 'aspect-video'
  }[media?.aspectRatio || 'standard'] || 'aspect-[4/5]';

  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <section 
      ref={containerRef}
      className={cn(
        "relative py-16 md:py-32 overflow-hidden",
        layout.bgType === 'dark' ? "bg-stone-950" : "bg-white"
      )}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className={cn(
        "container mx-auto px-6",
        layout.containerWidth === 'narrow' ? "max-w-4xl" : 
        layout.containerWidth === 'wide' ? "max-w-7xl" : 
        layout.containerWidth === 'full' ? "max-w-none px-0" : "max-w-6xl"
      )}>
        <div className={cn(
          "grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-24 lg:gap-32 items-center",
          imagePos === 'right' ? "md:flex-row-reverse" : ""
        )}>
          {/* Image Column */}
          <motion.div 
            initial={isPreview ? { opacity: 1, x: 0 } : { opacity: 0, x: imagePos === 'left' ? -30 : 30 }}
            whileInView={isPreview ? undefined : { opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ type: "spring", stiffness: 50, damping: 20 }}
            className={cn(
              "relative overflow-hidden group bg-stone-100",
              layout.mobileImageFirst ? "order-first" : "md:order-none",
              imagePos === 'right' ? "md:order-last" : "md:order-first",
              layout.borderRadius || "rounded-[32px] md:rounded-[60px]",
              layout.shadow || "shadow-2xl shadow-olive/10"
            )}
          >
            {/* Skeleton Shimmer */}
            {!isLoaded && (
               <div className="absolute inset-0 z-0 bg-stone-100 bg-gradient-to-r from-stone-100 via-stone-200 to-stone-100 bg-[length:200%_100%] animate-shimmer" />
            )}

            <motion.div
              style={{ x: (prefersReducedMotion || effects.fallbackReducedMotion) ? 0 : imageX }}
              className={cn("relative overflow-hidden flex items-center justify-center", aspectClass, "bg-stone-100")}
            >
              {(() => {
                const fitMode = media?.fit || 'cover';
                const positionClass = 
                  media?.position === 'top' ? 'object-top' :
                  media?.position === 'bottom' ? 'object-bottom' :
                  media?.position === 'left' ? 'object-left' :
                  media?.position === 'right' ? 'object-right' : 'object-center';

                if (media?.type === 'video' && media?.url) {
                  return (
                    <div className="relative w-full h-full group overflow-hidden">
                      <video
                        ref={videoRef}
                        key={media.url}
                        src={media.url}
                        autoPlay
                        muted={isMuted}
                        loop
                        playsInline
                        onLoadedData={() => setIsLoaded(true)}
                        className={cn(
                          "w-full h-full transition-all duration-1000 ease-out",
                          fitMode === 'contain' ? "object-contain" : "object-cover",
                          positionClass,
                          isLoaded ? "opacity-100 scale-100" : "opacity-0 scale-110"
                        )}
                      />
                      {/* Sound toggle button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSound();
                        }}
                        className="absolute bottom-4 right-4 z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/70 hover:bg-black/90 backdrop-blur-md border border-white/20 hover:border-gold text-white text-xs font-semibold tracking-wider transition-all duration-300 shadow-lg cursor-pointer"
                        title={isMuted ? "Activer le son" : "Couper le son"}
                        aria-label={isMuted ? "Activer le son" : "Couper le son"}
                      >
                        {isMuted ? (
                          <>
                            <LucideIcons.VolumeX className="w-3.5 h-3.5 text-white/80" />
                            <span className="text-[11px]">Activer le son</span>
                          </>
                        ) : (
                          <>
                            <LucideIcons.Volume2 className="w-3.5 h-3.5 text-gold animate-pulse" />
                            <span className="text-[11px] text-gold">Son activé</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                }

                if (media?.url) {
                  const mediaSrc = errorCount > 0 ? (DEFAULT_MEDIA.heroPlaceholder || undefined) : media.url;
                  return (
                    <>
                      {/* Blurred background layer only for smart fit or contain */}
                      {(fitMode === 'smart' || fitMode === 'contain') && (
                        <img
                          src={mediaSrc}
                          aria-hidden="true"
                          className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-25 scale-110 transition-opacity duration-500"
                        />
                      )}
                      {/* Main image - adapts to container surface based on fitMode (default: cover) */}
                      <img
                        key={media.url}
                        src={mediaSrc}
                        alt={resolve(media?.alt)}
                        onLoad={() => setIsLoaded(true)}
                        className={cn(
                          "transition-all duration-1000 ease-out",
                          fitMode === 'cover' 
                            ? "w-full h-full object-cover z-10" 
                            : "relative max-w-full max-h-full object-contain z-10",
                          positionClass,
                          isLoaded ? "opacity-100 scale-100" : "opacity-0 scale-110",
                          effects.hoverEffect === 'scale' ? "group-hover:scale-105" : ""
                        )}
                        onError={handleMediaError}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                      />
                    </>
                  );
                }

                return (
                  <div className="flex flex-col items-center justify-center p-12 text-stone-300">
                    <LucideIcons.Image className="w-16 h-16 mb-2 opacity-50" />
                    <span className="text-xs uppercase tracking-widest font-black opacity-60">Aucun média</span>
                  </div>
                );
              })()}
            </motion.div>
            
            {media?.credit && (
              <div className="absolute bottom-6 end-6 text-[8px] font-black uppercase tracking-[0.2em] text-white/50 backdrop-blur-md px-3 py-1.5 rounded-full bg-black/20">
                {resolve(media.credit)}
              </div>
            )}
            
            {effects.hoverEffect === 'glow' && (
              <div className="absolute inset-0 opacity-0 group-hover:opacity-10 bg-gold transition-opacity duration-700 pointer-events-none" />
            )}
          </motion.div>

          {/* Text Column */}
          <motion.div
            variants={containerVariants}
            initial={isPreview ? "visible" : "hidden"}
            whileInView={isPreview ? undefined : "visible"}
            viewport={{ once: true, margin: "-50px" }}
            className="space-y-10 md:space-y-12"
          >
            <div className="space-y-6 md:space-y-8">
              {content.badge && (
                <motion.span 
                  variants={finalItemVariants}
                  className="inline-block px-4 py-1.5 bg-gold/10 border border-gold/20 rounded-full text-[9px] md:text-[10px] font-black uppercase tracking-[0.3em] text-gold"
                >
                  {content.badge}
                </motion.span>
              )}
              
              <motion.h2 
                variants={finalItemVariants}
                className={cn(
                  "text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-serif italic leading-[1.1] tracking-tight",
                  layout.bgType === 'dark' ? "text-white" : "text-olive"
                )}
              >
                {content.title}
              </motion.h2>
              
              {content.subtitle && (
                <motion.p 
                  variants={finalItemVariants}
                  className="text-sm md:text-lg text-gold font-bold tracking-[0.1em] uppercase"
                >
                  {content.subtitle}
                </motion.p>
              )}

              {content.body && (
                <motion.div 
                  variants={finalItemVariants}
                  className={cn(
                    "text-sm md:text-base leading-relaxed space-y-4 md:leading-loose",
                    layout.bgType === 'dark' ? "text-white/40" : "text-olive/60"
                  )}
                  dangerouslySetInnerHTML={{ __html: content.body }}
                />
              )}
            </div>

            {/* Features/Items List */}
            {content.items && content.items.length > 0 && (
              <motion.div 
                variants={finalItemVariants}
                className="grid grid-cols-1 gap-6 md:gap-8 pt-4"
              >
                {content.items.map((item, idx) => (
                  <div key={idx} className="flex gap-5 md:gap-6 items-start group">
                    <div className="flex-shrink-0 w-12 h-12 bg-gold/5 rounded-2xl flex items-center justify-center text-gold group-hover:bg-gold group-hover:text-white group-hover:rotate-12 transition-all duration-500 shadow-sm border border-gold/10">
                      {renderIcon(item.icon) || <LucideIcons.Check className="w-6 h-6" />}
                    </div>
                    <div className="space-y-2">
                      <h4 className={cn(
                        "text-sm font-black uppercase tracking-wider",
                        layout.bgType === 'dark' ? "text-white" : "text-olive"
                      )}>
                        {item.title}
                      </h4>
                      {item.description && (
                        <p className={cn(
                          "text-xs md:text-sm leading-relaxed",
                          layout.bgType === 'dark' ? "text-white/30" : "text-olive/50"
                        )}>
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </motion.div>
            )}

            {/* CTAs */}
            <motion.div 
              variants={finalItemVariants}
              className="flex flex-wrap items-center gap-6 pt-6"
            >
              {content.ctaLabel && (
                <Button 
                  onClick={() => handleNavigate(content.ctaLink)}
                  size="lg"
                  className={cn(
                    "bg-gold text-olive hover:bg-olive hover:text-gold transition-all text-[11px] font-black uppercase tracking-[0.2em] px-10 md:px-12 py-5 md:py-6 rounded-full shadow-xl border-none active:scale-95",
                    effects.hoverEffect === 'lift' ? "hover:-translate-y-2" : ""
                  )}
                >
                  {content.ctaLabel}
                </Button>
              )}
              {content.cta2Label && (
                <Button 
                  variant="outline"
                  onClick={() => handleNavigate(content.cta2Link)}
                  size="lg"
                  className={cn(
                    "border-gold text-gold hover:bg-gold hover:text-white transition-all text-[11px] font-black uppercase tracking-[0.2em] px-10 md:px-12 py-5 md:py-6 rounded-full active:scale-95",
                    effects.hoverEffect === 'lift' ? "hover:-translate-y-2" : ""
                  )}
                >
                  {content.cta2Label}
                </Button>
              )}
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default HeritageSplit;
