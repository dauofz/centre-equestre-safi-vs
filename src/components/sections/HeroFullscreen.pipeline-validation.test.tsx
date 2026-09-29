import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';

/**
 * Validation runtime — hero_fullscreen pipeline
 * Teste directement le composant HeroFullscreen avec des props contrôlées.
 * Pas de Firebase, pas d'auth → preuve déterministe.
 */

// Mock i18next
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'fr' },
  }),
}));

// Mock motion/react — on rend les enfants sans animation
const motionMock = vi.hoisted(() => ({
  div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  span: ({ children, ...props }: any) => <span {...props}>{children}</span>,
  p: ({ children, ...props }: any) => <p {...props}>{children}</p>,
  h1: ({ children, ...props }: any) => <h1 {...props}>{children}</h1>,
}));

vi.mock('motion/react', () => ({
  default: { motion: motionMock },
  motion: motionMock,
  AnimatePresence: ({ children }: any) => <>{children}</>,
  useScroll: () => ({ scrollYProgress: { get: () => 0 } }),
  useTransform: () => 0,
  useReducedMotion: () => false,
}));

vi.mock('../ui/MotionLazy', () => ({
  MotionLazy: ({ component, children, ...props }: any) => {
    const Tag = component?.replace('motion.', '') || 'div';
    return React.createElement(Tag, props, children);
  },
}));

// Mock Button
vi.mock('../ui/Button', () => ({
  Button: ({ children, ...props }: any) => <button {...props}>{children}</button>,
}));

// Mock utils
vi.mock('../../lib/utils', async (importOriginal) => {
  const actual: any = await importOriginal();
  return {
    ...actual,
    cn: (...args: any[]) => args.filter(Boolean).join(' '),
    scrollToId: vi.fn((id: string) => {
      const el = document.getElementById(id);
      if (el) {
        window.scrollTo({ top: 100, behavior: 'smooth' as any });
      }
    }),
  };
});

// Import du composant réel
import HeroFullscreen from './HeroFullscreen';
import type { ResolvedHeroSection } from '../../types/hero';

// ─── Fixture ──────────────────────────────────────────────────────────────

