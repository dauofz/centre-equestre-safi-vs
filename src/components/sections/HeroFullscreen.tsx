import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';
import Glide from '@glidejs/glide';
import { cn, scrollToId, isMediaVideo, handlePhoneCall } from '../../lib/utils';
import { MOTION_EASINGS, DEFAULT_MEDIA } from '../../constants/showcase';
import { ChevronDown, ChevronLeft, ChevronRight, Maximize2, X, ZoomIn, ZoomOut, Volume2, VolumeX, Play, Pause } from 'lucide-react';
import type { ResolvedHeroSection } from '../../types/hero';

const HeroFullscreen: React.FC<{ section: ResolvedHeroSection; isPreview?: boolean }> = ({ section, isPreview }) => {
  const { heading, subheading, body, badge, primaryCta, secondaryCta, media, effects, layout } = section;
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const glideRef = useRef<HTMLDivElement>(null);
  const glideInstanceRef = useRef<Glide | null>(null);
  const [errorCount, setErrorCount] = useState(0);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [lightboxScale, setLightboxScale] = useState(1);
  const [isHeroMuted, setIsHeroMuted] = useState(true);
  const [isHeroPlaying, setIsHeroPlaying] = useState(true);
  const bgVideoRef = useRef<HTMLVideoElement>(null);
  const slideVideosRef = useRef<Record<number, HTMLVideoElement | null>>({});
  const lightboxVideoRef = useRef<HTMLVideoElement>(null);

  // Safely stop and reset lightbox video playback and sound
  const closeLightbox = useCallback(() => {
    if (lightboxVideoRef.current) {
      try {
        lightboxVideoRef.current.pause();
        lightboxVideoRef.current.currentTime = 0;
        lightboxVideoRef.current.removeAttribute('src');
        lightboxVideoRef.current.load();
      } catch {
        // ignore
      }
    }
    setLightboxUrl(null);
    // When closing lightbox, ensure hero background audio stays strictly muted
    setIsHeroMuted(true);
    if (bgVideoRef.current) {
      bgVideoRef.current.muted = true;
    }
    Object.values(slideVideosRef.current).forEach((v) => {
      if (v) v.muted = true;
    });
  }, []);

  // Close lightbox on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
    };
    if (lightboxUrl) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [lightboxUrl, closeLightbox]);

  // ── Parallax ─────────────────────────────────────────────────────────────────
  const { scrollYProgress } = useScroll({
    target: isPreview ? undefined : containerRef,
    offset: ['start start', 'end start'],
  });
  const parallaxSpeed = effects.parallaxSpeed ?? 0.5;
  const y = useTransform(scrollYProgress, [0, 1], [0, 500 * parallaxSpeed]);

