import React from 'react';
import { useTranslation } from 'react-i18next';
import { Reveal } from '../ui/Reveal';
import { Button } from '../ui/Button';
import { useData } from '../../context/DataContext';

interface PricingProps {
  setIsExternalBookingOpen: (open: boolean) => void;
}

export const Pricing: React.FC<PricingProps> = ({ setIsExternalBookingOpen }) => {
  const { t, i18n } = useTranslation();
  const { vitrineConfig } = useData();

  const pricing = vitrineConfig?.pricing || [
    { id: 1, title: 'Leçon individuelle', price: '250', period: 'séance' },
    { id: 2, title: 'Pass famille', price: '1200', period: 'mois' },
    { id: 3, title: 'Cours collectif', price: '150', period: 'séance' },
  ];

  const getTranslatedTitle = (item: any, lang: string) => {
    const isoLang = lang.split('-')[0];
    if (isoLang !== 'fr' && item.translations?.[isoLang]) {
      return item.translations[isoLang];
    }
    return item.title;
  };

  return (
    <section id="pricing" className="py-32 container mx-auto px-6">
        <div className="flex flex-col md:flex-row items-end justify-between gap-8 mb-20">
          <Reveal>
            <span className="label-text">{t('tarifsLabel')}</span>
            <h2 className="text-[clamp(1.3rem,4vw,2.4rem)] font-serif italic tracking-tighter leading-tight break-words max-w-full">
              {t('tarifsLabel')}
            </h2>
          </Reveal>
          <Reveal delay={0.2}>
             <Button variant="outline" onClick={() => setIsExternalBookingOpen(true)} className="px-[clamp(1.5rem,4vw,3rem)] py-[clamp(0.75rem,2vw,1.25rem)] btn-text">{t('bookNow')}</Button>
          </Reveal>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-3 gap-[clamp(1rem,3vw,3rem)]">
          {pricing.map((item: any, idx: number) => (
             <Reveal key={item.id} delay={idx * 0.1}>
                 <div className="p-[clamp(1.5rem,4vw,3rem)] rounded-[60px] bg-olive/5 border border-olive/5 hover:border-gold/30 hover:bg-olive/10 transition-all group">
                   <h3 className="text-[clamp(1rem,2.5vw,1.5rem)] font-serif text-olive mb-4 break-words max-w-full">{getTranslatedTitle(item, i18n.language)}</h3>
                   <div className="flex items-baseline gap-2 mb-8">
                      <span className="text-[clamp(1.75rem,5vw,3.5rem)] font-serif italic text-olive leading-none">{item.price}</span>
                      <span className="text-stone-500 font-serif italic text-[clamp(0.65rem,1.2vw,0.85rem)]">{vitrineConfig?.currencySymbol || 'DH'} / {item.period}</span>
                   </div>
                   <Button className="w-full rounded-2xl py-[clamp(0.75rem,1.5vw,1rem)] btn-text opacity-0 group-hover:opacity-100 transition-opacity">
                      {t('bookNow')}
                   </Button>
                </div>
             </Reveal>
          ))}
       </div>
    </section>
  );
};
