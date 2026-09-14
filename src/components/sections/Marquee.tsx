import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { HorseIcon } from '../ui/HorseIcon';
import { getTranslatedConfig } from '../../lib/utils';
import { useData } from '../../context/DataContext';
import { ActiveSection } from '../../types/showcase';
import { Icon } from '../ui/Icon';
import { cn } from '../../lib/utils';

interface MarqueeProps {
  section?: ActiveSection;
  isPreview?: boolean;
}

export const Marquee: React.FC<MarqueeProps> = ({ section, isPreview }) => {
  const { i18n } = useTranslation();
  const { vitrineConfig } = useData();

  const marqueeData = (section as any)?.data;
  
  // Helper to extract a display label whether it's a string or multilingual dict
  const resolveText = (val: any): string => {
    if (!val) return '';
    if (typeof val === 'string') return val;
    if (typeof val === 'object') {
      const currentLang = i18n.language?.split('-')[0] || 'fr';
      return val[currentLang] || val.fr || val.en || val.es || val.ar || Object.values(val)[0] || '';
    }
    return String(val);
  };

  let rawList: any[] = [];
  if (marqueeData?.items && Array.isArray(marqueeData.items) && marqueeData.items.length > 0) {
    rawList = marqueeData.items;
  } else if (section?.content?.items && Array.isArray(section.content.items) && section.content.items.length > 0) {
    rawList = section.content.items;
  }

  const items = rawList
    .map((it: any) => {
      const label = resolveText(it.label || it.title);
      const description = resolveText(it.description);
      const highlight = !!it.highlight || !!it.isHighlighted;
      const icon = it.icon;
      return { label, description, highlight, icon };
    })
    .filter((it) => it.label && it.label.trim() !== '');

  // Fallback to legacy vitrineConfig if items still empty
  if (items.length === 0) {
    const t_config = (key: string, defaultValue?: string) =>
      getTranslatedConfig(vitrineConfig, key, i18n.language, defaultValue);
    
    const v1 = t_config('value1Title', '');
    const v2 = t_config('value2Title', '');
    if (v1) items.push({ label: v1, highlight: true });
    if (v2) items.push({ label: v2, highlight: false });
  }

  if (items.length === 0) {
    if (isPreview) {
      return (
        <div className="py-20 overflow-hidden border-y border-olive/10 bg-cream">
          <div className="flex items-center justify-center gap-4">
            <div className="w-10 h-10 rounded-full bg-olive/5 flex items-center justify-center">
              <div className="w-4 h-4 rounded-full bg-olive/20" />
            </div>
            <p className="text-sm font-serif italic text-olive/40">
              Ajoutez au moins une valeur pour prévisualiser cette section.
            </p>
          </div>
        </div>
      );
    }
    return null;
  }

  if (items.length === 1) {
    items.push({ ...items[0] });
  }

  const speed = marqueeData?.speed || 35;
  const direction = marqueeData?.direction || 'left';
  const pauseOnHover = marqueeData?.pauseOnHover ?? true;

  const xStart = direction === 'left' ? 0 : -1000;
  const xEnd = direction === 'left' ? -1000 : 0;

  // Background and styling based on layout
  const bgType = section?.layout?.bgType || 'cream';
  const containerWidth = section?.layout?.containerWidth || 'full';

  const widthClasses: Record<string, string> = {
    narrow: 'max-w-5xl mx-auto my-6 rounded-[40px] shadow-lg',
    standard: 'max-w-7xl mx-auto my-6 rounded-[40px] shadow-lg',
    wide: 'max-w-[1600px] mx-auto my-6 rounded-[40px] shadow-lg',
    full: 'w-full',
  };

  const bgClasses: Record<string, { wrap: string; text: string; textHighlight: string; separatorBg: string }> = {
    dark: {
      wrap: 'bg-stone-900 border-stone-800 text-stone-100',
      text: 'text-stone-200',
      textHighlight: 'text-gold',
      separatorBg: 'bg-gold/20 text-gold',
    },
    primary: {
      wrap: 'bg-olive border-olive/30 text-cream',
      text: 'text-cream',
      textHighlight: 'text-gold',
      separatorBg: 'bg-gold/25 text-gold',
    },
    light: {
      wrap: 'bg-white border-stone-200 text-olive',
      text: 'text-olive',
      textHighlight: 'text-gold',
      separatorBg: 'bg-gold/15 text-gold',
    },
    stone: {
      wrap: 'bg-stone-100 border-stone-200 text-olive',
      text: 'text-olive',
      textHighlight: 'text-gold',
      separatorBg: 'bg-gold/20 text-gold',
    },
    cream: {
      wrap: 'bg-cream border-olive/10 text-olive',
      text: 'text-olive',
      textHighlight: 'text-gold',
      separatorBg: 'bg-gold/20 text-gold',
    },
  };

  const theme = bgClasses[bgType] || bgClasses.cream;

  const renderIcon = (iconName?: string, isAlternate?: boolean) => {
    switch (iconName?.toLowerCase()) {
      case 'star':
        return <Icon name="Star" className="w-1/2 h-1/2 text-gold" />;
      case 'sparkles':
        return <Icon name="Sparkles" className="w-1/2 h-1/2 text-gold" />;
      case 'shield':
        return <Icon name="Shield" className="w-1/2 h-1/2 text-gold" />;
      case 'heart':
        return <Icon name="Heart" className="w-1/2 h-1/2 text-gold" />;
      case 'award':
        return <Icon name="Award" className="w-1/2 h-1/2 text-gold" />;
      case 'zap':
        return <Icon name="Zap" className="w-1/2 h-1/2 text-gold" />;
      case 'compass':
        return <Icon name="Compass" className="w-1/2 h-1/2 text-gold" />;
      case 'circle':
        return <Icon name="Circle" className="w-1/3 h-1/3 text-gold" />;
      case 'dot':
        return <div className="w-2 h-2 rounded-full bg-gold" />;
      default:
        return isAlternate ? (
          <HorseIcon className="w-1/2 h-1/2 text-gold" />
        ) : (
          <div className="w-2 h-2 rounded-full bg-gold" />
        );
    }
  };

  return (
    <div className={cn("relative overflow-hidden border-y", theme.wrap, widthClasses[containerWidth] || widthClasses.full)}>
      {/* Background Photo/Video if set in section media */}
      {section?.media?.url && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
          {section.media.type === 'video' ? (
            <video
              src={section.media.url}
              autoPlay
              muted
              loop
              playsInline
              className="w-full h-full object-cover opacity-20"
            />
          ) : (
            <img
              src={section.media.url}
              alt=""
              className="w-full h-full object-cover opacity-20"
            />
          )}
          {section.media.overlay && (
            <div 
              className="absolute inset-0 bg-black"
              style={{ opacity: section.media.overlayOpacity ?? 0.4 }}
            />
          )}
        </div>
      )}

      <div 
        className="py-16 md:py-20 relative z-10 overflow-hidden"
        onMouseEnter={pauseOnHover ? (e) => {
          const inner = e.currentTarget.querySelector('[data-marquee]') as HTMLElement;
          if (inner) inner.style.animationPlayState = 'paused';
        } : undefined}
        onMouseLeave={pauseOnHover ? (e) => {
          const inner = e.currentTarget.querySelector('[data-marquee]') as HTMLElement;
          if (inner) inner.style.animationPlayState = 'running';
        } : undefined}
      >
        <motion.div 
          data-marquee
          animate={{ x: [xStart, xEnd] }}
          transition={{ duration: speed, repeat: Infinity, ease: "linear" }}
          className="flex whitespace-nowrap gap-16 md:gap-24 items-center"
        >
          {[...Array(6)].map((_, i) => (
            <div key={i} className="flex gap-[clamp(1.5rem,4vw,5rem)] items-center">
              {items.map((item, vi) => (
                <React.Fragment key={vi}>
                  {vi > 0 && (
                    <span className={cn("w-[clamp(2rem,3.5vw,2.5rem)] h-[clamp(2rem,3.5vw,2.5rem)] rounded-full flex items-center justify-center shrink-0 transition-transform duration-300", theme.separatorBg)}>
                      {renderIcon(item.icon, vi % 2 === 0)}
                    </span>
                  )}
                  <span className={cn(
                    "text-[clamp(1.25rem,4.5vw,4.5rem)] font-serif italic tracking-tight uppercase whitespace-nowrap transition-colors duration-300",
                    item.highlight ? theme.textHighlight : theme.text
                  )}>
                    {item.label}
                  </span>
                </React.Fragment>
              ))}
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
};

export default Marquee;
