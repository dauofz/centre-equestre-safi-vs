import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Play, ArrowRight } from 'lucide-react';
import { Button } from '../ui/Button';
import { VideoPlayer } from '../ui/VideoPlayer';
import { UniversalMedia } from '../ui/UniversalMedia';
import { getTranslatedConfig, scrollToId } from '../../lib/utils';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';

interface HeroSlide {
  id: string;
  image: string;
  videoUrl?: string;
  title: string;
  slogan: string;
  description: string;
}

interface HeroSliderProps {
  setIsLoginModalOpen: (open: boolean) => void;
}

export const HeroSlider: React.FC<HeroSliderProps> = ({ setIsLoginModalOpen }) => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const { vitrineConfig } = useData();
  const navigate = useNavigate();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0);

  const defaultSlides: HeroSlide[] = [
    {
      id: '1',
      image: 'https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?auto=format&fit=crop&q=80',
      title: 'Apprendre à Monter',
      slogan: 'Depuis 1998',
      description: 'Rejoignez-nous dans notre club équestre, où nous célébrons la joie de l\'équitation dans un environnement chaleureux et stimulant.'
    },
    {
      id: '2',
      image: 'https://images.unsplash.com/photo-1534067783941-51c9c23ecefd?auto=format&fit=crop&q=80',
      title: 'Maîtriser l\'Art Équestre',
      slogan: 'Accompagnement Expert',
      description: 'Perfectionnez vos compétences sous l\'œil de nos experts. Nos leçons s\'adaptent à tous les niveaux, du débutant au confirmé.'
    },
    {
      id: '3',
      image: 'https://images.unsplash.com/photo-1598974357801-cbca100e65d3?auto=format&fit=crop&q=80',
      title: 'Balades Nature',
      slogan: 'Évasion Sauvage',
      description: 'Découvrez la beauté des paysages à cheval. Nos randonnées guidées offrent des vues imprenables et un moment de détente absolue.'
    }
  ];

  const slides: HeroSlide[] = vitrineConfig?.heroSlides || defaultSlides;

  const nextSlide = useCallback(() => {
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    setDirection(-1);
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    const timer = setInterval(nextSlide, 8000);
    return () => clearInterval(timer);
  }, [nextSlide]);

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? '100%' : '-100%',
      opacity: 0,
      scale: 1.1
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
      scale: 1,
      transition: {
        duration: 1.2,
        ease: [0.16, 1, 0.3, 1] as any
      }
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? '100%' : '-100%',
      opacity: 0,
      scale: 0.9,
      transition: {
        duration: 1.2,
        ease: [0.16, 1, 0.3, 1] as any
      }
    })
  };

  const contentVariants = {
    initial: { opacity: 0, y: 30 },
    animate: { 
      opacity: 1, 
      y: 0,
      transition: {
        delay: 0.5,
        duration: 0.8,
        staggerChildren: 0.1
      }
    },
    exit: { 
      opacity: 0, 
      y: -20,
      transition: { duration: 0.4 }
    }
  };

  const currentSlide = slides[currentIndex];

  return (
    <section className="relative w-full h-[100dvh] bg-stone-950 overflow-hidden">
      <AnimatePresence initial={false} custom={direction}>
        <motion.div
          key={currentIndex}
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          className="absolute inset-0 z-0"
        >
          <div className="absolute inset-0 bg-stone-950">
            <div className="absolute inset-0 opacity-60 z-0">
              {currentSlide.videoUrl || currentSlide.image.includes('.mp4') ? (
                <VideoPlayer 
                  src={currentSlide.videoUrl || currentSlide.image}
                  className="w-full h-full"
                  playbackSpeed={1}
                  muted
                  loop
                  autoPlay
                />
              ) : (
                <UniversalMedia 
                  src={currentSlide.image} 
                  className="w-full h-full"
                  fit="cover"
                  alt={currentSlide.title}
                />
              )}
            </div>
            <div className="absolute inset-0 bg-gradient-to-b from-stone-950/60 via-transparent to-stone-950 z-[1]" />
            <div className="absolute inset-0 bg-ink/20 z-[1]" />
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
        <div className="container mx-auto px-6 lg:px-12 flex flex-col items-center text-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              variants={contentVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="max-w-4xl flex flex-col items-center pointer-events-auto"
            >
              <motion.div 
                variants={contentVariants}
                className="flex items-center gap-4 mb-8"
              >
                <div className="w-12 h-px bg-gold/50" />
                <span className="text-gold font-black tracking-[0.4em] text-[10px] sm:text-[12px] uppercase">
                  {currentSlide.slogan}
                </span>
                <div className="w-12 h-px bg-gold/50" />
              </motion.div>

              <motion.h1 
                variants={contentVariants}
                className="text-[clamp(2.5rem,8vw,6rem)] font-serif text-white leading-[0.9] mb-8 tracking-tight drop-shadow-2xl"
              >
                {currentSlide.title}
              </motion.h1>

              <motion.p 
                variants={contentVariants}
                className="text-[clamp(1rem,2vw,1.25rem)] text-cream/80 max-w-2xl mb-12 font-serif italic tracking-wide h-[3em]"
              >
                {currentSlide.description}
              </motion.p>

              <motion.div 
                variants={contentVariants}
                className="flex flex-wrap gap-6 items-center justify-center"
              >
                <Button 
                  onClick={() => scrollToId('services')}
                  variant="outline"
                  className="px-8 py-4 border-cream/20 text-cream hover:bg-cream hover:text-ink transition-all duration-500 rounded-none tracking-widest text-xs font-black uppercase"
                >
                  {getTranslatedConfig(vitrineConfig, 'heroExploreLabel', i18n.language, t('exploreServices'))}
                </Button>
                <Button 
                  onClick={() => {
                    if (user) navigate('/member/planning');
                    else setIsLoginModalOpen(true);
                  }}
                  variant="secondary"
                  className="px-8 py-4 rounded-none tracking-widest text-xs font-black uppercase group"
                >
                  {getTranslatedConfig(vitrineConfig, 'heroBookLabel', i18n.language, t('bookNow'))}
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Navigation Controls */}
      <div className="absolute bottom-12 left-6 lg:left-12 z-20 flex flex-col gap-6 pointer-events-auto">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3 text-[10px] font-black tracking-[0.3em] text-cream/40 px-1">
            <span>{t('prev') || 'PREV'}</span>
            <span className="w-4 h-px bg-gold/30" />
            <span>{t('next') || 'NEXT'}</span>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={prevSlide}
              className="w-14 h-14 flex items-center justify-center border border-cream/20 text-cream/60 hover:text-gold hover:border-gold transition-all duration-500 bg-white/5 backdrop-blur-sm group"
            >
              <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            </button>
            <button 
              onClick={nextSlide}
              className="w-14 h-14 flex items-center justify-center border border-cream/20 text-cream/60 hover:text-gold hover:border-gold transition-all duration-500 bg-white/5 backdrop-blur-sm group"
            >
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <span className="text-[10px] font-black text-gold tracking-widest uppercase">
            {String(currentIndex + 1).padStart(2, '0')}
          </span>
          <div className="w-24 h-px bg-cream/20 relative">
            <motion.div 
              className="absolute top-0 left-0 h-full bg-gold shadow-[0_0_10px_rgba(212,175,55,0.5)]"
              initial={{ width: 0 }}
              animate={{ width: `${((currentIndex + 1) / slides.length) * 100}%` }}
              transition={{ duration: 0.8, ease: "easeInOut" }}
            />
          </div>
          <span className="text-[10px] font-black text-cream/40 tracking-widest uppercase">
            {String(slides.length).padStart(2, '0')}
          </span>
        </div>
      </div>

      {/* Vertical Pagination Indicators */}
      <div className="absolute right-6 lg:right-12 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-4 pointer-events-auto">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => {
              setDirection(idx > currentIndex ? 1 : -1);
              setCurrentIndex(idx);
            }}
            className="group relative flex items-center justify-end"
          >
            <motion.span 
              className="absolute right-8 text-[10px] font-serif italic text-gold opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none whitespace-nowrap"
              animate={{ x: idx === currentIndex ? 0 : 20, opacity: idx === currentIndex ? 1 : 0 }}
            >
               {t('slide') || 'Slide'} {idx + 1}
            </motion.span>
            <div className={`w-1 lg:w-1.5 transition-all duration-700 rounded-full ${idx === currentIndex ? 'h-12 bg-gold shadow-[0_0_15px_rgba(212,175,55,0.6)]' : 'h-4 bg-cream/20 hover:bg-cream/40'}`} />
          </button>
        ))}
      </div>

      {/* Aesthetic Side Detail - Bottom Right */}
      <div className="absolute bottom-12 right-12 z-20 hidden md:flex flex-col items-end gap-6 pointer-events-auto">
        <button 
          onClick={() => scrollToId('values')}
          className="group flex flex-col items-end gap-3"
        >
          <div className="flex items-center gap-4">
             <span className="text-[10px] font-black tracking-[0.5em] uppercase text-cream/40 group-hover:text-gold transition-colors duration-500">
               {t('getStarted') || 'GET STARTED'}
             </span>
             <ArrowRight className="w-5 h-5 text-gold group-hover:translate-x-3 transition-transform duration-700 ease-out" />
          </div>
          <div className="w-24 h-px bg-gold/20 group-hover:w-40 group-hover:bg-gold/60 transition-all duration-1000 ease-out" />
        </button>
      </div>

      {/* Coordinates (Aesthetic Touch) */}
      <div className="absolute top-12 right-12 text-cream/20 hidden xl:flex flex-col items-end gap-1 text-right pointer-events-none">
        <span className="text-[8px] uppercase font-black tracking-[0.5em]">Lat: 32.2994° N</span>
        <span className="text-[8px] uppercase font-black tracking-[0.5em]">Lon: 9.2372° W</span>
      </div>
    </section>
  );
};
