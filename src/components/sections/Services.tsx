import React from 'react';
import { useTranslation } from 'react-i18next';
import { Reveal } from '../ui/Reveal';
import { UniversalMedia } from '../ui/UniversalMedia';
import { getTranslatedConfig } from '../../lib/utils';
import { useData } from '../../context/DataContext';

export const Services: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { vitrineConfig } = useData();

  const t_config = (key: string, defaultValue?: string) => 
    getTranslatedConfig(vitrineConfig, key, i18n.language, defaultValue);

  return (
    <section className="py-32 bg-olive text-cream rounded-[120px] md:rounded-[240px]">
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
                  <div className="group relative h-[clamp(20rem,40vh,30rem)] rounded-[60px] overflow-hidden border border-white/5">
                    <UniversalMedia 
                      src={vitrineConfig?.[`service${i}Image`]} 
                      className="w-full h-full object-cover grayscale transition-all duration-1000 group-hover:scale-110 group-hover:grayscale-0" 
                      playbackSpeed={vitrineConfig?.[`service${i}Speed`] || 1}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-[clamp(1.5rem,4vw,3rem)] flex flex-col justify-end">
                       <h3 className="text-[clamp(1rem,2.5vw,1.5rem)] font-serif text-white mb-2 break-words max-w-full">{t_config(`service${i}Title`, `Service ${i}`)}</h3>
                       <p className="text-[clamp(0.875rem,1.8vw,1.125rem)] text-white/90 font-serif italic max-w-sm break-words">{t_config(`service${i}Desc`, 'Description du service...')}</p>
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
