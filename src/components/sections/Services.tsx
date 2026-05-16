import React from 'react';
import { useTranslation } from 'react-i18next';
import { Reveal } from '../ui/Reveal';
import { UniversalMedia } from '../ui/UniversalMedia';
import { getTranslatedConfig } from '../../lib/utils';
import { useData } from '../../context/DataContext';

interface ServicesProps {
  onZoomImage?: (img: string | null) => void;
}

export const Services: React.FC<ServicesProps> = ({ onZoomImage }) => {
  const { t, i18n } = useTranslation();
  const { vitrineConfig } = useData();

  const t_config = (key: string, defaultValue?: string) => 
    getTranslatedConfig(vitrineConfig, key, i18n.language, defaultValue);

  return (
    <section id="services" className="py-32 bg-olive text-cream rounded-[120px] md:rounded-[240px]">
      <div className="container mx-auto px-6">
        <Reveal>
          <span className="label-text opacity-60">{t('servicesLabel')}</span>
          <h2 className="text-[clamp(1.3rem,4vw,2.4rem)] font-serif italic tracking-tighter leading-tight mb-12 sm:mb-20 break-words max-w-full">
            {t_config('servicesTitle', t('servicesLabel'))}
          </h2>
        </Reveal>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[1, 2, 3, 4].map((i) => (
              vitrineConfig?.[`showService${i}`] !== false && (
                <Reveal key={i} delay={i * 0.1}>
                  <div 
                    onClick={() => {
                      const imgSrc = vitrineConfig?.[`service${i}Image`] || [
                        "https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?auto=format&fit=crop&q=80",
                        "https://images.unsplash.com/photo-1598974357801-cbca100e65d3?auto=format&fit=crop&q=80",
                        "https://images.unsplash.com/photo-1551884831-bbf3cdc6469e?auto=format&fit=crop&q=80",
                        "https://images.unsplash.com/photo-1553284965-22684879201f?auto=format&fit=crop&q=80"
                      ][i-1];
                      onZoomImage?.(imgSrc);
                    }}
                    className="group relative aspect-[16/11] sm:aspect-video rounded-[40px] md:rounded-[60px] overflow-hidden border border-white/5 cursor-zoom-in bg-stone-900/10 shadow-2xl"
                  >
                    <UniversalMedia 
                      src={vitrineConfig?.[`service${i}Image`] || [
                        "https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?auto=format&fit=crop&q=80",
                        "https://images.unsplash.com/photo-1598974357801-cbca100e65d3?auto=format&fit=crop&q=80",
                        "https://images.unsplash.com/photo-1551884831-bbf3cdc6469e?auto=format&fit=crop&q=80",
                        "https://images.unsplash.com/photo-1553284965-22684879201f?auto=format&fit=crop&q=80"
                      ][i-1]} 
                      className="w-full h-full grayscale transition-all duration-1000 group-hover:scale-110 group-hover:grayscale-0" 
                      fit="smart"
                      playbackSpeed={vitrineConfig?.[`service${i}Speed`] || 1}
                    />
                   <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent p-[clamp(1.5rem,4vw,3.5rem)] flex flex-col justify-end">
                       <h3 className="text-[clamp(1.1rem,2.8vw,1.8rem)] font-serif italic text-white mb-2 break-words max-w-full drop-shadow-sm">
                         {t_config(`service${i}Title`, [
                           "Écurie de Propriétaires",
                           "École d'Équitation",
                           "Poney Club & Initiation",
                           "Stages & Compétition"
                         ][i-1])}
                       </h3>
                       <p className="text-[clamp(0.8rem,1.6vw,1rem)] text-white/80 font-serif italic max-w-sm break-words line-clamp-2 group-hover:line-clamp-none transition-all duration-700">
                         {t_config(`service${i}Desc`, [
                           "Un cadre d'exception pour le bien-être de votre cheval.",
                           "Des cours adaptés à tous les niveaux, du débutant au confirmé.",
                           "Une approche ludique et pédagogique pour les plus jeunes.",
                           "Perfectionnement et accompagnement en compétition régionale."
                         ][i-1])}
                       </p>
                    </div>
                  </div>
                </Reveal>
              )
            ))}
        </div>
      </div>
    </section>
  );
};
