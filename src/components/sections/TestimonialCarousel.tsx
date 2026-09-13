import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ActiveSection } from '../../types/showcase';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils';
import { Quote, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import { MOTION_EASINGS } from '../../constants/showcase';

const TestimonialCarousel: React.FC<{ section: ActiveSection; isPreview?: boolean }> = ({ section, isPreview }) => {
  const { content, effects, layout, media } = section;
  const { i18n } = useTranslation();
  const prefersReducedMotion = useReducedMotion();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlayPaused, setIsAutoPlayPaused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const isRTL = i18n.language === 'ar';
  const easing = MOTION_EASINGS.includes(effects.easing || '') ? effects.easing : 'easeOut';
  const items = content.items || [];
  
  const visibleCount = Math.min(items.length, layout.columns || 1);
  const maxIndex = Math.max(0, items.length - visibleCount);

  const nextSlide = useCallback(() => {
    setCurrentIndex(prev => (prev >= maxIndex ? (layout.loop ? 0 : prev) : prev + 1));
  }, [maxIndex, layout.loop]);

  const prevSlide = useCallback(() => {
    setCurrentIndex(prev => (prev <= 0 ? (layout.loop ? maxIndex : prev) : prev - 1));
  }, [maxIndex, layout.loop]);

  // Auto-play logic
  useEffect(() => {
    if (media?.autoPlay && !isAutoPlayPaused && !prefersReducedMotion && !isPreview) {
      const timer = setInterval(nextSlide, media.autoPlayDelay || 5000);
      return () => clearInterval(timer);
    }
  }, [media?.autoPlay, media?.autoPlayDelay, isAutoPlayPaused, prefersReducedMotion, nextSlide, isPreview]);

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

  const cardVariants = {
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

  const renderStars = (rating: number = 5) => {
    return (
      <div className="flex gap-1 text-gold">
        {[...Array(5)].map((_, i) => (
          <Star 
            key={i} 
            size={14} 
            fill={i < rating ? "currentColor" : "none"} 
            className={i < rating ? "text-gold" : "text-stone-200"}
          />
        ))}
      </div>
    );
  };

  const gapClass = {
    'none': 'gap-0',
    'small': 'gap-4',
    'standard': 'gap-8',
    'large': 'gap-12'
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
      onMouseEnter={() => setIsAutoPlayPaused(true)}
      onMouseLeave={() => setIsAutoPlayPaused(false)}
    >
      <div className={cn(
        "container mx-auto px-6",
        layout.containerWidth === 'narrow' ? "max-w-4xl" : 
        layout.containerWidth === 'wide' ? "max-w-7xl" : 
        layout.containerWidth === 'full' ? "max-w-none px-4" : "max-w-6xl"
      )}>
        {/* Header */}
        {(content.title || content.subtitle || content.badge) && (
          <div className="mb-16 text-center space-y-4">
            {content.badge && (
              <span className="inline-block px-4 py-1.5 bg-gold/10 border border-gold/20 rounded-full text-[10px] font-black uppercase tracking-[0.2em] text-gold">
                {content.badge}
              </span>
            )}
            {content.title && (
              <h2 className={cn(
                "text-4xl md:text-5xl font-serif italic leading-tight",
                layout.bgType === 'dark' ? "text-white" : "text-olive"
              )}>
                {content.title}
              </h2>
            )}
            {content.subtitle && (
              <p className={cn(
                "text-lg opacity-60 mx-auto max-w-2xl font-light",
                layout.bgType === 'dark' ? "text-white" : "text-olive"
              )}>
                {content.subtitle}
              </p>
            )}
          </div>
        )}

        {/* Carousel Container */}
        <div className="relative">
          <div className="overflow-hidden py-4 -mx-4 px-4">
            <motion.div
              animate={{ 
                x: isRTL 
                  ? `${currentIndex * (100 / visibleCount)}%` 
                  : `-${currentIndex * (100 / visibleCount)}%` 
              }}
              transition={{ 
                type: (effects.transitionType === 'slide' || !effects.transitionType) ? 'spring' : 'tween',
                stiffness: 100, 
                damping: 20, 
                duration: (effects.duration || 800) / 1000,
                ease: easing as any
              }}
              className={cn(
                "flex",
                gapClass
              )}
            >
              {items.map((item, idx) => (
                <motion.div
                  key={item.id || idx}
                  variants={cardVariants}
                  initial={isPreview ? "visible" : "hidden"}
                  whileInView={isPreview ? undefined : "visible"}
                  viewport={{ once: true }}
                  className={cn(
                    "flex-shrink-0 relative group p-8 md:p-10 transition-all duration-500",
                    layout.columns === 1 ? "w-full" : 
                    layout.columns === 2 ? "w-full md:w-[calc(50%-1rem)]" : 
                    "w-full md:w-[calc(50%-1rem)] lg:w-[calc(33.333%-1.5rem)]",
                    layout.borderRadius || "rounded-[40px]",
                    layout.shadow || "shadow-sm hover:shadow-xl",
                    layout.bgType === 'dark' ? "bg-white/5 border border-white/10" : "bg-white border border-stone-100",
                    effects.hoverEffect === 'lift' ? "hover:-translate-y-2" : 
                    effects.hoverEffect === 'scale' ? "hover:scale-105" : 
                    effects.hoverEffect === 'glow' ? "hover:ring-4 hover:ring-gold/20" : ""
                  )}
                >
                  <Quote className="absolute top-8 right-8 text-gold/10 w-16 h-16 pointer-events-none" />
                  
                  <div className="relative z-10 flex flex-col h-full">
                    {/* Rating */}
                    <div className="mb-6">
                      {renderStars(item.rating)}
                    </div>

                    {/* Quote */}
                    <blockquote className="flex-grow mb-8">
                      <p className={cn(
                        "text-lg md:text-xl font-serif italic leading-relaxed",
                        layout.bgType === 'dark' ? "text-white" : "text-olive"
                      )}>
                        "{item.quote || item.text}"
                      </p>
                    </blockquote>

                    {/* Author Info */}
                    <div className="flex items-center gap-4 mt-auto">
                      {(item.avatarUrl || item.imageUrl) ? (
                        <img 
                          src={item.avatarUrl || item.imageUrl} 
                          alt={item.authorName || item.author || ''} 
                          className="w-12 h-12 rounded-full object-cover border-2 border-gold/20"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-gold/10 border-2 border-gold/20 flex items-center justify-center text-gold font-bold text-lg">
                          {(item.authorName || item.author || 'C').charAt(0)}
                        </div>
                      )}
                      <div>
                        <h4 className={cn(
                          "text-sm font-bold uppercase tracking-wider",
                          layout.bgType === 'dark' ? "text-white" : "text-olive"
                        )}>
                          {item.authorName || item.author}
                        </h4>
                        {(item.authorRole || item.role) && (
                          <p className="text-[10px] font-black uppercase tracking-widest text-gold italic">
                            {item.authorRole || item.role}
                          </p>
                        )}
                      </div>
                    </div>

                    {item.badge && (
                      <div className="absolute top-8 left-8">
                        <span className="px-3 py-1 bg-gold/10 text-gold text-[9px] font-black uppercase tracking-widest rounded-full border border-gold/20">
                          {item.badge}
                        </span>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>

          {/* Controls */}
          {items.length > visibleCount && (
            <div className={cn(
              "mt-12 flex items-center justify-center gap-8",
              isRTL ? "flex-row-reverse" : "flex-row"
            )}>
              <div className="flex gap-4">
                <button 
                  onClick={prevSlide}
                  disabled={!layout.loop && currentIndex === 0}
                  className={cn(
                    "w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300",
                    "bg-white border border-stone-100 text-olive hover:bg-gold hover:text-white shadow-sm disabled:opacity-30 disabled:cursor-not-allowed"
                  )}
                  aria-label="Témoignage précédent"
                >
                  <ChevronLeft className={cn("w-6 h-6", isRTL && "rotate-180")} />
                </button>
                <button 
                  onClick={nextSlide}
                  disabled={!layout.loop && currentIndex === maxIndex}
                  className={cn(
                    "w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300",
                    "bg-white border border-stone-100 text-olive hover:bg-gold hover:text-white shadow-sm disabled:opacity-30 disabled:cursor-not-allowed"
                  )}
                  aria-label="Témoignage suivant"
                >
                  <ChevronRight className={cn("w-6 h-6", isRTL && "rotate-180")} />
                </button>
              </div>

              {/* Pagination Dots */}
              <div className="flex gap-2">
                {[...Array(maxIndex + 1)].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentIndex(i)}
                    className={cn(
                      "h-1.5 rounded-full transition-all duration-300",
                      currentIndex === i ? "w-8 bg-gold" : "w-2 bg-stone-200 hover:bg-gold/40"
                    )}
                    aria-label={`Aller au slide ${i + 1}`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default TestimonialCarousel;
