import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion, useScroll, useTransform } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../ui/Button';
import { VideoPlayer } from '../ui/VideoPlayer';
import { UniversalMedia } from '../ui/UniversalMedia';
import { getTranslatedConfig, scrollToId } from '../../lib/utils';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';

interface HeroProps {
  setIsLoginModalOpen: (open: boolean) => void;
}

export const Hero: React.FC<HeroProps> = ({ setIsLoginModalOpen }) => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const { vitrineConfig } = useData();
  const { scrollY } = useScroll();
  const navigate = useNavigate();

  const heroOpacity = useTransform(scrollY, [0, 400], [1, 0]);
  const heroScale = useTransform(scrollY, [0, 800], [1, 1.2]);
  const heroTranslateY = useTransform(scrollY, [0, 500], [0, 150]);

  const t_config = (key: string, defaultValue?: string) => 
    getTranslatedConfig(vitrineConfig, key, i18n.language, defaultValue);

  return (
    <div className="flex flex-col w-full">
      {/* SECTION HERO - IMAGE DE FOND */}
      <section className="relative w-full h-[100dvh] flex items-center justify-center bg-stone-950 overflow-hidden">
        <motion.div 
          style={{ scale: heroScale, opacity: heroOpacity, y: heroTranslateY }}
          className="absolute inset-0 z-0"
        >
          {vitrineConfig?.heroImage?.includes('data:video/') || vitrineConfig?.heroImage?.endsWith('.mp4') ? (
            <VideoPlayer 
              src={vitrineConfig.heroImage}
              className="w-full h-full"
              playbackSpeed={vitrineConfig.heroVideoSpeed || 1}
            />
          ) : (
            <UniversalMedia 
              src={vitrineConfig?.heroImage || 'https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?auto=format&fit=crop&q=80'} 
              className="w-full h-full opacity-90 transition-all duration-1000"
              fit="cover"
              alt="Hero"
            />
          )}
        </motion.div>

        <motion.div 
          style={{ opacity: heroOpacity }}
          className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/40 flex flex-col items-center justify-center text-center px-4 z-10"
        >
          <div className="flex flex-col items-center w-full">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center w-full"
            >
              <div className="flex items-center gap-6 mb-8 group">
                <div className="w-px h-12 bg-gold/30 group-hover:h-24 transition-all duration-1000" />
                <div className="flex flex-col text-center">
                  <span className="text-gold font-black tracking-[0.8em] text-[12px] uppercase mb-2">{t('sinceLabel')}</span>
                  <span className="text-cream/40 text-[12px] font-black uppercase tracking-[0.4em] text-center">{t('prestigeLabel')}</span>
                </div>
                <div className="w-px h-12 bg-gold/30 group-hover:h-24 transition-all duration-1000" />
              </div>
              
              <div className="relative mb-12 w-full text-center">
                <h1 className="text-[clamp(1.8rem,6vw,4rem)] font-serif text-white leading-tight break-words max-w-full px-4 drop-shadow-2xl">
                  {t_config('heroTitle', t('appName'))}
                </h1>
                <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-32 h-32 bg-gold/20 blur-3xl rounded-full" />
              </div>
              <div className="w-24 h-px bg-gold/30 mb-12" />
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 1.2 }}
              className="max-w-2xl flex flex-col items-center gap-12 w-full text-center"
            >
              <div className="space-y-6 w-full">
                <span className="label-text !mb-0 mx-auto">{t('welcome')}</span>
                <p className="text-[clamp(0.875rem,1.8vw,1.125rem)] text-gray-200 mt-2 sm:mt-4 px-4 max-w-2xl mx-auto italic drop-shadow-md">
                  {t_config('heroSlogan', t('heroSloganDefault'))}
                </p>
                <p className="text-[clamp(0.85rem,1.5vw,1rem)] text-cream/60 font-serif italic max-w-2xl mx-auto uppercase tracking-widest leading-relaxed">
                  {t_config('heroDesc', t('heroDescDefault'))}
                </p>
              </div>
              <div className="flex flex-wrap gap-4 items-center justify-center">
                <Button 
                  onClick={() => scrollToId('values')}
                  variant="outline"
                  className="px-[clamp(1rem,3vw,2rem)] py-[clamp(0.75rem,2vw,1.25rem)] btn-text border-cream/30 text-cream bg-white/5 backdrop-blur-sm hover:bg-cream hover:text-ink transition-all duration-500"
                >
                  {t('seeMore')}
                </Button>
                <Button 
                  onClick={() => scrollToId('heritage')}
                  variant="outline"
                  className="px-[clamp(1rem,3vw,2rem)] py-[clamp(0.75rem,2vw,1.25rem)] btn-text border-cream/30 text-cream"
                >
                  {t('heritageLabel')}
                </Button>
                <Button 
                  onClick={() => {
                    if (user) {
                      navigate('/schedule');
                    } else {
                      setIsLoginModalOpen(true);
                    }
                  }}
                  variant="secondary"
                  className="px-[clamp(1rem,3vw,2rem)] py-[clamp(0.75rem,2vw,1.25rem)] btn-text shadow-2xl shadow-gold/20"
                >
                  {t('bookNow')}
                </Button>
              </div>
            </motion.div>
          </div>
        </motion.div>

        <div className="absolute bottom-12 right-12 text-cream/40 hidden xl:flex flex-col items-end gap-2 text-right">
          <span className="text-[10px] font-black uppercase tracking-[0.3em]">{t('showcase.coordinatesLabel')}</span>
          <span className="text-[10px] uppercase font-black tracking-[0.3em]">Lat: 32.2994° N</span>
          <span className="text-[10px] uppercase font-black tracking-[0.3em]">Lon: 9.2372° W</span>
        </div>
      </section>

      {/* SECTION VIDÉO - JUSTE EN BAS DU HERO */}
      {(vitrineConfig?.videoHero || vitrineConfig?.videoHeroUrl) && (
        <section className="relative w-full aspect-video md:max-h-[80vh] bg-stone-950 overflow-hidden">
          <VideoPlayer 
            src={vitrineConfig.videoHeroType === 'url' ? vitrineConfig.videoHeroUrl : vitrineConfig.videoHero}
            className="w-full h-full"
            playbackSpeed={vitrineConfig.videoHeroSpeed || 1}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-stone-950/20 via-transparent to-stone-950/20 pointer-events-none" />
        </section>
      )}
    </div>
  );
};
