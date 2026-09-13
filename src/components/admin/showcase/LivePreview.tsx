import React from 'react';
import { useTranslation } from 'react-i18next';
import { ActiveSection, ShowcaseSection, SectionType } from '../../../types/showcase';
import { Timestamp } from 'firebase/firestore';
import { motion } from 'motion/react';
import { Smartphone, Monitor, RefreshCw } from 'lucide-react';
import { cn } from '../../../lib/utils';

import HeroFullscreen from '../../sections/HeroFullscreen';
import { adaptOldHero } from '../../../lib/heroAdapter';
import { resolveHero } from '../../../lib/resolver';
import HeritageSplit from '../../sections/HeritageSplit';
import BentoServices from '../../sections/BentoServices';
import { Marquee } from '../../sections/Marquee';
import MasonryGallery from '../../sections/MasonryGallery';
import PricingTiers from '../../sections/PricingTiers';
import TestimonialCarousel from '../../sections/TestimonialCarousel';
import CTADark from '../../sections/CTADark';
import FooterModular from '../../sections/FooterModular';
import NewsSection from '../../sections/NewsSection';

interface LivePreviewProps {
  section: Partial<ShowcaseSection>;
  activeLang: 'fr' | 'en' | 'es' | 'ar';
}

function resolveML(obj: any, lang: string): string {
  if (!obj) return '';
  if (typeof obj === 'string') return obj;
  return obj[lang] || obj['fr'] || '';
}

function buildResolvedSection(section: Partial<ShowcaseSection>, activeLang: string): ActiveSection {
  const r = (obj: any) => resolveML(obj, activeLang);

  return {
    id: section.id || 'preview',
    type: section.type as SectionType,
    isActive: true,
    order: 0,
    visibility: section.visibility || 'all',
    metadata: section.metadata || { createdAt: Timestamp.now(), updatedAt: Timestamp.now() },
    data: section.data as any,
    content: {
      title: r(section.content?.title),
      subtitle: r(section.content?.subtitle),
      body: r(section.content?.body),
      badge: r(section.content?.badge),
      ctaLabel: r(section.content?.ctaLabel),
      ctaLink: r(section.content?.ctaLink),
      cta2Label: r(section.content?.cta2Label),
      cta2Link: r(section.content?.cta2Link),
      brandSlogan: r(section.content?.brandSlogan),
      copyright: r(section.content?.copyright),
      contact: section.content?.contact,
      socials: section.content?.socials,
      newsletter: {
        enabled: section.content?.newsletter?.enabled ?? false,
        placeholder: r(section.content?.newsletter?.placeholder)
      },
      items: (section.content?.items || []).map(item => ({
        ...item,
        title: r(item.title),
        description: r(item.description),
        ctaLabel: r(item.ctaLabel),
        ctaLink: r(item.ctaLink),
        features: Array.isArray(item.features) ? item.features.map(f => r(f)) : [],
        quote: r(item.quote),
        currency: r(item.currency),
        period: r(item.period),
        caption: r(item.caption),
        imageUrl: item.imageUrl || item.image || (item as any).video || '',
        type: item.type || (item as any).mediaType || ((item as any).video ? 'video' : 'image')
      }))
    },
    layout: (section.layout || { bgType: 'light' }) as any,
    effects: (section.effects || { scrollAnimation: 'fade' }) as any,
    media: {
      ...section.media,
      type: section.media?.type || 'image',
      url: section.media?.url || '',
      urls: section.media?.urls || [],
      alt: r(section.media?.alt),
      credit: r(section.media?.credit),
      overlay: section.media?.overlay ?? false,
      overlayOpacity: section.media?.overlayOpacity ?? 0.4,
      aspectRatio: section.media?.aspectRatio || 'standard',
      autoPlay: section.media?.autoPlay ?? true,
      autoPlayDelay: section.media?.autoPlayDelay ?? 5000,
    } as any
  };
}

