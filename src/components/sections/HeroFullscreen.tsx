import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useScroll, useTransform, useReducedMotion } from 'motion/react';
import { Button } from '../ui/Button';
import { MotionLazy } from '../ui/MotionLazy';
import { cn, scrollToId, isMediaVideo } from '../../lib/utils';
import { MOTION_EASINGS, DEFAULT_MEDIA } from '../../constants/showcase';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import type { ResolvedHeroSection } from '../../types/hero';

const HeroFullscreen: React.FC<{ section: ResolvedHeroSection; isPreview?: boolean }> = ({ section, isPreview }) => {
  const { heading, subheading, body, badge, primaryCta, secondaryCta, media, effects, layout } = section;
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const [errorCount, setErrorCount] = useState(0);

  // ── Parallax ─────────────────────────────────────────────────────────────────
  const { scrollYProgress } = useScroll({
    target: isPreview ? undefined : containerRef,
    offset: ['start start', 'end start'],
  });
  const parallaxSpeed = effects.parallaxSpeed ?? 0.5;
  const y = useTransform(scrollYProgress, [0, 1], [0, 500 * parallaxSpeed]);

  // ── Carousel ─────────────────────────────────────────────────────────────────
  const [currentSlide, setCurrentSlide] = useState(0);
  const slides = useMemo(
    () => (media?.urls && media.urls.length > 0 ? media.urls : media?.url ? [media.url] : []),
    [media?.url, media?.urls],
  );

  const [slideDirection, setSlideDirection] = useState<'forward' | 'backward'>('forward');

  const nextSlide = useCallback(() => {
    setSlideDirection('forward');
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    setSlideDirection('backward');
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  const goToSlide = useCallback((idx: number) => {
    setSlideDirection(idx >= currentSlide ? 'forward' : 'backward');
    setCurrentSlide(idx);
  }, [currentSlide]);

  useEffect(() => {
    if (media?.type === 'carousel' && media?.autoPlay && slides.length > 1) {
      const timer = setInterval(nextSlide, media.autoPlayDelay || 5000);
      return () => clearInterval(timer);
    }
  }, [media?.type, media?.autoPlay, media?.autoPlayDelay, slides.length, nextSlide]);

  // ── Navigation ───────────────────────────────────────────────────────────────
  const handleNavigate = useCallback((link?: string) => {
    if (!link) return;
    if (link.startsWith('http')) {
      window.open(link, '_blank', 'noopener,noreferrer');
    } else if (link.startsWith('#')) {
      scrollToId(link.substring(1));
    } else {
      window.location.href = link;
    }
  }, []);

  const handleMediaError = useCallback(() => {
    setErrorCount((prev) => prev + 1);
  }, []);

  // ── Animation variants ───────────────────────────────────────────────────────
  // 🔑 En preview (éditeur), on ignore prefersReducedMotion pour que
  //    l'utilisateur voie l'animation choisie. Sur la vitrine publique,
  //    on respecte la préférence système MAIS sans annuler y/scale.
  const reduced = (isPreview ? false : prefersReducedMotion) || effects.fallbackReducedMotion;
  const scrollAnim = effects.scrollAnimation || 'fade';

  const containerVariants = useMemo(
    () => ({
      hidden: { opacity: scrollAnim === 'none' ? 1 : 0 },
      visible: {
        opacity: 1,
        transition: {
          staggerChildren: (effects.staggerDelay || 200) / 1000,
          delayChildren: 0.3,
        },
      },
    }),
    [scrollAnim, effects.staggerDelay],
  );

  const easing = useMemo(
    () => (MOTION_EASINGS.includes(effects.easing || '') ? effects.easing : 'easeOut'),
    [effects.easing],
  );

  const itemVariants = useMemo(() => {
    const base: Record<string, any> = {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: {
          type: reduced ? ('tween' as const) : ('spring' as const),
          stiffness: 100,
          damping: 20,
          restDelta: 0.001,
          duration: reduced ? 0.4 : undefined,
          ease: reduced ? easing : undefined,
        },
      },
    };

    switch (scrollAnim) {
      case 'fade':
        break;
      case 'slide':
        base.hidden.y = 30;
        base.visible.y = 0;
        break;
      case 'zoom':
        base.hidden.scale = 0.85;
        base.visible.scale = 1;
        break;
      case 'none':
        base.hidden.opacity = 1;
        break;
      default:
        base.hidden.y = 30;
        base.visible.y = 0;
    }

    // reduced ne fait qu'accélérer et simplifier la transition,
    // il N'ANNULE PAS les transformations y/scale choisies par scrollAnim
    if (reduced) {
      base.visible.transition = {
        type: 'tween' as const,
        duration: 0.3,
        ease: easing,
      };
    }

    return base;
  }, [scrollAnim, reduced, easing]);

  // ── Image aspect ratio helper — appliqué au CONTENEUR pas à l'img ────────────
  const aspectRatioClass = useMemo(() => {
    const ar = media?.aspectRatio;
    if (!ar || ar === 'standard') return '';
    switch (ar) {
      case 'square':
        return 'aspect-square';
      case '4/5':
        return 'aspect-[4/5]';
      case '3/4':
        return 'aspect-[3/4]';
      case '16/9':
        return 'aspect-[16/9]';
      default:
        return '';
    }
  }, [media?.aspectRatio]);
  // ── Background ──────────────────────────────────────────────────────────────
  const bgTypeClass = useMemo(() => {
    switch (layout.bgType) {
      case 'dark':
        return 'bg-stone-950';
      case 'light':
        return 'bg-stone-100';
      case 'gradient':
        return 'bg-gradient-to-br from-stone-900 via-stone-950 to-stone-900';
      case 'transparent':
        return 'bg-transparent';
      default:
        return 'bg-stone-950';
    }
  }, [layout.bgType]);

  // ── Container Width ─────────────────────────────────────────────────────────
  const containerWidthClass = useMemo(() => {
    switch (layout.containerWidth) {
      case 'narrow':
        return 'max-w-3xl';
      case 'standard':
        return 'max-w-5xl';
      case 'wide':
        return 'max-w-7xl';
      case 'full':
        return 'max-w-none';
      default:
        return 'max-w-5xl';
    }
  }, [layout.containerWidth]);

  // ── Spacing ─────────────────────────────────────────────────────────────────
  const spacingClasses = useMemo(() => {
    switch (layout.spacing) {
      case 'none':
        return { section: 'py-0', inner: 'space-y-2' };
      case 'small':
        return { section: 'py-8 md:py-12', inner: 'space-y-4' };
      case 'standard':
        return { section: 'py-20 md:py-28', inner: 'space-y-6' };
      case 'large':
        return { section: 'py-32 md:py-40', inner: 'space-y-10' };
      default:
        return { section: 'py-20 md:py-28', inner: 'space-y-6' };
    }
  }, [layout.spacing]);

  // ── Colors ──────────────────────────────────────────────────────────────────
  const isLight = layout.bgType === 'light';
  const textHeading = isLight ? 'text-olive' : 'text-white';
  const textSubheading = isLight ? 'text-olive/70' : 'text-white/70';
  const textBody = isLight ? 'text-olive/80' : 'text-white/80';

  // ── Overlay Color ───────────────────────────────────────────────────────────
  const overlayStyle = useMemo(() => {
    if (!media?.overlay) return undefined;
    const opacity = media.overlayOpacity ?? 0.4;
    return {
      backgroundColor: isLight
        ? `rgba(245, 245, 240, ${opacity})`
        : `rgba(12, 10, 9, ${opacity})`,
    };
  }, [media?.overlay, media?.overlayOpacity, isLight]);

  // ── Media Fit & Position ───────────────────────────────────────────────────
  // Par défaut, adapter les photos à la surface dédiée sans rogner (smart)
  const fitMode = media?.fit || 'smart';
  const positionClass = useMemo(() => {
    switch (media?.position) {
      case 'top': return 'object-top';
      case 'bottom': return 'object-bottom';
      case 'left': return 'object-left';
      case 'right': return 'object-right';
      case 'center':
      default:
        // En mode cover, aligner vers le haut (15%) pour préserver cavaliers et casques
        return fitMode === 'cover' ? 'object-[center_15%]' : 'object-center';
    }
  }, [media?.position, fitMode]);

  // Indices des diapositives précédentes et suivantes pour l'affichage panoramique
  const prevSlideIdx = slides.length > 1 ? (currentSlide - 1 + slides.length) % slides.length : -1;
  const nextSlideIdx = slides.length > 1 ? (currentSlide + 1) % slides.length : -1;

  // ── Transition Effects ─────────────────────────────────────────────────────
  const transitionEffect = media?.transition || 'fade';

  const getSlideTransitionClasses = useCallback((idx: number, isCurrent: boolean) => {
    switch (transitionEffect) {
      case 'slide': {
        if (isCurrent) {
          return "opacity-100 translate-x-0 scale-100 duration-700 ease-out";
        }
        const isPrev = idx < currentSlide || (currentSlide === 0 && idx === slides.length - 1);
        return isPrev
          ? "opacity-0 -translate-x-full scale-95 pointer-events-none duration-700 ease-out"
          : "opacity-0 translate-x-full scale-95 pointer-events-none duration-700 ease-out";
      }

      case 'vertical': {
        if (isCurrent) {
          return "opacity-100 translate-y-0 scale-100 duration-700 ease-out";
        }
        const isPrev = idx < currentSlide || (currentSlide === 0 && idx === slides.length - 1);
        return isPrev
          ? "opacity-0 -translate-y-full scale-95 pointer-events-none duration-700 ease-out"
          : "opacity-0 translate-y-full scale-95 pointer-events-none duration-700 ease-out";
      }

      case 'zoom': {
        return isCurrent
          ? "opacity-100 scale-100 duration-1000 ease-out"
          : "opacity-0 scale-125 pointer-events-none duration-1000 ease-out";
      }

      case 'blur': {
        return isCurrent
          ? "opacity-100 blur-0 scale-100 duration-1000 ease-in-out"
          : "opacity-0 blur-xl scale-105 pointer-events-none duration-1000 ease-in-out";
      }

      case 'flip': {
        return isCurrent
          ? "opacity-100 [transform:rotateY(0deg)] scale-100 duration-700 ease-out"
          : "opacity-0 [transform:rotateY(70deg)] scale-90 pointer-events-none duration-700 ease-out";
      }

      case 'fade':
      default: {
        return isCurrent
          ? "opacity-100 scale-100 duration-1000 ease-in-out"
          : (fitMode === 'contain' || fitMode === 'smart')
            ? "opacity-0 scale-95 pointer-events-none duration-1000 ease-in-out"
            : "opacity-0 scale-105 pointer-events-none duration-1000 ease-in-out";
      }
    }
  }, [transitionEffect, currentSlide, slides.length, fitMode]);

  return (
    <section ref={containerRef} className={cn('relative w-full min-h-[100dvh] flex items-center justify-center overflow-hidden', bgTypeClass, spacingClasses.section)}>
      {/* ── Background Media ──────────────────────────────────────────────── */}
      {media && media.type !== 'none' && (media.url || (media.type === 'carousel' && slides.length > 0)) && (
        <MotionLazy
          component="motion.div"
          style={{ y: (effects.parallaxSpeed && !isPreview) ? y : undefined }}
          className="absolute inset-0 z-0 overflow-hidden pointer-events-none"
        >
          {media.type === 'video' && media.url && errorCount === 0 ? (
            <div className="relative w-full h-full">
              {(fitMode === 'smart' || fitMode === 'contain') && (
                <video
                  src={media.url}
                  autoPlay
                  muted
                  loop
                  playsInline
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover blur-2xl md:blur-3xl opacity-60 scale-110 pointer-events-none"
                />
              )}
              <div className={cn(
                "absolute inset-0 w-full h-full flex items-center justify-center",
                (fitMode === 'smart' || fitMode === 'contain') ? "py-10 md:py-14 px-4 md:px-12" : ""
              )}>
                <video
                  src={media.url}
                  autoPlay
                  muted
                  loop
                  playsInline
                  className={cn(
                    fitMode === 'contain' || fitMode === 'smart'
                      ? "max-h-[85vh] w-auto max-w-full rounded-2xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] border border-white/10 object-contain"
                      : "w-full h-full object-cover",
                    positionClass
                  )}
                  onError={handleMediaError}
                />
              </div>
            </div>
          ) : media.type === 'carousel' && slides.length > 0 ? (
            <div className="relative w-full h-full flex items-center justify-center">
              {/* Fond d'ambiance vibrant étendu pour éliminer le vide noir latéral */}
              {(fitMode === 'smart' || fitMode === 'contain') && (
                isMediaVideo(slides[currentSlide] || slides[0]) ? (
                  <video
                    key={`bg-vid-${currentSlide}`}
                    src={slides[currentSlide] || slides[0]}
                    autoPlay
                    muted
                    loop
                    playsInline
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover blur-2xl md:blur-3xl scale-125 opacity-80 md:opacity-90 brightness-95 saturate-150 pointer-events-none transition-all duration-1000"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    style={{ backgroundImage: `url(${slides[currentSlide] || slides[0]})` }}
                    className="absolute inset-0 w-full h-full bg-cover bg-center blur-2xl md:blur-3xl scale-125 opacity-80 md:opacity-90 brightness-95 saturate-150 pointer-events-none transition-all duration-1000"
                  />
                )
              )}

              {/* Diapositives adjacentes sur les côtés (mode smart / desktop) pour combler le vide */}
              {fitMode === 'smart' && slides.length > 1 && prevSlideIdx >= 0 && (
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Voir la photo précédente"
                  className="hidden lg:flex absolute left-4 xl:left-8 top-1/2 -translate-y-1/2 z-10 w-[18vw] max-w-[280px] aspect-[3/2] rounded-2xl overflow-hidden shadow-2xl border border-white/20 opacity-50 hover:opacity-90 hover:scale-105 transition-all duration-500 cursor-pointer pointer-events-auto group items-center justify-center"
                >
                  {isMediaVideo(slides[prevSlideIdx]) ? (
                    <video
                      src={slides[prevSlideIdx]}
                      autoPlay
                      muted
                      loop
                      playsInline
                      aria-hidden="true"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 pointer-events-none"
                    />
                  ) : (
                    <div
                      style={{ backgroundImage: `url(${slides[prevSlideIdx]})` }}
                      className="w-full h-full bg-cover bg-center group-hover:scale-110 transition-transform duration-700"
                    />
                  )}
                  <div className="absolute inset-0 bg-stone-950/40 group-hover:bg-stone-950/10 transition-colors" />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="w-10 h-10 rounded-full bg-stone-900/85 backdrop-blur-md text-gold flex items-center justify-center shadow-lg border border-gold/40">
                      <ChevronLeft className="w-5 h-5" />
                    </span>
                  </div>
                </button>
              )}

              {fitMode === 'smart' && slides.length > 1 && nextSlideIdx >= 0 && (
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Voir la photo suivante"
                  className="hidden lg:flex absolute right-4 xl:right-8 top-1/2 -translate-y-1/2 z-10 w-[18vw] max-w-[280px] aspect-[3/2] rounded-2xl overflow-hidden shadow-2xl border border-white/20 opacity-50 hover:opacity-90 hover:scale-105 transition-all duration-500 cursor-pointer pointer-events-auto group items-center justify-center"
                >
                  {isMediaVideo(slides[nextSlideIdx]) ? (
                    <video
                      src={slides[nextSlideIdx]}
                      autoPlay
                      muted
                      loop
                      playsInline
                      aria-hidden="true"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 pointer-events-none"
                    />
                  ) : (
                    <div
                      style={{ backgroundImage: `url(${slides[nextSlideIdx]})` }}
                      className="w-full h-full bg-cover bg-center group-hover:scale-110 transition-transform duration-700"
                    />
                  )}
                  <div className="absolute inset-0 bg-stone-950/40 group-hover:bg-stone-950/10 transition-colors" />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="w-10 h-10 rounded-full bg-stone-900/85 backdrop-blur-md text-gold flex items-center justify-center shadow-lg border border-gold/40">
                      <ChevronRight className="w-5 h-5" />
                    </span>
                  </div>
                </button>
              )}

              {/* Surface de la photo ou vidéo active */}
              <div className={cn(
                "relative w-full h-full flex items-center justify-center pointer-events-none overflow-hidden [perspective:1200px]",
                (fitMode === 'smart' || fitMode === 'contain') && "py-10 md:py-14 px-4 md:px-12"
              )}>
                {slides.map((url, idx) => {
                  const isVid = isMediaVideo(url);
                  const isCurrent = idx === currentSlide;
                  const slideClasses = cn(
                    "transition-all pointer-events-auto",
                    fitMode === 'contain' || fitMode === 'smart'
                      ? "absolute max-h-[85vh] w-auto max-w-full lg:max-w-[62vw] rounded-2xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] border border-white/10 object-contain"
                      : "absolute inset-0 w-full h-full object-cover",
                    positionClass,
                    getSlideTransitionClasses(idx, isCurrent)
                  );

                  if (isVid) {
                    return (
                      <video
                        key={idx}
                        src={url}
                        autoPlay
                        muted
                        loop
                        playsInline
                        aria-label={`${media.alt || heading || 'Hero'} ${idx + 1}`}
                        className={slideClasses}
                        onError={handleMediaError}
                      />
                    );
                  }

                  return (
                    <img
                      key={idx}
                      src={url}
                      alt={`${media.alt || heading || 'Hero'} ${idx + 1}`}
                      className={slideClasses}
                      onError={handleMediaError}
                    />
                  );
                })}
              </div>
            </div>
          ) : media.url ? (
            <div className="relative w-full h-full flex items-center justify-center">
              {(fitMode === 'smart' || fitMode === 'contain') && (
                isMediaVideo(media.url) ? (
                  <video
                    src={media.url}
                    autoPlay
                    muted
                    loop
                    playsInline
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover blur-2xl md:blur-3xl scale-125 opacity-80 md:opacity-90 brightness-95 saturate-150 pointer-events-none transition-all duration-1000"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    style={{ backgroundImage: `url(${media.url})` }}
                    className="absolute inset-0 w-full h-full bg-cover bg-center blur-2xl md:blur-3xl scale-125 opacity-80 md:opacity-90 brightness-95 saturate-150 pointer-events-none transition-all duration-1000"
                  />
                )
              )}
              <div className={cn(
                "relative w-full h-full flex items-center justify-center",
                (fitMode === 'smart' || fitMode === 'contain') && "py-10 md:py-14 px-4 md:px-12"
              )}>
                {isMediaVideo(media.url) ? (
                  <video
                    src={media.url}
                    autoPlay
                    muted
                    loop
                    playsInline
                    className={cn(
                      "transition-transform duration-1000",
                      fitMode === 'contain' || fitMode === 'smart'
                        ? "max-h-[85vh] w-auto max-w-full rounded-2xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] border border-white/10 object-contain"
                        : "w-full h-full object-cover",
                      positionClass
                    )}
                    onError={handleMediaError}
                  />
                ) : (
                  <img
                    src={media.url}
                    alt={media.alt || heading || DEFAULT_MEDIA.fallbackAlt}
                    className={cn(
                      "transition-transform duration-1000",
                      fitMode === 'contain' || fitMode === 'smart'
                        ? "max-h-[85vh] w-auto max-w-full rounded-2xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] border border-white/10 object-contain"
                        : "w-full h-full object-cover",
                      positionClass
                    )}
                    onError={handleMediaError}
                  />
                )}
              </div>
            </div>
          ) : null}
        </MotionLazy>
      )}

      {/* ── Background Overlay ────────────────────────────────────────────── */}
      {media?.overlay && (media.url || (media.type === 'carousel' && slides.length > 0)) && (
        <div style={overlayStyle} className="absolute inset-0 z-0 pointer-events-none" />
      )}
      {/* ── Content ─────────────────────────────────────────────────────── */}
      <div
        className={cn(
          'relative z-10 w-full h-full mx-auto px-6 flex flex-col justify-center',
          containerWidthClass,
          layout.alignment === 'left'
            ? 'items-start text-start'
            : layout.alignment === 'right'
              ? 'items-end text-end'
              : 'items-center text-center',
          )}
      >
        <MotionLazy component="motion.div"
          variants={containerVariants}
          initial="hidden"
          animate={isPreview ? 'visible' : undefined}
          whileInView={isPreview ? undefined : 'visible'}
          viewport={{ once: true }}
          className={cn(
            'w-full',
            containerWidthClass,
            layout.alignment === 'left'
              ? 'ms-0'
              : layout.alignment === 'right'
                ? 'me-0'
                : 'mx-auto',
          )}
        >
          <div className={spacingClasses.inner}>
            {badge && (
              <MotionLazy component="motion.span"
                variants={itemVariants}
                className={cn(
                  'inline-block px-4 py-1.5 bg-gold/20 backdrop-blur-md border border-gold/30 rounded-full text-[9px] md:text-[10px] font-black uppercase tracking-[0.3em] text-gold',
                  effects.pulse && 'animate-pulse',
                )}
              >
                {badge}
              </MotionLazy>
            )}

            {/* Changed from motion.h1 to MotionLazy */}
            <MotionLazy component="motion.h1"
              variants={itemVariants}
              className={cn('text-4xl sm:text-6xl md:text-8xl lg:text-9xl font-serif italic leading-[1.1] select-none', textHeading)}
            >
              {heading}
            </MotionLazy>

            {subheading && (
              <MotionLazy component="motion.p"
                variants={itemVariants}
                className={cn(
                  'text-sm md:text-xl font-light tracking-[0.15em] uppercase max-w-2xl mx-auto',
                  textSubheading
                )}
              >
                {subheading}
              </MotionLazy>
            )}

            {body && (
              <MotionLazy component="motion.div" variants={itemVariants} className={cn('text-xs md:text-base max-w-xl mx-auto leading-relaxed md:leading-loose', textBody)}>
                {body}
              </MotionLazy>
            )}

            {(primaryCta || secondaryCta) && (
              <MotionLazy component="motion.div"
                variants={itemVariants}
                className="flex flex-wrap items-center justify-center gap-4 mt-8"
              >
                {primaryCta && (
                  <Button
                    onClick={() => handleNavigate(primaryCta.link)}
                    className="px-8 py-3 text-sm font-bold uppercase tracking-wider"
                  >
                    {primaryCta.label}
                  </Button>
                )}
                {secondaryCta && (
                  <Button
                    onClick={() => handleNavigate(secondaryCta.link)}
                    variant="outline"
                    className="px-8 py-3 text-sm font-bold uppercase tracking-wider"
                  >
                    {secondaryCta.label}
                  </Button>
                )}
              </MotionLazy>
            )}
          </div>
        </MotionLazy>
      </div>

      {/* ── Carousel Dots ─────────────────────────────────────────────────── */}
      {media?.type === 'carousel' && slides.length > 1 && (
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => goToSlide(idx)}
              className={cn(
                "h-2 rounded-full transition-all duration-300",
                idx === currentSlide ? "w-8 bg-gold" : "w-2 bg-white/40 hover:bg-white/70"
              )}
              aria-label={`Slide ${idx + 1}`}
            />
          ))}
        </div>
      )}

      {/* ── Carousel Arrows ────────────────────────────────────────────────── */}
      {media?.type === 'carousel' && slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Diapositive précédente"
            className={cn(
              "absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-20 w-11 h-11 md:w-12 md:h-12 rounded-full bg-stone-900/40 hover:bg-stone-900/80 backdrop-blur-md text-white border border-white/20 flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 shadow-xl cursor-pointer",
              fitMode === 'smart' && "lg:hidden"
            )}
          >
            <ChevronLeft className="w-5 h-5 md:w-6 md:h-6 group-hover:-translate-x-0.5 transition-transform" />
          </button>
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Diapositive suivante"
            className={cn(
              "absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-20 w-11 h-11 md:w-12 md:h-12 rounded-full bg-stone-900/40 hover:bg-stone-900/80 backdrop-blur-md text-white border border-white/20 flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 shadow-xl cursor-pointer",
              fitMode === 'smart' && "lg:hidden"
            )}
          >
            <ChevronRight className="w-5 h-5 md:w-6 md:h-6 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </>
      )}

      {/* ── Scroll Down Indicator ─────────────────────────────────────────── */}
      {layout.showScrollIndicator !== false && (
        <button
          type="button"
          onClick={() => {
            if (isPreview) return;
            const nextSec = containerRef.current?.nextElementSibling as HTMLElement | null;
            if (nextSec && nextSec.id) {
              scrollToId(nextSec.id);
            } else if (nextSec) {
              nextSec.scrollIntoView({ behavior: 'smooth' });
            } else {
              window.scrollTo({ top: window.innerHeight, behavior: 'smooth' });
            }
          }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5 opacity-70 hover:opacity-100 transition-opacity cursor-pointer group"
          aria-label="Défiler vers la section suivante"
        >
          <span className={cn("text-[8px] font-black uppercase tracking-[0.3em] group-hover:tracking-[0.4em] transition-all", isLight ? "text-olive/50" : "text-white/50")}>Défiler</span>
          <ChevronDown className={cn("w-4 h-4 animate-bounce group-hover:scale-125 transition-transform", isLight ? "text-olive/60" : "text-gold")} />
        </button>
      )}
    </section>
  );
};

export default HeroFullscreen;