import React, { useEffect, useRef } from 'react';
import Glide from '@glidejs/glide';
import { isMediaVideo } from '../../lib/utils';

interface HeroCarouselProps {
  urls: string[];
  alt?: string;
}

const HeroCarousel: React.FC<HeroCarouselProps> = ({ urls, alt }) => {
  const glideRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!glideRef.current || urls.length === 0) return;

    const glide = new Glide(glideRef.current, {
      type: 'carousel',
      perView: 3,
      focusAt: 'center',
      gap: 24,
      breakpoints: {
        1280: { perView: 3, gap: 16 },
        1024: { perView: 2, gap: 16 },
        640: { perView: 1, gap: 0 },
      },
    });

    glide.mount();

    return () => {
      glide.destroy();
    };
  }, [urls]);

  if (urls.length === 0) return null;

  return (
    <div className="w-full h-full flex items-center justify-center">
      <div className="glide w-full max-w-7xl px-4" ref={glideRef}>
        <div className="glide__track" data-glide-el="track">
          <ul className="glide__slides">
            {urls.map((url, index) => (
              <li key={index} className="glide__slide">
                <div className="aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl border border-white/10">
                  {isMediaVideo(url) ? (
                    <video
                      src={url}
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <img
                      src={url}
                      alt={`${alt || 'Slide'} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="glide__arrows" data-glide-el="controls">
          <button
            type="button"
            className="glide__arrow glide__arrow--left"
            data-glide-dir="<"
            aria-label="Slide précédente"
          >
            ‹
          </button>
          <button
            type="button"
            className="glide__arrow glide__arrow--right"
            data-glide-dir=">"
            aria-label="Slide suivante"
          >
            ›
          </button>
        </div>
        <div className="glide__bullets" data-glide-el="controls[nav]">
          {urls.map((_, idx) => (
            <button
              key={idx}
              type="button"
              className="glide__bullet"
              data-glide-dir={`=${idx}`}
              aria-label={`Aller à la slide ${idx + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default HeroCarousel;