export const LivePreview: React.FC<LivePreviewProps> = ({ section, activeLang }) => {
  const { t } = useTranslation();
  const [viewMode, setViewMode] = React.useState<'desktop' | 'mobile'>('desktop');

  const resolved = buildResolvedSection(section, activeLang);
  const dataItemsHash = JSON.stringify((section as any)?.data?.items?.map((i: any) => `${i.id}-${i.label}-${i.highlight}`) || []);
  const mediaUrlsHash = (resolved.media?.urls || []).join(',');
  const itemsMediaHash = (resolved.content?.items || []).map(i => `${i.imageUrl || ''}-${i.type || ''}`).join(';');
  const elementKey = `${resolved.id}-${resolved.media?.type || ''}-${resolved.media?.url || ''}-${resolved.media?.fit || ''}-${resolved.media?.position || ''}-${mediaUrlsHash}-${resolved.content?.items?.length || 0}-${itemsMediaHash}-${dataItemsHash}`;

  // 🔑 Key séparée pour hero_fullscreen — inclut les effets pour forcer le remount
  //    quand l'utilisateur change scrollAnimation/pulse (l'animation doit rejouer)
  const heroEffectsHash = JSON.stringify(resolved.effects || {});
  const heroKey = `${elementKey}-fx-${heroEffectsHash}`;

  
  const renderContent = () => {
    const props = { section: resolved, isPreview: true };

    switch (resolved.type) {
      case 'hero_fullscreen': {
        const heroNew = adaptOldHero(section as ShowcaseSection);
        const heroResolved = resolveHero(heroNew, activeLang);
        return <HeroFullscreen key={heroKey} section={heroResolved} isPreview={true} />;
      }
      case 'heritage_split': return <HeritageSplit key={elementKey} {...props} />;
      case 'bento_services': return <BentoServices key={elementKey} {...props} />;
      case 'values_marquee': return <Marquee key={elementKey} {...props} />;
      case 'masonry_gallery': return <MasonryGallery key={elementKey} {...props} />;
      case 'pricing_tiers': return <PricingTiers key={elementKey} {...props} />;
      case 'testimonial_carousel': return <TestimonialCarousel key={elementKey} {...props} />;
      case 'cta_dark': return <CTADark key={elementKey} {...props} />;
      case 'footer_modular': return <FooterModular key={elementKey} {...props} />;
      case 'news_section': return <NewsSection key={elementKey} {...props} />;
      default: return null;
    }
  };

  return (
    <div className="h-full flex flex-col bg-stone-100 rounded-[32px] overflow-hidden border border-stone-200">
      <div className="px-6 py-4 bg-white border-b border-stone-200 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex p-1 bg-stone-100 rounded-xl">
            <button
              onClick={() => setViewMode('desktop')}
              className={cn(
                "p-2 rounded-lg transition-all",
                viewMode === 'desktop' ? "bg-white shadow-sm text-gold" : "text-stone-400 hover:text-olive"
              )}
            >
              <Monitor className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('mobile')}
              className={cn(
                "p-2 rounded-lg transition-all",
                viewMode === 'mobile' ? "bg-white shadow-sm text-gold" : "text-stone-400 hover:text-olive"
              )}
            >
              <Smartphone className="w-4 h-4" />
            </button>
          </div>
          <div className="h-4 w-px bg-stone-200 mx-1" />
          <div className="flex items-center gap-2 text-gold animate-pulse">
            <RefreshCw className="w-3 h-3" />
            <span className="text-[9px] font-black uppercase tracking-widest">{t('admin:vitrine.previewLive')}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 px-3 py-1 bg-stone-50 rounded-full border border-stone-100">
           <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
           <span className="text-[8px] font-black uppercase tracking-tight text-olive/40">{t('admin:vitrine.previewSync')}</span>
        </div>
      </div>

      <div className="flex-1 overflow-hidden p-6 md:p-10 flex items-center justify-center bg-stone-200/50 relative">
        <div className={cn(
          "transition-all duration-700 bg-white shadow-[0_40px_100px_-20px_rgba(0,0,0,0.2)] overflow-hidden",
          viewMode === 'desktop' ? "w-full h-full rounded-2xl" : "w-[375px] h-[667px] rounded-[40px] border-[8px] border-stone-900 shadow-2xl relative"
        )}>
          {viewMode === 'mobile' && (
            <div className="h-6 bg-stone-900 w-full flex justify-center items-end pb-1 gap-1.5">
               <div className="w-12 h-1 rounded-full bg-white/20" />
            </div>
          )}

          <div className="w-full h-full overflow-y-auto no-scrollbar bg-white min-h-[400px]">
            {renderContent()}
          </div>

          {viewMode === 'mobile' && (
            <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-24 h-1 bg-stone-900 rounded-full mb-1" />
          )}
        </div>

        <div className="absolute inset-0 pointer-events-none opacity-[0.03] grayscale">
           <div className="absolute inset-0 bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:20px_20px]" />
        </div>
      </div>

      <div className="px-6 py-3 bg-white/50 border-t border-stone-100 text-center">
        <p className="text-[8px] font-bold text-olive/30 uppercase tracking-[0.2em]">
          {t('admin:vitrine.previewNote')}
        </p>
      </div>
    </div>
  );
};
