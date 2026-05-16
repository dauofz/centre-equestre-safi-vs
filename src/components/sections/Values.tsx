import React from 'react';
import { useTranslation } from 'react-i18next';
import { Shield, ShieldCheck } from 'lucide-react';
import { Reveal } from '../ui/Reveal';
import { UniversalMedia } from '../ui/UniversalMedia';
import { getTranslatedConfig } from '../../lib/utils';
import { useData } from '../../context/DataContext';

export const Values: React.FC = () => {
  const { i18n } = useTranslation();
  const { vitrineConfig } = useData();

  const t_config = (key: string, defaultValue?: string) => 
    getTranslatedConfig(vitrineConfig, key, i18n.language, defaultValue);

  return (
    <section id="values" className="py-32 container mx-auto px-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
         {[1, 2, 3, 4].map(idx => (
           <Reveal key={idx} delay={idx * 0.1}>
              <div className="space-y-6 group">
                 <div className="w-full aspect-[4/5] bg-olive/5 rounded-[60px] flex items-center justify-center overflow-hidden mb-8 border border-black/5">
                   {vitrineConfig?.[`value${idx}Image`] ? (
                     <UniversalMedia 
                       src={vitrineConfig[`value${idx}Image`]} 
                       className="w-full h-full grayscale transition-all duration-1000 group-hover:grayscale-0 group-hover:scale-110" 
                      fit="smart"
                       playbackSpeed={vitrineConfig[`value${idx}Speed`] || 1}
                     />
                   ) : (
                     <div className="w-16 h-16 bg-gold/10 rounded-2xl flex items-center justify-center">
                       {idx % 2 === 0 ? <Shield className="w-8 h-8 text-olive" /> : <ShieldCheck className="w-8 h-8 text-gold" />}
                     </div>
                   )}
                 </div>
                 <h3 className="text-[clamp(1rem,2.5vw,1.5rem)] font-serif text-olive break-words max-w-full">{t_config(`value${idx}Title`, `Valeur ${idx}`)}</h3>
                 <p className="text-[clamp(0.875rem,1.8vw,1.125rem)] text-stone-600 font-serif italic break-words max-w-full leading-relaxed">{t_config(`value${idx}Desc`, 'Description de la valeur...')}</p>
              </div>
           </Reveal>
         ))}
      </div>
    </section>
  );
};