const makeHero = (overrides: Partial<ResolvedHeroSection> = {}): ResolvedHeroSection => ({
  id: 'test-hero',
  type: 'hero_fullscreen',
  order: 10,
  isActive: true,
  visibility: 'all',
  heading: 'Titre Test',
  subheading: 'Sous-titre',
  body: '',
  badge: 'Badge',
  primaryCta: { label: 'CTA', link: '/lien' },
  secondaryCta: undefined,
  media: undefined,
  layout: {
    bgType: 'dark',
    alignment: 'center',
    containerWidth: 'standard',
    spacing: 'standard',
  },
  effects: {
    scrollAnimation: 'none',
    hoverEffect: 'none',
    parallaxSpeed: 0,
    staggerDelay: 0,
    duration: 0,
    easing: 'easeOut',
    pulse: false,
  },
  ...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────

describe('HeroFullscreen — Pipeline runtime validation', () => {

  // ══════════════════════════════════════════════════════════════════════════════
  // POINT 1 : bgType agit sur le fond
  // ══════════════════════════════════════════════════════════════════════════════

  describe('POINT 1 — bgType contrôle le fond', () => {

    it('bgType=dark → section a bg-stone-950', () => {
      const hero = makeHero({ layout: { ...makeHero().layout, bgType: 'dark' } });
      const { container } = render(<HeroFullscreen section={hero} />);
      const section = container.querySelector('section')!;
      expect(section.className).toContain('bg-stone-950');
    });

    it('bgType=light → section a bg-stone-100', () => {
      const hero = makeHero({ layout: { ...makeHero().layout, bgType: 'light' } });
      const { container } = render(<HeroFullscreen section={hero} />);
      const section = container.querySelector('section')!;
      expect(section.className).toContain('bg-stone-100');
    });

    it('bgType=gradient → section a bg-gradient-to-br', () => {
      const hero = makeHero({ layout: { ...makeHero().layout, bgType: 'gradient' } });
      const { container } = render(<HeroFullscreen section={hero} />);
      const section = container.querySelector('section')!;
      expect(section.className).toContain('bg-gradient-to-br');
    });

    it('bgType=transparent → section a bg-transparent', () => {
      const hero = makeHero({ layout: { ...makeHero().layout, bgType: 'transparent' } });
      const { container } = render(<HeroFullscreen section={hero} />);
      const section = container.querySelector('section')!;
      expect(section.className).toContain('bg-transparent');
    });

    it('bgType=light produit un overlay blanc/cream (pas noir)', () => {
      const hero = makeHero({
        layout: { ...makeHero().layout, bgType: 'light' },
        media: { type: 'image', url: 'https://example.com/img.jpg', overlay: true, overlayOpacity: 0.4 },
      });
      const { container } = render(<HeroFullscreen section={hero} />);
      // L'overlay div doit exister avec backgroundColor contenant 245,245,240
      const overlayDivs = container.querySelectorAll('div[style]');
      let foundLightOverlay = false;
      overlayDivs.forEach(d => {
        const style = d.getAttribute('style') || '';
        if (style.includes('245, 245, 240') || style.includes('245,245,240')) {
          foundLightOverlay = true;
        }
      });
      expect(foundLightOverlay).toBeTruthy();
    });

    it('bgType=dark produit un overlay noir rgba(12,10,9,...)', () => {
      const hero = makeHero({
        layout: { ...makeHero().layout, bgType: 'dark' },
        media: { type: 'image', url: 'https://example.com/img.jpg', overlay: true, overlayOpacity: 0.4 },
      });
      const { container } = render(<HeroFullscreen section={hero} />);
      const overlayDivs = container.querySelectorAll('div[style]');
      let foundDarkOverlay = false;
      overlayDivs.forEach(d => {
        const style = d.getAttribute('style') || '';
        if (style.includes('rgba(12, 10, 9') || style.includes('rgba(12,10,9')) {
          foundDarkOverlay = true;
        }
      });
      expect(foundDarkOverlay).toBeTruthy();
    });

    it('bgType=light change la couleur du texte en olive (pas blanc)', () => {
      const hero = makeHero({ layout: { ...makeHero().layout, bgType: 'light' } });
      const { container } = render(<HeroFullscreen section={hero} />);
      const h1 = container.querySelector('h1')!;
      expect(h1.className).toContain('text-olive');
      expect(h1.className).not.toContain('text-white');
    });

    it('bgType=dark produit du texte blanc', () => {
      const hero = makeHero({ layout: { ...makeHero().layout, bgType: 'dark' } });
      const { container } = render(<HeroFullscreen section={hero} />);
      const h1 = container.querySelector('h1')!;
      expect(h1.className).toContain('text-white');
    });
  });

  // ══════════════════════════════════════════════════════════════════════════════
  // POINT 2 : containerWidth contrôle la largeur
  // ══════════════════════════════════════════════════════════════════════════════

  describe('POINT 2 — containerWidth contrôle la largeur', () => {

    it('containerWidth=narrow → max-w-3xl', () => {
      const hero = makeHero({ layout: { ...makeHero().layout, containerWidth: 'narrow' } });
      const { container } = render(<HeroFullscreen section={hero} />);
      const contentDivs = container.querySelectorAll('.relative.z-10');
      let found = false;
      contentDivs.forEach(d => { if (d.className.includes('max-w-3xl')) found = true; });
      expect(found).toBeTruthy();
    });

    it('containerWidth=standard → max-w-5xl', () => {
      const hero = makeHero({ layout: { ...makeHero().layout, containerWidth: 'standard' } });
      const { container } = render(<HeroFullscreen section={hero} />);
      const contentDivs = container.querySelectorAll('.relative.z-10');
      let found = false;
      contentDivs.forEach(d => { if (d.className.includes('max-w-5xl')) found = true; });
      expect(found).toBeTruthy();
    });

    it('containerWidth=wide → max-w-7xl', () => {
      const hero = makeHero({ layout: { ...makeHero().layout, containerWidth: 'wide' } });
      const { container } = render(<HeroFullscreen section={hero} />);
      const contentDivs = container.querySelectorAll('.relative.z-10');
      let found = false;
      contentDivs.forEach(d => { if (d.className.includes('max-w-7xl')) found = true; });
      expect(found).toBeTruthy();
    });

    it('containerWidth=full → max-w-none', () => {
      const hero = makeHero({ layout: { ...makeHero().layout, containerWidth: 'full' } });
      const { container } = render(<HeroFullscreen section={hero} />);
      const contentDivs = container.querySelectorAll('.relative.z-10');
      let found = false;
      contentDivs.forEach(d => { if (d.className.includes('max-w-none')) found = true; });
      expect(found).toBeTruthy();
    });

    it('containerWidth narrow ≠ wide (preuve de différenciation)', () => {
      const heroNarrow = makeHero({ layout: { ...makeHero().layout, containerWidth: 'narrow' } });
      const heroWide = makeHero({ layout: { ...makeHero().layout, containerWidth: 'wide' } });

      const { container: c1 } = render(<HeroFullscreen section={heroNarrow} />);
      const narrowDivs = c1.querySelectorAll('.relative.z-10');
      let narrowClass = '';
      narrowDivs.forEach(d => { narrowClass = d.className; });

      const { container: c2 } = render(<HeroFullscreen section={heroWide} />);
      const wideDivs = c2.querySelectorAll('.relative.z-10');
      let wideClass = '';
      wideDivs.forEach(d => { wideClass = d.className; });

      expect(narrowClass).toContain('max-w-3xl');
      expect(wideClass).toContain('max-w-7xl');
      expect(narrowClass).not.toBe(wideClass);
    });
  });

  // ══════════════════════════════════════════════════════════════════════════════
  // POINT 3 : spacing contrôle l'espacement vertical
  // ══════════════════════════════════════════════════════════════════════════════

  describe('POINT 3 — spacing contrôle l\'espacement vertical', () => {

    it('spacing=none → py-0 sur la section', () => {
      const hero = makeHero({ layout: { ...makeHero().layout, spacing: 'none' } });
      const { container } = render(<HeroFullscreen section={hero} />);
      const section = container.querySelector('section')!;
      expect(section.className).toContain('py-0');
    });

    it('spacing=small → py-8 md:py-12 sur la section', () => {
      const hero = makeHero({ layout: { ...makeHero().layout, spacing: 'small' } });
      const { container } = render(<HeroFullscreen section={hero} />);
      const section = container.querySelector('section')!;
      expect(section.className).toContain('py-8');
    });

    it('spacing=standard → py-20 md:py-28 sur la section', () => {
      const hero = makeHero({ layout: { ...makeHero().layout, spacing: 'standard' } });
      const { container } = render(<HeroFullscreen section={hero} />);
      const section = container.querySelector('section')!;
      expect(section.className).toContain('py-20');
    });

    it('spacing=large → py-32 md:py-40 sur la section', () => {
      const hero = makeHero({ layout: { ...makeHero().layout, spacing: 'large' } });
      const { container } = render(<HeroFullscreen section={hero} />);
      const section = container.querySelector('section')!;
      expect(section.className).toContain('py-32');
    });

    it('spacing contrôle aussi l\'espace interne (space-y)', () => {
      const heroNone = makeHero({ layout: { ...makeHero().layout, spacing: 'none' } });
      const heroLarge = makeHero({ layout: { ...makeHero().layout, spacing: 'large' } });

      const { container: c1 } = render(<HeroFullscreen section={heroNone} />);
      const innerNone = c1.querySelector('section .space-y-2');
      expect(innerNone).toBeTruthy(); // none → space-y-2

      const { container: c2 } = render(<HeroFullscreen section={heroLarge} />);
      const innerLarge = c2.querySelector('section .space-y-10');
      expect(innerLarge).toBeTruthy(); // large → space-y-10
    });

    it('spacing none ≠ large (preuve de différenciation)', () => {
      const heroNone = makeHero({ layout: { ...makeHero().layout, spacing: 'none' } });
      const heroLarge = makeHero({ layout: { ...makeHero().layout, spacing: 'large' } });

      const { container: c1 } = render(<HeroFullscreen section={heroNone} />);
      const s1 = c1.querySelector('section')!.className;

      const { container: c2 } = render(<HeroFullscreen section={heroLarge} />);
      const s2 = c2.querySelector('section')!.className;

      expect(s1).toContain('py-0');
      expect(s2).toContain('py-32');
      expect(s1).not.toBe(s2);
    });
  });

  // ══════════════════════════════════════════════════════════════════════════════
  // POINT 4 : titre principal ne se propage pas dans le nom du centre
  // ══════════════════════════════════════════════════════════════════════════════

  describe('POINT 4 — titre hero isolé du nom centre', () => {

    it('hero heading utilise section.heading (pas content.title du footer)', () => {
      const hero = makeHero({ heading: 'Mon Titre Hero' });
      render(<HeroFullscreen section={hero} />);
      const h1 = screen.getByText('Mon Titre Hero');
      expect(h1).toBeTruthy();
      expect(h1.tagName).toBe('H1');
    });

    it('hero heading ne contient PAS de valeur de centre name', () => {
      const hero = makeHero({ heading: 'Bienvenue' });
      const { container } = render(<HeroFullscreen section={hero} />);
      const h1 = container.querySelector('h1')!;
      // Le heading du hero ne doit contenir que la valeur de hero.heading
      expect(h1.textContent).toBe('Bienvenue');
    });
  });

  // ══════════════════════════════════════════════════════════════════════════════
  // POINT 5 : vérifié dans SectionEditor.test.tsx (tab Items masquée)
  // ══════════════════════════════════════════════════════════════════════════════

  describe('POINT 5 — hero n\'a pas de champ items', () => {

    it('HeroFullscreen n\'affiche rien pour items (type n\'en a pas)', () => {
      // HeroSection type n'a pas de champ 'items' → rien à render
      const hero = makeHero({
        heading: 'Test Hero',
      } as any);
      const { container } = render(<HeroFullscreen section={hero} />);
      const section = container.querySelector('section')!;
      expect(section).toBeTruthy();
      expect(section.querySelector('h1')!.textContent).toBe('Test Hero');
    });
  });

  // ═══════════════════════════════════════════════════════════════════════════════
  // POINT 6 : aucune régression — rendu complet
  // ══════════════════════════════════════════════════════════════════════════════

  describe('POINT 6 — aucune régression', () => {

    it('rend un badge quand défini', () => {
      const hero = makeHero({ badge: 'VIP' });
      render(<HeroFullscreen section={hero} />);
      expect(screen.getByText('VIP')).toBeTruthy();
    });

    it('ne rend pas de badge quand absent', () => {
      const hero = makeHero({ badge: undefined });
      const { container } = render(<HeroFullscreen section={hero} />);
      const badge = container.querySelector('.rounded-full.text-\\[9px\\]');
      expect(badge).toBeNull();
    });

    it('rend le primary CTA', () => {
      const hero = makeHero({ primaryCta: { label: 'Réserver', link: '/res' } });
      render(<HeroFullscreen section={hero} />);
      expect(screen.getByText('Réserver')).toBeTruthy();
    });

    it('rend le secondary CTA', () => {
      const hero = makeHero({ secondaryCta: { label: 'En savoir plus', link: '/info' } });
      render(<HeroFullscreen section={hero} />);
      expect(screen.getByText('En savoir plus')).toBeTruthy();
    });

    it('applique l\'alignement left', () => {
      const hero = makeHero({ layout: { ...makeHero().layout, alignment: 'left' } });
      const { container } = render(<HeroFullscreen section={hero} />);
      const contentDiv = container.querySelector('.relative.z-10')!;
      expect(contentDiv.className).toContain('items-start');
    });

    it('applique l\'alignement right', () => {
      const hero = makeHero({ layout: { ...makeHero().layout, alignment: 'right' } });
      const { container } = render(<HeroFullscreen section={hero} />);
      const contentDiv = container.querySelector('.relative.z-10')!;
      expect(contentDiv.className).toContain('items-end');
    });

    it('applique l\'alignement center par défaut', () => {
      const hero = makeHero({ layout: { ...makeHero().layout, alignment: 'center' } });
      const { container } = render(<HeroFullscreen section={hero} />);
      const contentDiv = container.querySelector('.relative.z-10')!;
      expect(contentDiv.className).toContain('items-center');
    });

    it('combine bgType + containerWidth + spacing simultanément', () => {
      const hero = makeHero({
        layout: {
          bgType: 'gradient',
          alignment: 'left',
          containerWidth: 'narrow',
          spacing: 'large',
        },
      });
      const { container } = render(<HeroFullscreen section={hero} />);
      const section = container.querySelector('section')!;
      const contentDiv = container.querySelector('.relative.z-10')!;

      // bgType=gradient → bg-gradient-to-br
      expect(section.className).toContain('bg-gradient-to-br');
      // spacing=large → py-32
      expect(section.className).toContain('py-32');
      // containerWidth=narrow → max-w-3xl
      expect(contentDiv.className).toContain('max-w-3xl');
      // alignment=left → items-start
      expect(contentDiv.className).toContain('items-start');
    });

    it('rend l\'image d\'arrière-plan quand media.type=image', () => {
      const hero = makeHero({
        media: { type: 'image', url: 'https://example.com/horse.jpg', alt: 'Cheval Pur-Sang' },
      });
      const { container } = render(<HeroFullscreen section={hero} />);
      const img = container.querySelector('img');
      expect(img).toBeTruthy();
      expect(img?.src).toBe('https://example.com/horse.jpg');
      expect(img?.alt).toBe('Cheval Pur-Sang');
    });

    it('rend la vidéo d\'arrière-plan quand media.type=video', () => {
      const hero = makeHero({
        media: { type: 'video', url: 'https://example.com/hero-video.mp4' },
      });
      const { container } = render(<HeroFullscreen section={hero} />);
      const video = container.querySelector('video');
      expect(video).toBeTruthy();
      expect(video?.src).toBe('https://example.com/hero-video.mp4');
    });

    it('rend un carrousel Glide.js quand media.type=carousel avec plusieurs slides', () => {
      const hero = makeHero({
        media: {
          type: 'carousel',
          urls: ['https://example.com/slide1.jpg', 'https://example.com/slide2.jpg'],
        },
      });
      const { container } = render(<HeroFullscreen section={hero} />);
      const glideContainer = container.querySelector('.glide');
      expect(glideContainer).toBeTruthy();
      expect(glideContainer?.classList.contains('max-w-[1800px]')).toBe(true);

      const track = container.querySelector('.glide__track');
      expect(track?.classList.contains('overflow-hidden')).toBe(true);

      const frames = container.querySelectorAll('[data-ref="hero[el]"]');
      expect(frames.length).toBeGreaterThanOrEqual(5);

      // Verify hover zoom container is present
      const hoverCards = container.querySelectorAll('.group.relative');
      expect(hoverCards.length).toBeGreaterThanOrEqual(5);

      const imgs = container.querySelectorAll('img');
      expect(imgs.length).toBeGreaterThanOrEqual(2);
      const srcs = Array.from(imgs).map(img => img.src);
      expect(srcs).toContain('https://example.com/slide1.jpg');
      expect(srcs).toContain('https://example.com/slide2.jpg');
    });

    it('rend les images et vidéos dans le carrousel Glide.js', () => {
      const hero = makeHero({
        media: {
          type: 'carousel',
          urls: ['https://example.com/slide1.jpg', 'https://example.com/video1.mp4'],
        },
      });
      const { container } = render(<HeroFullscreen section={hero} />);
      const imgs = container.querySelectorAll('img');
      const videos = container.querySelectorAll('video');
      expect(imgs.length).toBeGreaterThanOrEqual(1);
      expect(videos.length).toBeGreaterThanOrEqual(1);
    });

    it('rend l\'indicateur de défilement vers le bas par défaut', () => {
      const hero = makeHero();
      const { container } = render(<HeroFullscreen section={hero} />);
      expect(container.textContent).toContain('Défiler');
    });

    it('le bouton Défiler est cliquable et déclenche le défilement fluide', () => {
      const hero = makeHero();
      const scrollSpy = vi.fn();
      window.scrollTo = scrollSpy;

      const { container } = render(<HeroFullscreen section={hero} />);
      const scrollBtn = container.querySelector('button[aria-label="Défiler vers la section suivante"]');
      expect(scrollBtn).toBeTruthy();

      fireEvent.click(scrollBtn!);
      expect(scrollSpy).toHaveBeenCalled();
    });

    it('le clic sur un CTA avec lien ancre (#services) déclenche scrollToId', () => {
      const hero = makeHero({
        primaryCta: { label: 'Découvrir nos services', link: '#services' },
      });
      const scrollSpy = vi.fn();
      window.scrollTo = scrollSpy;

      // Créer un élément cible dans le DOM simulé
      const targetSection = document.createElement('div');
      targetSection.id = 'services';
      document.body.appendChild(targetSection);

      const { getByText } = render(<HeroFullscreen section={hero} />);
      const cta = getByText('Découvrir nos services');
      fireEvent.click(cta);

      expect(scrollSpy).toHaveBeenCalled();
      document.body.removeChild(targetSection);
    });
  });
});