const DEFAULT_CAROUSEL_IMAGES = [
  'https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1534067783941-51c9c23ecefd?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1598974357801-cbca100e65d3?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1551884831-bbf3cdc6469e?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1200&q=80',
];

  // ── Carousel Slides & State ──────────────────────────────────────────────────
  const isCarousel = media?.type === 'carousel';
  const [currentSlide, setCurrentSlide] = useState(0);
  const currentSlideRef = useRef(0);

  const rawUrlsKey = JSON.stringify(media?.urls || media?.url || '');

  const slides = useMemo(() => {
    if (!isCarousel) {
      if (media?.urls && media.urls.length > 0) return media.urls;
      if (media?.url) return [media.url];
      return [];
    }
    const rawList = Array.isArray(media?.urls) && media.urls.length > 0
      ? media.urls
      : (media?.url ? [media.url] : []);
    
    // Filter out empty, blank, placeholder, or invalid strings
    const valid = rawList
      .map((u: any) => (typeof u === 'string' ? u.trim() : ''))
      .filter((u: string) => 
        u.length > 0 &&
        u !== 'none' &&
        u !== 'null' &&
        u !== 'undefined' &&
        u !== 'placeholder' &&
        !u.includes('undefined')
      );

    if (valid.length === 0) {
      return DEFAULT_CAROUSEL_IMAGES;
    }

    // Strictly retain the user's uploaded photos:
    // If fewer than 5 photos (e.g. 3 photos), repeat them sequentially so all 5 slides are filled
    // with only the user's photos (never empty black cards, never external fallbacks)
    const repeated: string[] = [];
    let i = 0;
    while (repeated.length < 5) {
      repeated.push(valid[i % valid.length]);
      i++;
    }
    return valid.length > 5 ? valid : repeated;
  }, [isCarousel, rawUrlsKey]);

  const slidesSerialized = useMemo(() => slides.join('|'), [slides]);

  // Render exact 5 slides (filled sequentially with user photos if fewer than 5)
  const displaySlides = useMemo(() => {
    if (!isCarousel || slides.length === 0) return [];
    return slides;
  }, [isCarousel, slides]);

  // Active slide URL for single media fallback
  const currentUrl = !isCarousel
    ? (media?.url || slides[0] || '')
    : (slides.length > 0 ? (slides[currentSlide % slides.length] || slides[0]) : (media?.url || ''));
  const isCurrentVid = isMediaVideo(currentUrl);

  const hasActiveVideo = useMemo(() => {
    if (!isCarousel && isCurrentVid) return true;
    if (isCarousel && slides.length > 0) {
      const activeUrl = slides[currentSlide % slides.length];
      return isMediaVideo(activeUrl);
    }
    return false;
  }, [isCarousel, isCurrentVid, slides, currentSlide]);

  const toggleHeroPlay = useCallback(() => {
    setIsHeroPlaying((prev) => {
      const next = !prev;
      if (!next) {
        // Pausing / stopping video: immediately pause and mute audio everywhere
        if (bgVideoRef.current) {
          bgVideoRef.current.pause();
          bgVideoRef.current.muted = true;
        }
        Object.values(slideVideosRef.current).forEach((v) => {
          if (v) {
            v.pause();
            v.muted = true;
          }
        });
      } else {
        // Resuming playback
        if (bgVideoRef.current) {
          bgVideoRef.current.play().catch(() => {});
          bgVideoRef.current.muted = isHeroMuted;
        }
        const activeSlideIdx = currentSlide % (slides.length || 1);
        const activeVid = slideVideosRef.current[activeSlideIdx];
        if (activeVid) {
          activeVid.play().catch(() => {});
          activeVid.muted = isHeroMuted;
        }
      }
      return next;
    });
  }, [currentSlide, slides.length, isHeroMuted]);

  const toggleHeroSound = useCallback(() => {
    setIsHeroMuted((prev) => {
      const next = !prev;
      if (bgVideoRef.current) {
        bgVideoRef.current.muted = next || !isHeroPlaying;
      }
      const activeSlideIdx = currentSlide % (slides.length || 1);
      const slideVid = slideVideosRef.current[activeSlideIdx];
      if (slideVid) {
        slideVid.muted = next || !isHeroPlaying;
      }
      return next;
    });
  }, [currentSlide, slides.length, isHeroPlaying]);

  // Sync mute and play state across slide changes: non-active slides are always muted
  useEffect(() => {
    const shouldMute = isHeroMuted || !isHeroPlaying;
    if (bgVideoRef.current) {
      bgVideoRef.current.muted = shouldMute;
    }
    const activeIdx = currentSlide % (slides.length || 1);
    Object.entries(slideVideosRef.current).forEach(([idxStr, vid]) => {
      if (vid) {
        const idx = Number(idxStr);
        if (idx === activeIdx) {
          vid.muted = shouldMute;
        } else {
          vid.muted = true;
        }
      }
    });
  }, [currentSlide, isHeroMuted, isHeroPlaying, slides.length]);

  // When lightbox opens with a video, pause and mute background video to prevent dual audio
  useEffect(() => {
    if (lightboxUrl && isMediaVideo(lightboxUrl)) {
      if (bgVideoRef.current) {
        bgVideoRef.current.pause();
        bgVideoRef.current.muted = true;
      }
      Object.values(slideVideosRef.current).forEach((v) => {
        if (v) {
          v.pause();
          v.muted = true;
        }
      });
    }
  }, [lightboxUrl]);

  // Component unmount cleanup: ensure all videos are paused and silenced
  useEffect(() => {
    return () => {
      if (bgVideoRef.current) {
        bgVideoRef.current.pause();
        bgVideoRef.current.muted = true;
      }
      Object.values(slideVideosRef.current).forEach((v) => {
        if (v) {
          v.pause();
          v.muted = true;
        }
      });
      if (lightboxVideoRef.current) {
        lightboxVideoRef.current.pause();
        lightboxVideoRef.current.muted = true;
      }
    };
  }, []);

  // ── Mount Glide.js with 3D Coverflow Plugin (Official glidejs.com) ───────────
  useEffect(() => {
    if (!glideRef.current || !isCarousel || slides.length <= 1) return;

    if (glideInstanceRef.current) {
      try {
        glideInstanceRef.current.destroy();
      } catch {
        // ignore
      }
      glideInstanceRef.current = null;
    }

    // Geometric position-based 3D Coverflow algorithm
    // Finds the slide physically closest to the track center via getBoundingClientRect()
    // Perfectly handles clones, loop wrap-around, and ensures center card is ALWAYS full-scale
    const apply3DCoverflow = () => {
      const root = glideRef.current;
      if (!root) return;
      const track = root.querySelector<HTMLElement>('[data-glide-el="track"]');
      if (!track) return;

      const trackRect = track.getBoundingClientRect();
      const trackCenter = trackRect.left + trackRect.width / 2;

      const allSlides = Array.from(track.querySelectorAll<HTMLElement>('.glide__slide'));
      if (allSlides.length === 0) return;

      // Find the slide whose center is physically closest to the track center
      let centerSlide: HTMLElement | null = null;
      let minDistance = Infinity;

      for (const slide of allSlides) {
        const rect = slide.getBoundingClientRect();
        if (rect.width === 0) continue;
        const slideCenter = rect.left + rect.width / 2;
        const dist = Math.abs(slideCenter - trackCenter);
        if (dist < minDistance) {
          minDistance = dist;
          centerSlide = slide;
        }
      }

      if (!centerSlide) return;

      allSlides.forEach((slide) => {
        const frame = slide.querySelector<HTMLElement>('[data-ref="hero[el]"]');
        const card = slide.querySelector<HTMLElement>('.glide-3d-card');
        const rect = slide.getBoundingClientRect();
        const slideCenter = rect.left + rect.width / 2;
        const offset = slideCenter - trackCenter;
        const slideW = rect.width || 300;
        const slot = offset / slideW;

        if (slide === centerSlide || Math.abs(slot) < 0.40) {
          // ── ACTIVE CENTER CARD: Full size, facing forward, vibrant gold border ──
          if (frame) {
            frame.style.transformOrigin = '50% 50%';
            frame.style.transform = 'perspective(1400px) rotateY(0deg) translateZ(30px) scale(1)';
            frame.style.opacity = '1';
            frame.style.zIndex = '30';
            frame.style.filter = 'brightness(1.05)';
          }
          if (card) {
            card.style.borderColor = 'rgba(212, 175, 55, 0.9)';
            card.style.boxShadow = '0 25px 60px rgba(0, 0, 0, 0.9), 0 0 35px rgba(212, 175, 55, 0.35)';
          }
        } else if (slot < 0) {
          // ── LEFT SIDE CARDS (tilted in perspective, receding into depth) ──
          const absSlot = Math.abs(slot);
          const isSlot1 = absSlot <= 1.45;
          const deg = isSlot1 ? 22 : 32;
          const scale = isSlot1 ? 0.94 : 0.88;
          const opacity = isSlot1 ? 0.88 : 0.70;
          const zIndex = isSlot1 ? 20 : 10;
          const tz = isSlot1 ? -30 : -60;

          if (frame) {
            frame.style.transformOrigin = '50% 50%';
            frame.style.transform = `perspective(1400px) rotateY(${deg}deg) translateZ(${tz}px) scale(${scale})`;
            frame.style.opacity = String(opacity);
            frame.style.zIndex = String(zIndex);
            frame.style.filter = isSlot1 ? 'brightness(0.92)' : 'brightness(0.80)';
          }
          if (card) {
            card.style.borderColor = 'rgba(255, 255, 255, 0.2)';
            card.style.boxShadow = '0 15px 35px rgba(0, 0, 0, 0.7)';
          }
        } else {
          // ── RIGHT SIDE CARDS (tilted in perspective, receding into depth) ──
          const absSlot = Math.abs(slot);
          const isSlot1 = absSlot <= 1.45;
          const deg = isSlot1 ? 22 : 32;
          const scale = isSlot1 ? 0.94 : 0.88;
          const opacity = isSlot1 ? 0.88 : 0.70;
          const zIndex = isSlot1 ? 20 : 10;
          const tz = isSlot1 ? -30 : -60;

          if (frame) {
            frame.style.transformOrigin = '50% 50%';
            frame.style.transform = `perspective(1400px) rotateY(-${deg}deg) translateZ(${tz}px) scale(${scale})`;
            frame.style.opacity = String(opacity);
            frame.style.zIndex = String(zIndex);
            frame.style.filter = isSlot1 ? 'brightness(0.92)' : 'brightness(0.80)';
          }
          if (card) {
            card.style.borderColor = 'rgba(255, 255, 255, 0.2)';
            card.style.boxShadow = '0 15px 35px rgba(0, 0, 0, 0.7)';
          }
        }
      });
    };

    const glide = new Glide(glideRef.current, {
      type: 'carousel',
      focusAt: 'center',
      startAt: currentSlideRef.current % (slides.length || 1),
      perView: 5,
      gap: 24,
      peek: 0,
      autoplay: 3000, // Nonstop automatic rotation!
      hoverpause: false, // Do not pause on hover - continuous rotation!
      keyboard: true,
      animationDuration: 750,
      animationTimingFunc: 'cubic-bezier(0.25, 1, 0.5, 1)',
      touchRatio: 0.5,
      breakpoints: {
        1536: { perView: 5, gap: 24 },
        1280: { perView: 5, gap: 20 },
        1024: { perView: 3, gap: 16 },
        768: { perView: 3, gap: 12 },
        480: { perView: 1, gap: 8, peek: 30 },
      },
    });

    const coverflowPlugin = (glideInst: any, _components: any, events: any) => {
      events.on(['mount.after', 'build.after', 'resize'], () => {
        apply3DCoverflow();
      });
      events.on('run', () => {
        requestAnimationFrame(apply3DCoverflow);
        setTimeout(apply3DCoverflow, 350);
      });
      events.on(['run.after', 'run.offset'], () => {
        const newIdx = glideInst.index % (slides.length || 1);
        currentSlideRef.current = newIdx;
        apply3DCoverflow();

        // Mute non-active videos directly via DOM without causing React re-render
        Object.entries(slideVideosRef.current).forEach(([idxStr, vid]) => {
          if (vid) {
            const idx = Number(idxStr);
            vid.muted = idx === newIdx ? isHeroMuted : true;
          }
        });

        try {
          glideInst.play(3000);
        } catch {
          // ignore
        }
      });
      return {};
    };

    try {
      glide.mount({ Coverflow: coverflowPlugin });
      glideInstanceRef.current = glide;
      requestAnimationFrame(() => {
        apply3DCoverflow();
        setTimeout(apply3DCoverflow, 100);
      });
    } catch (e) {
      console.warn('Glide mount warning:', e);
    }

    return () => {
      try {
        glide.destroy();
      } catch {
        // ignore
      }
      glideInstanceRef.current = null;
    };
  }, [isCarousel, slidesSerialized, media?.autoPlayDelay]);

  const nextSlide = useCallback(() => {
    if (slides.length <= 1) return;
    if (glideInstanceRef.current) {
      glideInstanceRef.current.go('>');
      try {
        glideInstanceRef.current.play(3000);
      } catch {
        // ignore
      }
    }
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    if (slides.length <= 1) return;
    if (glideInstanceRef.current) {
      glideInstanceRef.current.go('<');
      try {
        glideInstanceRef.current.play(3000);
      } catch {
        // ignore
      }
    }
  }, [slides.length]);

  const goToSlide = useCallback((idx: number) => {
    if (idx < 0 || idx >= slides.length) return;
    currentSlideRef.current = idx;
    if (glideInstanceRef.current) {
      glideInstanceRef.current.go(`=${idx}`);
      try {
        glideInstanceRef.current.play(3000);
      } catch {
        // ignore
      }
    }
  }, [slides.length]);

  // ── CTA Navigation ───────────────────────────────────────────────────────────
  const handleNavigate = useCallback((link?: string, fallbackAnchor?: string) => {
    const target = (link || fallbackAnchor || '').trim();
    if (!target) return;
    if (target.startsWith('http')) {
      window.open(target, '_blank', 'noopener,noreferrer');
    } else if (target.startsWith('#')) {
      scrollToId(target.substring(1));
    } else if (target.startsWith('tel:')) {
      handlePhoneCall(target);
    } else if (['services', 'cours', 'contact', 'tarifs', 'galerie', 'heritage', 'hero', 'valeurs', 'actualites'].includes(target.toLowerCase())) {
      scrollToId(target);
    } else {
      window.location.href = target;
    }
  }, []);

  const handleMediaError = useCallback((e?: React.SyntheticEvent<HTMLImageElement>) => {
    setErrorCount((prev) => prev + 1);
    if (e && e.currentTarget) {
      const fallback = DEFAULT_CAROUSEL_IMAGES[0];
      if (e.currentTarget.src !== fallback) {
        e.currentTarget.src = fallback;
      }
    }
  }, []);

  // ── Animation variants ───────────────────────────────────────────────────────
  const reduced = (isPreview ? false : prefersReducedMotion) || effects.fallbackReducedMotion;
  const scrollAnim = effects.scrollAnimation || 'fade';

  const containerVariants = useMemo(
    () => ({
      hidden: { opacity: scrollAnim === 'none' ? 1 : 0 },
      visible: {
        opacity: 1,
        transition: {
          staggerChildren: (effects.staggerDelay || 200) / 1000,
          delayChildren: 0.2,
        },
      },
    }),
    [scrollAnim, effects.staggerDelay]
  );

  const easing = useMemo(
    () => (MOTION_EASINGS.includes(effects.easing || '') ? effects.easing : 'easeOut'),
    [effects.easing]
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

    if (reduced) {
      base.visible.transition = {
        type: 'tween' as const,
        duration: 0.3,
        ease: easing,
      };
    }

    return base;
  }, [scrollAnim, reduced, easing]);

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
  const textSubheading = isLight ? 'text-olive/70' : 'text-white/95';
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
  const fitMode = media?.fit || 'cover';
  const positionClass = useMemo(() => {
    switch (media?.position) {
      case 'top': return 'object-top';
      case 'bottom': return 'object-bottom';
      case 'left': return 'object-left';
      case 'right': return 'object-right';
      case 'center':
      default:
        return 'object-center';
    }
  }, [media?.position]);

  const isAlignLeft = layout.alignment === 'left';
  const isAlignRight = layout.alignment === 'right';

  return (
    <section
      ref={containerRef}
      className={cn(
        'relative w-full min-h-[100dvh] flex flex-col justify-between items-center overflow-hidden',
        bgTypeClass,
        spacingClasses.section
      )}
    >
      {/* ── Background Gradients & Ambient Glow ────────────────────────────── */}
      <div className="absolute inset-0 bg-stone-950/40 pointer-events-none z-[1]" />
      <div className="absolute inset-0 bg-gradient-to-b from-stone-950/80 via-transparent to-stone-950/90 pointer-events-none z-[1]" />
      {media?.overlay && (
        <div style={overlayStyle} className="absolute inset-0 z-[1] pointer-events-none" />
      )}

      {/* ── Case A: Single Background Media (if not carousel and has media) ─── */}
      {!isCarousel && media && media.type !== 'none' && currentUrl && (
        <div
          style={{ transform: (effects.parallaxSpeed && !isPreview) ? `translateY(${y}px)` : undefined }}
          className="absolute inset-0 z-0 overflow-hidden pointer-events-none"
        >
          {(fitMode === 'smart' || fitMode === 'contain') && (
            isCurrentVid ? (
              <video
                src={currentUrl}
                autoPlay
                muted
                loop
                playsInline
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover blur-2xl md:blur-3xl scale-110 opacity-80 md:opacity-90 brightness-95 saturate-150 pointer-events-none transition-all duration-1000"
              />
            ) : (
              <div
                aria-hidden="true"
                style={{ backgroundImage: `url(${currentUrl})` }}
                className="absolute inset-0 w-full h-full bg-cover bg-center blur-2xl md:blur-3xl scale-110 opacity-80 md:opacity-90 brightness-95 saturate-150 pointer-events-none transition-all duration-1000"
              />
            )
          )}
          <div className="absolute inset-0 w-full h-full flex items-center justify-center pointer-events-none overflow-hidden">
            {isCurrentVid ? (
              <video
                ref={bgVideoRef}
                key={`vid-${currentUrl}`}
                src={currentUrl}
                autoPlay
                muted={isHeroMuted}
                loop
                playsInline
                className={cn(
                  'w-full h-full pointer-events-none transition-all duration-700',
                  (fitMode === 'contain' || fitMode === 'smart') ? 'object-contain' : 'object-cover',
                  positionClass
                )}
                onError={handleMediaError}
              />
            ) : (
              <img
                key={`img-${currentUrl}`}
                src={currentUrl}
                alt={media.alt || heading || DEFAULT_MEDIA.fallbackAlt}
                className={cn(
                  'w-full h-full pointer-events-none transition-all duration-700',
                  (fitMode === 'contain' || fitMode === 'smart') ? 'object-contain' : 'object-cover',
                  positionClass
                )}
                onError={handleMediaError}
              />
            )}
          </div>
        </div>
      )}

      {/* ── Main Hero Content Wrapper (always rendered with relative z-10) ── */}
      <div
        className={cn(
          'relative z-10 w-full my-auto flex flex-col justify-center',
          !isCarousel && containerWidthClass,
          isAlignLeft
            ? 'items-start text-start'
            : isAlignRight
              ? 'items-end text-end'
              : 'items-center text-center',
        )}
      >
        {/* ══════════════════════════════════════════════════════════════════════
            GLIDE.JS 3D COVERFLOW SLIDER (Full Width 5-Card Stage)
            ══════════════════════════════════════════════════════════════════════ */}
        {isCarousel && slides.length > 1 && (
          <div
            ref={glideRef}
            className="slider slider--big glide relative w-full max-w-[1800px] mx-auto px-4 sm:px-8 md:px-12 mb-6 sm:mb-8 select-none"
            data-component="hero"
          >
            {/* 3D Track: Clean padding without negative margins so tilted card corners and borders are never clipped */}
            <div className="frames glide__track glide-3d-track overflow-hidden py-6 sm:py-8 md:py-10" data-glide-el="track">
              <ul className="frames__list glide__slides flex items-center">
                {displaySlides.map((url, idx) => (
                  <li key={idx} className="frames__item glide__slide glide-3d-item flex-shrink-0">
                    <div
                      className="frame glide-3d-frame relative w-full h-[440px] sm:h-[500px] md:h-[560px] lg:h-[600px] xl:h-[640px] rounded-2xl overflow-visible cursor-pointer"
                      data-ref="hero[el]"
                      onClick={() => {
                        const targetSlide = idx % slides.length;
                        if ((currentSlideRef.current % slides.length) !== targetSlide) {
                          goToSlide(targetSlide);
                        } else {
                          setLightboxUrl(url);
                          setLightboxScale(1);
                        }
                      }}
                    >
                      {/* Interactive Hover Zoom Card Container with permanent 2px border and active gold styling */}
                      <div className="glide-3d-card group relative w-full h-full rounded-2xl overflow-hidden border-2 border-white/20 hover:border-[#d4af37] bg-stone-900 shadow-[0_20px_50px_rgba(0,0,0,0.8)] hover:shadow-[0_30px_70px_rgba(0,0,0,0.95)] hover:ring-2 hover:ring-[#d4af37]/50 transition-all duration-500 ease-out hover:scale-[1.03] z-10 hover:z-50">
                        {isMediaVideo(url) ? (
                          <video
                            ref={(el) => { slideVideosRef.current[idx % slides.length] = el; }}
                            src={url}
                            autoPlay
                            muted={(currentSlideRef.current % slides.length) === (idx % slides.length) ? isHeroMuted : true}
                            loop
                            playsInline
                            className={cn('w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105', positionClass)}
                          />
                        ) : (
                          <img
                            src={url}
                            alt={`${media?.alt || heading || 'Slide'} ${(idx % slides.length) + 1}`}
                            className={cn('w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105', positionClass)}
                            onError={(e) => {
                              handleMediaError(e);
                              const fallback = DEFAULT_CAROUSEL_IMAGES[idx % DEFAULT_CAROUSEL_IMAGES.length];
                              if (e.currentTarget.src !== fallback) {
                                e.currentTarget.src = fallback;
                              }
                            }}
                          />
                        )}
                        <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-2xl pointer-events-none" />
                        <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-black/15 to-stone-950/25 group-hover:from-stone-950/50 pointer-events-none transition-colors duration-500" />

                        {/* Hover Zoom / Visionner Badge / Button */}
                        <div
                          className="absolute top-4 right-4 z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/70 hover:bg-black/90 backdrop-blur-md border border-white/30 text-white text-xs font-semibold tracking-wider opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-1 group-hover:translate-y-0 shadow-lg cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation();
                            setLightboxUrl(url);
                            setLightboxScale(1);
                          }}
                        >
                          {isMediaVideo(url) ? (
                            <>
                              <Play className="w-3.5 h-3.5 text-[#e5c158] fill-[#e5c158]" />
                              <span className="text-[11px] text-[#e5c158]">Visionner</span>
                            </>
                          ) : (
                            <>
                              <Maximize2 className="w-3.5 h-3.5 text-[#e5c158]" />
                              <span className="hidden sm:inline text-[11px] text-[#e5c158]">Agrandir</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Title Overlaid Directly in the Center Frame (like "Glide" on glidejs.com in PJ 2) */}
            <div className="hero__heading absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none text-center z-30 w-full max-w-4xl px-4 select-none">
              <motion.h1
                variants={itemVariants}
                className={cn(
                  'font-serif italic text-4xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl leading-[1.08] drop-shadow-[0_4px_30px_rgba(0,0,0,1)] drop-shadow-[0_2px_10px_rgba(0,0,0,1)] tracking-normal my-2',
                  textHeading
                )}
              >
                {heading}
              </motion.h1>
            </div>

            {/* Circular Navigation Arrows on left & right (PJ 2 / Glide.js) */}
            <div className="slider__arrows pointer-events-none" data-glide-el="controls">
              <button
                type="button"
                data-glide-dir="<"
                onClick={prevSlide}
                aria-label="Diapositive précédente"
                className="slider__arrow slider__arrow--prev glide__arrow glide__arrow--prev absolute left-1 sm:left-3 md:left-5 lg:left-6 top-1/2 -translate-y-1/2 z-40 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-stone-900/80 hover:bg-stone-900 active:scale-95 backdrop-blur-md text-white border border-white/20 flex items-center justify-center transition-all duration-300 hover:scale-110 shadow-2xl cursor-pointer pointer-events-auto group"
              >
                <ChevronLeft className="w-6 h-6 sm:w-7 sm:h-7 group-hover:-translate-x-0.5 transition-transform" />
              </button>
              <button
                type="button"
                data-glide-dir=">"
                onClick={nextSlide}
                aria-label="Diapositive suivante"
                className="slider__arrow slider__arrow--next glide__arrow glide__arrow--next absolute right-1 sm:right-3 md:right-5 lg:right-6 top-1/2 -translate-y-1/2 z-40 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-stone-900/80 hover:bg-stone-900 active:scale-95 backdrop-blur-md text-white border border-white/20 flex items-center justify-center transition-all duration-300 hover:scale-110 shadow-2xl cursor-pointer pointer-events-auto group"
              >
                <ChevronRight className="w-6 h-6 sm:w-7 sm:h-7 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════════
            TEXT CONTENT & CTA BUTTONS (Below Carousel as in PJ 2)
            ══════════════════════════════════════════════════════════════════════ */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={isPreview ? 'visible' : undefined}
          whileInView={isPreview ? undefined : 'visible'}
          viewport={{ once: true }}
          className={cn(
            'w-full max-w-4xl mx-auto px-4',
            isAlignLeft ? 'text-start items-start' : isAlignRight ? 'text-end items-end' : 'text-center items-center'
          )}
        >
          <div className={cn(spacingClasses.inner, 'flex flex-col', isAlignLeft ? 'items-start text-start' : isAlignRight ? 'items-end text-end' : 'items-center text-center')}>
            
            {/* If NOT carousel, show Heading here */}
            {(!isCarousel || slides.length <= 1) && (
              <motion.h1
                variants={itemVariants}
                className={cn(
                  'text-5xl sm:text-7xl md:text-8xl lg:text-[7.5rem] xl:text-[8rem] font-serif italic leading-[1.05] select-none drop-shadow-[0_4px_30px_rgba(0,0,0,0.95)] drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] tracking-normal my-2',
                  textHeading
                )}
              >
                {heading}
              </motion.h1>
            )}

            {/* Badge */}
            {badge && (
              <motion.span
                variants={itemVariants}
                className={cn(
                  'inline-flex items-center justify-center px-6 py-2 rounded-full border border-[#d4af37]/60 bg-stone-900/60 backdrop-blur-md text-[11px] sm:text-xs font-black uppercase tracking-[0.25em] md:tracking-[0.35em] text-[#e5c158] shadow-xl mb-4',
                  effects.pulse && 'animate-pulse'
                )}
              >
                {badge}
              </motion.span>
            )}

            {/* Subheading */}
            {subheading && (
              <motion.p
                variants={itemVariants}
                className={cn(
                  'text-xs sm:text-sm md:text-base font-light tracking-[0.18em] sm:tracking-[0.25em] uppercase max-w-2xl mx-auto drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)] leading-relaxed mt-2 mb-4',
                  textSubheading
                )}
              >
                {subheading}
              </motion.p>
            )}

            {/* Body */}
            {body && (
              <motion.div
                variants={itemVariants}
                className={cn('text-xs md:text-sm max-w-xl mx-auto leading-relaxed mb-4', textBody)}
              >
                {body}
              </motion.div>
            )}

            {/* Side-by-Side CTA Buttons */}
            {(primaryCta || secondaryCta) && (
              <motion.div
                variants={itemVariants}
                className={cn(
                  'flex flex-row flex-wrap items-center gap-4 sm:gap-6 mt-4 w-full pointer-events-auto',
                  isAlignLeft ? 'justify-start' : isAlignRight ? 'justify-end' : 'justify-center'
                )}
              >
                {primaryCta && (
                  <button
                    type="button"
                    onClick={() => handleNavigate(primaryCta.link, 'services')}
                    className="inline-flex items-center justify-center px-8 sm:px-10 py-3.5 sm:py-4 rounded-full bg-[#967035] hover:bg-[#85632d] active:scale-95 text-white font-bold text-xs sm:text-sm uppercase tracking-widest transition-all duration-300 shadow-xl shadow-black/50 hover:shadow-[#967035]/40 hover:scale-105 cursor-pointer whitespace-nowrap min-w-[200px]"
                  >
                    {primaryCta.label || 'Découvrir nos cours'}
                  </button>
                )}
                {secondaryCta && (
                  <button
                    type="button"
                    onClick={() => handleNavigate(secondaryCta.link, 'contact')}
                    className="inline-flex items-center justify-center px-8 sm:px-10 py-3.5 sm:py-4 rounded-full bg-stone-900/40 hover:bg-stone-900/70 active:scale-95 border border-white/40 hover:border-white/80 backdrop-blur-md text-white font-bold text-xs sm:text-sm uppercase tracking-widest transition-all duration-300 shadow-xl shadow-black/50 hover:scale-105 cursor-pointer whitespace-nowrap min-w-[200px]"
                  >
                    {secondaryCta.label || 'Nous contacter'}
                  </button>
                )}
              </motion.div>
            )}

            {/* Bullets Navigation */}
            {isCarousel && slides.length > 1 && (
              <div className="glide__bullets flex items-center justify-center gap-2 pt-2" data-glide-el="controls[nav]">
                {slides.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    data-glide-dir={`=${idx}`}
                    onClick={() => goToSlide(idx)}
                    className={cn(
                      'glide__bullet h-2 rounded-full transition-all duration-300 cursor-pointer',
                      (currentSlide % slides.length) === idx ? 'w-8 bg-[#967035]' : 'w-2.5 bg-white/40 hover:bg-white/70'
                    )}
                    aria-label={`Aller à la diapositive ${idx + 1}`}
                  />
                ))}
              </div>
            )}

          </div>
        </motion.div>
      </div>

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
          className="relative z-20 mt-4 mb-2 flex flex-col items-center gap-1 opacity-70 hover:opacity-100 transition-opacity cursor-pointer group pointer-events-auto"
          aria-label="Défiler vers la section suivante"
        >
          <span className={cn('text-[8px] font-black uppercase tracking-[0.3em] group-hover:tracking-[0.4em] transition-all', isLight ? 'text-olive/50' : 'text-white/50')}>Défiler</span>
          <ChevronDown className={cn('w-4 h-4 animate-bounce group-hover:scale-125 transition-transform', isLight ? 'text-olive/60' : 'text-[#d4af37]')} />
        </button>
      )}

      {/* ── Video Playback & Sound Control Bar ─────────────────────────────── */}
      {hasActiveVideo && (
        <div className="absolute bottom-6 right-6 z-30 flex items-center gap-2 pointer-events-auto">
          {/* Play / Pause Toggle */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleHeroPlay();
            }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-black/60 hover:bg-black/85 backdrop-blur-md border border-white/20 hover:border-[#d4af37]/60 text-white transition-all duration-300 shadow-2xl group cursor-pointer"
            title={isHeroPlaying ? "Mettre en pause la vidéo" : "Lire la vidéo"}
            aria-label={isHeroPlaying ? "Mettre en pause" : "Lire"}
          >
            {isHeroPlaying ? (
              <>
                <Pause className="w-4 h-4 text-white/70 group-hover:text-[#d4af37] transition-colors" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-white/80 group-hover:text-white hidden sm:inline">
                  Pause
                </span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 text-[#d4af37] fill-[#d4af37] transition-colors ml-0.5" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#d4af37]">
                  Lecture
                </span>
              </>
            )}
          </button>

          {/* Sound Toggle */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleHeroSound();
            }}
            className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-black/60 hover:bg-black/85 backdrop-blur-md border border-white/20 hover:border-[#d4af37]/60 text-white transition-all duration-300 shadow-2xl group cursor-pointer"
            title={isHeroMuted ? "Activer le son de la vidéo" : "Couper le son de la vidéo"}
            aria-label={isHeroMuted ? "Activer le son" : "Couper le son"}
          >
            {isHeroMuted ? (
              <>
                <VolumeX className="w-4 h-4 text-white/70 group-hover:text-[#d4af37] transition-colors" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-white/80 group-hover:text-white">
                  Activer le son
                </span>
              </>
            ) : (
              <>
                <div className="relative">
                  <Volume2 className="w-4 h-4 text-[#d4af37] animate-pulse" />
                  <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#d4af37]">
                  Son activé
                </span>
              </>
            )}
          </button>
        </div>
      )}

      {/* ── High-Resolution Lightbox Modal Zoom ───────────────────────────── */}
      {lightboxUrl && (
        <div
          role="dialog"
          aria-label="Agrandissement de l'image"
          className="fixed inset-0 z-[99999] bg-black/95 backdrop-blur-2xl flex flex-col items-center justify-center p-4 sm:p-6"
          onClick={closeLightbox}
        >
          {/* Controls Bar */}
          <div
            className="absolute top-4 right-4 sm:top-6 sm:right-6 z-50 flex items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxScale((s) => (s > 1 ? 1 : 1.5))}
              className="p-3 rounded-full bg-stone-900/80 hover:bg-stone-800 text-white border border-white/20 transition-all hover:scale-110 shadow-xl cursor-pointer"
              aria-label={lightboxScale > 1 ? 'Zoom arrière' : 'Zoom avant'}
            >
              {lightboxScale > 1 ? <ZoomOut className="w-5 h-5 text-[#e5c158]" /> : <ZoomIn className="w-5 h-5 text-[#e5c158]" />}
            </button>
            <button
              type="button"
              onClick={closeLightbox}
              className="p-3 rounded-full bg-stone-900/80 hover:bg-red-950/80 text-white border border-white/20 hover:border-red-500/50 transition-all hover:scale-110 shadow-xl cursor-pointer"
              aria-label="Fermer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Media Content */}
          <div
            className="relative max-w-6xl max-h-[85vh] w-full flex items-center justify-center overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {isMediaVideo(lightboxUrl) ? (
              <video
                ref={lightboxVideoRef}
                key={lightboxUrl}
                src={lightboxUrl}
                controls
                autoPlay
                playsInline
                className="max-w-full max-h-[85vh] rounded-2xl shadow-2xl border border-white/20 object-contain transition-transform duration-300"
                style={{ transform: `scale(${lightboxScale})` }}
                onPause={() => {
                  if (bgVideoRef.current) bgVideoRef.current.muted = true;
                  Object.values(slideVideosRef.current).forEach((v) => { if (v) v.muted = true; });
                }}
              />
            ) : (
              <img
                src={lightboxUrl}
                alt="Image agrandie"
                className="max-w-full max-h-[85vh] rounded-2xl shadow-2xl border border-white/20 object-contain transition-transform duration-300 cursor-zoom-in"
                style={{ transform: `scale(${lightboxScale})` }}
                onClick={() => setLightboxScale((s) => (s > 1 ? 1 : 1.5))}
              />
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default HeroFullscreen;