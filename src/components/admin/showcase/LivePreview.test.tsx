import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { LivePreview } from './LivePreview';
import { ShowcaseSection } from '../../../types/showcase';
import { Timestamp } from 'firebase/firestore';

vi.mock('../../../lib/utils', () => ({
  getTranslatedConfig: () => '',
  cn: (...args: any[]) => args.filter(Boolean).join(' '),
}));

vi.mock('../../../context/DataContext', () => ({
  useData: () => ({ vitrineConfig: {} }),
}));

vi.mock('../../sections/HeroFullscreen', () => ({
  default: ({ section }: any) => (
    <div
      data-testid="hero"
      data-media-type={section?.media?.type}
      data-media-url={section?.media?.url}
      data-slides-count={section?.media?.urls?.length || 0}
    />
  ),
}));
vi.mock('../../sections/HeritageSplit', () => ({
  default: ({ section }: any) => (
    <div
      data-testid="heritage"
      data-media-type={section?.media?.type}
      data-media-url={section?.media?.url}
    />
  ),
}));
vi.mock('../../sections/BentoServices', () => ({
  default: ({ section }: any) => (
    <div data-testid="bento">
      {section?.content?.items?.map((item: any, idx: number) => (
        <div
          key={idx}
          data-testid={`bento-item-${idx}`}
          data-item-type={item.type}
          data-item-url={item.imageUrl}
        />
      ))}
    </div>
  ),
}));
vi.mock('../../sections/MasonryGallery', () => ({
  default: ({ section }: any) => (
    <div data-testid="gallery">
      {section?.content?.items?.map((item: any, idx: number) => (
        <div
          key={idx}
          data-testid={`gallery-item-${idx}`}
          data-item-type={item.type}
          data-item-url={item.imageUrl}
        />
      ))}
    </div>
  ),
}));
vi.mock('../../sections/PricingTiers', () => ({ default: () => <div data-testid="pricing" /> }));
vi.mock('../../sections/TestimonialCarousel', () => ({ default: () => <div data-testid="testimonials" /> }));
vi.mock('../../sections/CTADark', () => ({ default: () => <div data-testid="cta" /> }));
vi.mock('../../sections/FooterModular', () => ({ default: () => <div data-testid="footer" /> }));
vi.mock('../../sections/NewsSection', () => ({ default: () => <div data-testid="news" /> }));
vi.mock('../../sections/Marquee', () => ({
  Marquee: ({ section }: any) => (
    <div data-testid="marquee">
      {section?.data?.items?.map((item: any) => (
        <span key={item.id} data-testid={`marquee-item-${item.id}`}>{item.label}</span>
      ))}
      {(!section?.data?.items || section.data.items.length === 0) && <span data-testid="marquee-empty">NO ITEMS</span>}
    </div>
  ),
}));

const createSection = (data?: any): Partial<ShowcaseSection> => ({
  id: 'test-1',
  type: 'values_marquee',
  isActive: true,
  order: 1,
  visibility: 'all',
  data,
  content: {},
  layout: { bgType: 'light' },
  effects: { scrollAnimation: 'fade', hoverEffect: 'none' },
  metadata: { createdAt: Timestamp.now(), updatedAt: Timestamp.now() },
});

describe('LivePreview → Marquee data flow', () => {
  it('passes data.items to Marquee component', () => {
    const section = createSection({
      items: [
        { id: '1', label: 'Sécurité' },
        { id: '2', label: 'Pédagogie' },
      ],
      speed: 30,
      direction: 'left',
      pauseOnHover: true,
    });
    render(<LivePreview section={section} activeLang="fr" />);
    expect(screen.getByTestId('marquee')).toBeDefined();
    expect(screen.getByText('Sécurité')).toBeDefined();
    expect(screen.getByText('Pédagogie')).toBeDefined();
  });

  it('shows empty state when data is undefined', () => {
    const section = createSection(undefined);
    render(<LivePreview section={section} activeLang="fr" />);
    expect(screen.getByTestId('marquee-empty')).toBeDefined();
  });

  it('shows empty state when data.items is empty', () => {
    const section = createSection({ items: [] });
    render(<LivePreview section={section} activeLang="fr" />);
    expect(screen.getByTestId('marquee-empty')).toBeDefined();
  });

  it('reflects data changes when section updates', () => {
    const { rerender } = render(
      <LivePreview section={createSection({ items: [] })} activeLang="fr" />
    );
    expect(screen.getByTestId('marquee-empty')).toBeDefined();

    rerender(
      <LivePreview
        section={createSection({
          items: [{ id: '1', label: 'Nouveau' }],
        })}
        activeLang="fr"
      />
    );
    expect(screen.getByText('Nouveau')).toBeDefined();
  });
});

describe('LivePreview → Media and Items data flow', () => {
  it('correctly resolves and forwards Hero video media', () => {
    const heroSection: Partial<ShowcaseSection> = {
      id: 'hero-1',
      type: 'hero_fullscreen',
      isActive: true,
      order: 0,
      visibility: 'all',
      media: {
        type: 'video',
        url: 'https://example.com/safivid.mp4',
      } as any,
      content: {
        title: { fr: 'Bienvenue' } as any,
      },
    };

    render(<LivePreview section={heroSection} activeLang="fr" />);
    const hero = screen.getByTestId('hero');
    expect(hero).toHaveAttribute('data-media-type', 'video');
    expect(hero).toHaveAttribute('data-media-url', 'https://example.com/safivid.mp4');
  });

  it('correctly resolves and forwards Hero carousel slides', () => {
    const heroCarousel: Partial<ShowcaseSection> = {
      id: 'hero-2',
      type: 'hero_fullscreen',
      isActive: true,
      order: 0,
      visibility: 'all',
      media: {
        type: 'carousel',
        urls: ['https://example.com/slide1.jpg', 'https://example.com/slide2.jpg'],
      } as any,
      content: {
        title: { fr: 'Carrousel Hero' } as any,
      },
    };

    render(<LivePreview section={heroCarousel} activeLang="fr" />);
    const hero = screen.getByTestId('hero');
    expect(hero).toHaveAttribute('data-media-type', 'carousel');
    expect(hero).toHaveAttribute('data-slides-count', '2');
  });

  it('correctly resolves and forwards BentoServices items with photo and video', () => {
    const bentoSection: Partial<ShowcaseSection> = {
      id: 'bento-1',
      type: 'bento_services',
      isActive: true,
      order: 1,
      visibility: 'all',
      content: {
        items: [
          {
            title: { fr: 'Cours Débutant' } as any,
            imageUrl: 'https://example.com/cours.jpg',
            type: 'image',
          },
          {
            title: { fr: 'Démo Galop' } as any,
            imageUrl: 'https://example.com/galop.mp4',
            type: 'video',
          },
        ] as any,
      },
    };

    render(<LivePreview section={bentoSection} activeLang="fr" />);

    const item0 = screen.getByTestId('bento-item-0');
    expect(item0).toHaveAttribute('data-item-type', 'image');
    expect(item0).toHaveAttribute('data-item-url', 'https://example.com/cours.jpg');

    const item1 = screen.getByTestId('bento-item-1');
    expect(item1).toHaveAttribute('data-item-type', 'video');
    expect(item1).toHaveAttribute('data-item-url', 'https://example.com/galop.mp4');
  });
});

