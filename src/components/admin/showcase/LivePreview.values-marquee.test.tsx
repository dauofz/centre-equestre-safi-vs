import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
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

vi.mock('../../sections/HeroFullscreen', () => ({ default: () => <div data-testid="hero" /> }));
vi.mock('../../sections/HeritageSplit', () => ({ default: () => <div data-testid="heritage" /> }));
vi.mock('../../sections/BentoServices', () => ({ default: () => <div data-testid="bento" /> }));
vi.mock('../../sections/MasonryGallery', () => ({ default: () => <div data-testid="gallery" /> }));
vi.mock('../../sections/PricingTiers', () => ({ default: () => <div data-testid="pricing" /> }));
vi.mock('../../sections/TestimonialCarousel', () => ({ default: () => <div data-testid="testimonials" /> }));
vi.mock('../../sections/CTADark', () => ({ default: () => <div data-testid="cta" /> }));
vi.mock('../../sections/FooterModular', () => ({ default: () => <div data-testid="footer" /> }));
vi.mock('../../sections/NewsSection', () => ({ default: () => <div data-testid="news" /> }));
vi.mock('../../sections/Marquee', () => ({
  Marquee: ({ section }: any) => {
    const items = section?.data?.items;
    if (!items || items.length === 0) {
      return <div data-testid="marquee-empty">NO ITEMS</div>;
    }
    return (
      <div data-testid="marquee">
        {items.map((item: any) => (
          <span key={item.id} data-testid={`marquee-item`}>{item.label}</span>
        ))}
      </div>
    );
  },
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

describe('Values-marquee preview integration', () => {
  it('STEP 1: empty section → preview shows NO ITEMS', () => {
    const section = createSection(undefined);
    render(<LivePreview section={section} activeLang="fr" />);
    expect(screen.getByTestId('marquee-empty')).toBeDefined();
    expect(screen.queryByTestId('marquee')).toBeNull();
  });

  it('STEP 2: section with data.items → preview shows items', () => {
    const section = createSection({
      items: [{ id: '1', label: 'Sécurité' }],
      speed: 40,
      direction: 'left',
      pauseOnHover: true,
    });
    render(<LivePreview section={section} activeLang="fr" />);
    expect(screen.queryByTestId('marquee-empty')).toBeNull();
    expect(screen.getByTestId('marquee')).toBeDefined();
    expect(screen.getByText('Sécurité')).toBeDefined();
  });

  it('STEP 3: simulate user flow - add item then check preview', () => {
    let currentSection: Partial<ShowcaseSection> = createSection(undefined);
    const setEditedSection = vi.fn((fn: any) => {
      currentSection = typeof fn === 'function' ? fn(currentSection) : fn;
    });

    const { rerender } = render(
      <LivePreview section={currentSection} activeLang="fr" />
    );
    expect(screen.getByTestId('marquee-empty')).toBeDefined();

    act(() => {
      setEditedSection((prev: any) => {
        const currentData = prev?.data || { items: [], speed: 40, direction: 'left', pauseOnHover: true };
        return {
          ...prev,
          data: {
            ...currentData,
            items: [...currentData.items, { id: 'new-1', label: 'Pédagogie', highlight: false }],
          },
        };
      });
    });

    rerender(<LivePreview section={currentSection} activeLang="fr" />);

    expect(screen.queryByTestId('marquee-empty')).toBeNull();
    expect(screen.getByText('Pédagogie')).toBeDefined();
  });

  it('STEP 4: multiple items all appear in preview', () => {
    const section = createSection({
      items: [
        { id: 'a', label: 'Excellence', highlight: true },
        { id: 'b', label: ' Tradition', highlight: false },
        { id: 'c', label: 'Bien-être', highlight: false },
      ],
    });
    render(<LivePreview section={section} activeLang="fr" />);
    expect(screen.getByText('Excellence')).toBeDefined();
    expect(screen.getByText('Tradition')).toBeDefined();
    expect(screen.getByText('Bien-être')).toBeDefined();
    expect(screen.queryByTestId('marquee-empty')).toBeNull();
  });

  it('STEP 5: data changes update preview in real-time', () => {
    const section1 = createSection({ items: [{ id: '1', label: 'Avant' }] });
    const { rerender } = render(<LivePreview section={section1} activeLang="fr" />);
    expect(screen.getByText('Avant')).toBeDefined();

    const section2 = createSection({ items: [{ id: '1', label: 'Après' }] });
    rerender(<LivePreview section={section2} activeLang="fr" />);
    expect(screen.queryByText('Avant')).toBeNull();
    expect(screen.getByText('Après')).toBeDefined();
  });
});
