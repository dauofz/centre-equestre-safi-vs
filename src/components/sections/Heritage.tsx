import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { ChevronRight } from 'lucide-react';
import { Button } from '../ui/Button';
import { Reveal } from '../ui/Reveal';
import { UniversalMedia } from '../ui/UniversalMedia';
import { getTranslatedConfig } from '../../lib/utils';
import { useData } from '../../context/DataContext';

interface HeritageProps {
  setZoomedImage: (img: string | null) => void;
  setIsHovering: (hover: boolean) => void;
}

export const Heritage: React.FC<HeritageProps> = ({ setZoomedImage, setIsHovering }) => {
  const { t, i18n } = useTranslation();
  const { vitrineConfig } = useData();

  const t_config = (key: string, defaultValue?: string) => 
    getTranslatedConfig(vitrineConfig, key, i18n.language, defaultValue);

  const heritageImage1 = vitrineConfig?.heritageImage1 || 'https://picsum.photos/seed/safi-heritage-1/1200/900';
  const heritageImage2 = vitrineConfig?.heritageImage2 || 'https://picsum.photos/seed/safi-heritage-2/800/800';

  return (
    <section id="heritage" className="container mx-auto px-6">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
        <div className="md:col-span-5 relative order-2 md:order-1">
          <Reveal>
            <div className="space-y-12">
              <div className="space-y-6">
                <span className="label-text">{t('heritageLabel')}</span>
                <h2 className="text-[clamp(1.3rem,4vw,2.4rem)] font-serif italic mix-blend-multiply tracking-[-0.06em] leading-tight break-words max-w-full">
                  {t_config('heritageTitle', t('heritageTitle'))}
                </h2>
              </div>
              <p className="text-[clamp(0.875rem,1.8vw,1.125rem)] text-stone-600 font-serif italic py-4 leading-relaxed break-words max-w-full">
                {t_config('heritageQuote', t('heritageQuote'))}
              </p>
              <p className="text-[clamp(0.875rem,1.8vw,1.125rem)] text-stone-600 leading-relaxed break-words max-w-full">
                {t_config('heritageDesc', t('heritageDesc'))}
              </p>
              <Button 
                variant="outline" 
                onClick={() => document.getElementById('horses-showcase')?.scrollIntoView({ behavior: 'smooth' })}
                className="group px-[clamp(1rem,3vw,2rem)] py-[clamp(0.75rem,2vw,1.25rem)] btn-text rounded-full border-olive/20 text-olive hover:bg-olive hover:text-white transition-all duration-500 active:scale-95 flex items-center gap-2"
              >
                {t('seeMore')}
                <ChevronRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
              </Button>
            </div>
          </Reveal>
        </div>

        <div className="md:col-span-7 relative order-1 md:order-2">
          <div className="grid grid-cols-12 gap-6 relative">
            <div className="col-span-12 relative z-10">
              <Reveal delay={0.2}>
                <div 
                  onMouseEnter={() => setIsHovering(true)}
                  onMouseLeave={() => setIsHovering(false)}
                  onClick={() => setZoomedImage(heritageImage1)}
                  className="aspect-[4/3] rounded-[100px] overflow-hidden shadow-2xl skew-y-1 group cursor-zoom-in"
                >
                  <UniversalMedia 
                    src={heritageImage1} 
                    className="w-full h-full object-cover scale-110 group-hover:scale-125 transition-transform duration-[5s]" 
                    playbackSpeed={vitrineConfig?.heritageVideoSpeed1 || 1}
                  />
                </div>
              </Reveal>
            </div>
            <div className="col-span-6 -mt-32 relative z-20">
              <Reveal delay={0.4}>
                <div 
                  onMouseEnter={() => setIsHovering(true)}
                  onMouseLeave={() => setIsHovering(false)}
                  onClick={() => setZoomedImage(heritageImage2)}
                  className="aspect-square rounded-[60px] overflow-hidden shadow-3xl border-8 border-cream group cursor-zoom-in"
                >
                  <UniversalMedia 
                    src={heritageImage2} 
                    className="w-full h-full object-cover group-hover:scale-125 transition-transform duration-[5s]" 
                    playbackSpeed={vitrineConfig?.heritageVideoSpeed2 || 1}
                  />
                </div>
              </Reveal>
            </div>
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="absolute -right-12 top-1/2 -translate-y-1/2 w-56 h-56 glass-blur rounded-full flex flex-col items-center justify-center text-center p-6 shadow-2xl z-30"
            >
              <span className="text-5xl font-serif italic text-olive leading-none">25+</span>
              <span className="text-[8px] uppercase font-black tracking-[0.3em] text-gold mt-2">{t('heritageYears')}</span>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};
