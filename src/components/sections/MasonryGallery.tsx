import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ActiveSection } from '../../types/showcase';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils';
import { X, ChevronLeft, ChevronRight, Maximize2, Play } from 'lucide-react';
import { DEFAULT_MEDIA, MOTION_EASINGS } from '../../constants/showcase';

const MasonryGallery: React.FC<{ section: ActiveSection; isPreview?: boolean }> = ({ section, isPreview }) => {
  const { content, effects, layout } = section;
  const { i18n } = useTranslation();
  const prefersReducedMotion = useReducedMotion();
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
  const [loadedImages, setLoadedImages] = useState<Record<number, boolean>>({});
  const modalVideoRef = useRef<HTMLVideoElement>(null);

  const isRTL = i18n.language === 'ar';
  const easing = MOTION_EASINGS.includes(effects.easing || '') ? effects.easing : 'easeOut';
  const items = content.items || [];

  // Stop video playback and sound completely
  const stopModalVideo = useCallback(() => {
    if (modalVideoRef.current) {
      try {
        modalVideoRef.current.pause();
        modalVideoRef.current.currentTime = 0;
        modalVideoRef.current.removeAttribute('src');
        modalVideoRef.current.load();
      } catch {
        // ignore
      }
    }
  }, []);

  const closeModal = useCallback(() => {
    stopModalVideo();
    setSelectedImageIndex(null);
  }, [stopModalVideo]);

  // Lightbox Navigation with audio cutoff
  const nextImage = useCallback(() => {
    stopModalVideo();
    if (selectedImageIndex === null) return;
    setSelectedImageIndex((selectedImageIndex + 1) % items.length);
  }, [selectedImageIndex, items.length, stopModalVideo]);

  const prevImage = useCallback(() => {
    stopModalVideo();
    if (selectedImageIndex === null) return;
    setSelectedImageIndex((selectedImageIndex - 1 + items.length) % items.length);
  }, [selectedImageIndex, items.length, stopModalVideo]);

  // Keyboard events for Lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedImageIndex === null || isPreview) return;
      if (e.key === 'Escape') closeModal();
      if (e.key === 'ArrowRight') isRTL ? prevImage() : nextImage();
      if (e.key === 'ArrowLeft') isRTL ? nextImage() : prevImage();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedImageIndex, nextImage, prevImage, closeModal, isRTL, isPreview]);

  // Clean up any playing video when component unmounts
  useEffect(() => {
    return () => {
      stopModalVideo();
    };
  }, [stopModalVideo]);

  // Prevent scroll when lightbox is open
  useEffect(() => {
    if (selectedImageIndex !== null && !isPreview) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [selectedImageIndex, isPreview]);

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

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.9, y: 30 },
    visible: { 
      opacity: 1, 
      scale: 1, 
      y: 0,
      transition: { 
        duration: (effects.duration || 800) / 1000,
        ease: easing as any
      }
    }
  };

  const finalItemVariants = (prefersReducedMotion || effects.fallbackReducedMotion)
    ? { ...itemVariants, hidden: { opacity: 0, scale: 1, y: 0 } }
    : itemVariants;

  const getColClass = () => {
    const cols = layout.columns || 4;
    return {
      1: 'columns-1',
      2: 'columns-1 sm:columns-2',
      3: 'columns-1 sm:columns-2 md:columns-3',
      4: 'columns-1 sm:columns-2 md:columns-3 lg:columns-4'
    }[cols as 1|2|3|4] || 'columns-1 sm:columns-2 md:columns-3 lg:columns-4';
  };

  const gapClass = {
    'none': 'gap-0',
    'small': 'gap-2 md:gap-4',
    'standard': 'gap-4 md:gap-6',
    'large': 'gap-6 md:gap-10'
  }[layout.spacing || 'standard'];

  return (
    <section 
      className={cn(
        "py-24 relative overflow-hidden",
        layout.bgType === 'dark' ? "bg-stone-900" : "bg-stone-50"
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
          <div className="mb-16 text-center space-y-4">
            {content.badge && (
              <span className="inline-block px-4 py-1.5 bg-gold/10 border border-gold/20 rounded-full text-[10px] font-black uppercase tracking-[0.2em] text-gold">
                {content.badge}
              </span>
            )}
            {content.title && (
              <h2 className={cn(
                "text-4xl md:text-5xl font-serif italic text-olive leading-tight",
                layout.bgType === 'dark' ? "text-white" : "text-olive"
              )}>
                {content.title}
              </h2>
            )}
            {content.subtitle && (
              <p className={cn(
                "text-lg opacity-60 mx-auto max-w-2xl",
                layout.bgType === 'dark' ? "text-white" : "text-olive"
              )}>
                {content.subtitle}
              </p>
            )}
          </div>
        )}

        {/* Masonry Grid */}
        {items.filter(item => item.imageUrl).length > 0 ? (
          <motion.div
            variants={containerVariants}
            initial={isPreview ? "visible" : "hidden"}
            whileInView={isPreview ? undefined : "visible"}
            viewport={{ once: true, margin: "-50px" }}
            className={cn(
              "w-full",
              getColClass(),
              gapClass
            )}
          >
            {items.filter(item => item.imageUrl).map((item, idx) => (
              <motion.div
                key={item.imageUrl || idx}
                variants={finalItemVariants}
                className="break-inside-avoid mb-4 md:mb-6"
              >
                <div 
                  className={cn(
                    "relative group cursor-pointer overflow-hidden bg-stone-200",
                    layout.borderRadius || "rounded-3xl",
                    layout.shadow || "shadow-md hover:shadow-xl transition-all duration-500",
                    !loadedImages[idx] && "animate-pulse"
                  )}
                  onClick={() => setSelectedImageIndex(idx)}
                >
                  {item.type === 'video' || (item.imageUrl && item.imageUrl.startsWith('blob:') && item.imageUrl.includes('video')) ? (
                    <div className="relative w-full h-full">
                      <video
                        key={item.imageUrl}
                        src={item.imageUrl}
                        className={cn(
                          "w-full h-auto object-cover transition-all duration-700 block",
                          effects.hoverEffect === 'scale' ? "group-hover:scale-110" : "",
                          effects.hoverEffect === 'lift' ? "group-hover:-translate-y-1" : ""
                        )}
                        onLoadedData={() => setLoadedImages(prev => ({ ...prev, [idx]: true }))}
                        autoPlay
                        muted
                        loop
                        playsInline
                      />
                      <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white border border-white/20 text-[10px] font-bold group-hover:scale-105 transition-transform shadow-md">
                        <Play className="w-3 h-3 fill-white text-white" />
                        <span>Vidéo</span>
                      </div>
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                        <div className="w-12 h-12 rounded-full bg-black/60 backdrop-blur-md border border-white/30 flex items-center justify-center text-white shadow-xl">
                          <Play className="w-5 h-5 fill-white ml-0.5" />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <img
                      key={item.imageUrl}
                      src={item.imageUrl}
                      alt={item.caption || `Gallery image ${idx}`}
                      onLoad={() => setLoadedImages(prev => ({ ...prev, [idx]: true }))}
                      className={cn(
                        "w-full h-auto object-cover transition-all duration-700 block",
                        effects.hoverEffect === 'scale' ? "group-hover:scale-110" : "",
                        effects.hoverEffect === 'lift' ? "group-hover:-translate-y-1" : ""
                      )}
                      loading={idx < 4 ? "eager" : "lazy"}
                      decoding="async"
                    />
                  )}
                  
                  {/* Overlay & Caption */}
                  <div className={cn(
                    "absolute inset-0 bg-stone-900/40 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex flex-col justify-end p-6",
                    effects.hoverEffect === 'glow' ? "ring-inset ring-2 ring-gold/20" : ""
                  )}>
                    <motion.div 
                      initial={{ y: 20, opacity: 0 }}
                      whileHover={{ y: 0, opacity: 1 }}
                      className="space-y-1"
                    >
                      {item.caption && (
                        <p className="text-white text-sm font-bold leading-tight line-clamp-2">
                          {item.caption}
                        </p>
                      )}
                      {item.credit && (
                        <p className="text-white/60 text-[10px] uppercase tracking-widest font-black">
                          {item.credit}
                        </p>
                      )}
                      <div className="pt-2">
                        <div className="w-8 h-8 rounded-full bg-gold/20 backdrop-blur-md flex items-center justify-center text-white">
                          <Maximize2 size={14} />
                        </div>
                      </div>
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <div className="text-center py-20 border-2 border-dashed border-stone-200 rounded-[40px]">
             <p className="text-olive/40 font-black uppercase tracking-widest text-sm">
                Aucune image disponible dans cette galerie
             </p>
          </div>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {selectedImageIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-stone-950/95 backdrop-blur-xl p-4 md:p-10"
            role="dialog"
            aria-modal="true"
            onClick={closeModal}
          >
            {/* Close Button */}
            <button 
              className="absolute top-8 right-8 z-[110] w-12 h-12 rounded-full bg-white/10 hover:bg-white text-white hover:text-olive flex items-center justify-center transition-all duration-300"
              onClick={(e) => { e.stopPropagation(); closeModal(); }}
            >
              <X size={24} />
            </button>

            {/* Navigation Arrows */}
            {items.length > 1 && (
              <>
                <button 
                  className={cn(
                    "absolute top-1/2 -translate-y-1/2 z-[110] w-14 h-14 rounded-full bg-white/5 hover:bg-white text-white hover:text-olive flex items-center justify-center transition-all duration-300",
                    isRTL ? "right-8 md:right-12" : "left-8 md:left-12"
                  )}
                  onClick={(e) => { e.stopPropagation(); isRTL ? nextImage() : prevImage(); }}
                >
                  <ChevronLeft size={32} className={isRTL ? "rotate-180" : ""} />
                </button>
                <button 
                  className={cn(
                    "absolute top-1/2 -translate-y-1/2 z-[110] w-14 h-14 rounded-full bg-white/5 hover:bg-white text-white hover:text-olive flex items-center justify-center transition-all duration-300",
                    isRTL ? "left-8 md:left-12" : "right-8 md:right-12"
                  )}
                  onClick={(e) => { e.stopPropagation(); isRTL ? prevImage() : nextImage(); }}
                >
                  <ChevronRight size={32} className={isRTL ? "rotate-180" : ""} />
                </button>
              </>
            )}

            {/* Selected Image */}
            <motion.div
              layoutId={`gallery-item-${selectedImageIndex}`}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative max-w-full max-h-full flex flex-col items-center"
              onClick={(e) => e.stopPropagation()}
            >
              {items[selectedImageIndex].type === 'video' || (items[selectedImageIndex].imageUrl && items[selectedImageIndex].imageUrl.includes('video')) ? (
                <video
                  ref={modalVideoRef}
                  key={items[selectedImageIndex].imageUrl}
                  src={items[selectedImageIndex].imageUrl}
                  className="max-w-full max-h-[85vh] object-contain rounded-2xl shadow-2xl"
                  controls
                  autoPlay
                  playsInline
                />
              ) : (
                <img
                  src={items[selectedImageIndex].imageUrl}
                  alt={items[selectedImageIndex].caption || "Lightbox image"}
                  className="max-w-full max-h-[85vh] object-contain rounded-2xl shadow-2xl"
                />
              )}
              
              <div className="mt-8 text-center space-y-2 max-w-2xl px-4">
                {items[selectedImageIndex].caption && (
                  <h4 className="text-white text-lg md:text-xl font-serif italic">
                    {items[selectedImageIndex].caption}
                  </h4>
                )}
                {items[selectedImageIndex].credit && (
                  <p className="text-white/40 text-[10px] font-black uppercase tracking-widest">
                    Crédit : {items[selectedImageIndex].credit}
                  </p>
                )}
                <div className="pt-2 text-white/20 text-[9px] font-bold uppercase tracking-tighter">
                  {selectedImageIndex + 1} / {items.length}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default MasonryGallery;
