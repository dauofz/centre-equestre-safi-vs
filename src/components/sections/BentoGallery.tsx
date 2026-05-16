import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { Plus } from 'lucide-react';
import { Reveal } from '../ui/Reveal';
import { UniversalMedia } from '../ui/UniversalMedia';
import { getTranslatedConfig } from '../../lib/utils';
import { useData } from '../../context/DataContext';

interface BentoGalleryProps {
  setZoomedImage: (img: string | null) => void;
  setIsHovering: (hover: boolean) => void;
}

export const BentoGallery: React.FC<BentoGalleryProps> = ({ setZoomedImage, setIsHovering }) => {
  const { t, i18n } = useTranslation();
  const { vitrineConfig } = useData();
  const [facilityImageIdx, setFacilityImageIdx] = useState(0);

  const facilityImages = [
    vitrineConfig?.facility1Image || "https://picsum.photos/seed/arena-lg/1600/900",
    vitrineConfig?.facility2Image || "https://picsum.photos/seed/stable-lg/1600/900",
    vitrineConfig?.facility3Image || "https://picsum.photos/seed/paddock-lg/1600/900"
  ];

  const handleNextFacilityImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFacilityImageIdx((prev) => (prev + 1) % facilityImages.length);
  };

  const t_config = (key: string, defaultValue?: string) => 
    getTranslatedConfig(vitrineConfig, key, i18n.language, defaultValue);

  return (
    <section id="horses-showcase" className="bg-sand/30 py-64 rounded-[120px] md:rounded-[240px] relative overflow-hidden">
      <div className="absolute top-0 right-0 w-1/3 h-full bg-cream skew-x-12 translate-x-1/2 opacity-50" />
      <div className="container mx-auto px-6 relative z-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-12 mb-32">
          <div className="max-w-2xl">
            <span className="label-text">{t('facilitiesLabel')}</span>
            <h2 className="text-[clamp(1.3rem,4vw,2.4rem)] font-serif italic tracking-tighter leading-tight mix-blend-multiply break-words max-w-full">
              {t_config('facilitiesTitle', t('facilitiesLabel'))}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-[clamp(1rem,3vw,3rem)]">
          <div className="md:col-span-8">
            <Reveal>
              <div 
                onMouseEnter={() => setIsHovering(true)}
                onMouseLeave={() => setIsHovering(false)}
                onClick={() => setZoomedImage(facilityImages[facilityImageIdx])}
                className="group relative aspect-[16/9] rounded-[clamp(2rem,6vw,5rem)] overflow-hidden shadow-2xl cursor-zoom-in active:scale-[0.99] transition-transform"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={facilityImageIdx}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.8 }}
                    className="w-full h-full"
                  >
                    <UniversalMedia 
                      src={facilityImages[facilityImageIdx]} 
                      className="w-full h-full" 
                      fit="smart"
                      playbackSpeed={vitrineConfig?.[`facility${facilityImageIdx + 1}Speed`] || 1}
                    />
                  </motion.div>
                </AnimatePresence>

                <div className="absolute inset-0 bg-olive/40 mix-blend-multiply group-hover:opacity-0 transition-opacity duration-1000" />
                <div className="absolute inset-0 bg-gradient-to-t from-olive/90 via-transparent to-transparent opacity-60" />
                <div className="absolute bottom-[clamp(1rem,4vw,4rem)] left-[clamp(1rem,4vw,4rem)] right-[clamp(1rem,4vw,4rem)] flex justify-between items-end">
                  <div className="text-cream max-w-sm">
                    <span className="label-text !text-gold/80 mb-4 block">{t('facility1Label')}</span>
                    <h3 className="text-[clamp(1rem,2.5vw,1.5rem)] font-serif italic mb-6 leading-tight break-words max-w-full">{t_config('facility1Title', 'Installation Principal')}</h3>
                    <p className="text-[clamp(0.875rem,1.8vw,1.125rem)] text-cream/60 opacity-0 group-hover:opacity-100 transition-opacity duration-700 break-words leading-relaxed">{t_config('facility1Desc')}</p>
                  </div>
                  <button 
                    onClick={handleNextFacilityImage}
                    className="w-[clamp(3.5rem,6vw,5rem)] h-[clamp(3.5rem,6vw,5rem)] rounded-full border border-white/20 flex items-center justify-center bg-white/5 hover:bg-gold hover:border-gold transition-all duration-500 active:scale-90 z-20 group"
                  >
                    <Plus className="w-8 h-8 text-white group-hover:rotate-90 transition-transform duration-500" />
                  </button>
                </div>
              </div>
            </Reveal>
          </div>

          <div className="md:col-span-4 flex flex-col gap-[clamp(1rem,3vw,3rem)]">
            <Reveal delay={0.2}>
              <div 
                onClick={() => setZoomedImage(vitrineConfig?.facility2Image || "https://picsum.photos/seed/stable-sm/800/1000")}
                className="flex-1 group relative rounded-[clamp(2rem,6vw,3.75rem)] overflow-hidden shadow-xl cursor-zoom-in"
              >
                <UniversalMedia 
                  src={vitrineConfig?.facility2Image || "https://picsum.photos/seed/stable-sm/800/1000"} 
                  className="w-full h-full group-hover:scale-110 transition-transform duration-[3s]" 
                  fit="smart"
                  playbackSpeed={vitrineConfig?.facility2Speed || 1}
                />
                <div className="absolute inset-0 bg-olive/20 group-hover:bg-transparent transition-colors duration-700" />
                <div className="absolute bottom-[clamp(1rem,2vw,2.5rem)] left-[clamp(1rem,2vw,2.5rem)] text-white">
                  <h3 className="text-[clamp(1rem,2.5vw,1.5rem)] font-serif italic tracking-tighter leading-tight break-words max-w-full">{t_config('facility2Title', 'Installation 2')}</h3>
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.4}>
              <div 
                onClick={() => setZoomedImage(vitrineConfig?.facility3Image || "https://picsum.photos/seed/club-sm/800/1000")}
                className="flex-1 group relative rounded-[clamp(2rem,6vw,3.75rem)] overflow-hidden shadow-xl cursor-zoom-in"
              >
                <UniversalMedia 
                  src={vitrineConfig?.facility3Image || "https://picsum.photos/seed/club-sm/800/1000"} 
                  className="w-full h-full group-hover:scale-110 transition-transform duration-[3s]" 
                  fit="smart"
                  playbackSpeed={vitrineConfig?.facility3Speed || 1}
                />
                <div className="absolute inset-0 bg-olive/20 group-hover:bg-transparent transition-colors duration-700" />
                <div className="absolute bottom-[clamp(1rem,2vw,2.5rem)] left-[clamp(1rem,2vw,2.5rem)] text-white">
                  <h3 className="text-[clamp(1rem,2.5vw,1.5rem)] font-serif italic tracking-tighter leading-tight break-words max-w-full">{t_config('facility3Title', 'Installation 3')}</h3>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
};
