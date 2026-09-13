import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Marquee } from './Marquee';

vi.mock('../../context/DataContext', () => ({
  useData: () => ({ vitrineConfig: {} }),
}));

vi.mock('../../lib/utils', async (importOriginal) => {
  const actual = await importOriginal<Record<string, any>>();
  return {
    ...actual,
    getTranslatedConfig: () => '',
    cn: (...args: any[]) => args.filter(Boolean).join(' '),
  };
});

vi.mock('../ui/HorseIcon', () => ({
  HorseIcon: ({ className }: { className?: string }) => <span data-testid="horse-icon" className={className} />,
}));

const createSection = (data?: any) => ({
  id: 'test-1',
  type: 'values_marquee' as const,
  isActive: true,
  order: 1,
  visibility: 'all' as const,
  data,
  content: {},
  layout: { bgType: 'light' as const },
  effects: { scrollAnimation: 'fade' as const, hoverEffect: 'none' as const },
  metadata: {} as any,
}) as any;

describe('Marquee', () => {
  it('renders nothing when data.items is empty and not preview', () => {
    const { container } = render(<Marquee section={createSection({ items: [] })} isPreview={false} />);
    expect(container.innerHTML).toBe('');
  });

  it('renders empty state in preview when data.items is empty', () => {
    render(<Marquee section={createSection({ items: [] })} isPreview={true} />);
    expect(screen.getByText(/Ajoutez au moins une valeur/)).toBeDefined();
  });

  it('renders nothing when data is undefined and content.items is empty', () => {
    const { container } = render(<Marquee section={createSection(undefined)} />);
    expect(container.innerHTML).toBe('');
  });

  it('renders labels from data.items', () => {
    const section = createSection({
      items: [
        { id: '1', label: 'Sécurité' },
        { id: '2', label: 'Pédagogie' },
        { id: '3', label: 'Bien-être' },
      ],
      speed: 30,
      direction: 'left',
      pauseOnHover: true,
    });
    render(<Marquee section={section} />);
    expect(screen.getAllByText('Sécurité').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Pédagogie').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Bien-être').length).toBeGreaterThan(0);
  });

  it('applies gold color to highlighted items', () => {
    const section = createSection({
      items: [
        { id: '1', label: 'Normal' },
        { id: '2', label: 'Highlight', highlight: true },
      ],
    });
    render(<Marquee section={section} />);
    const highlighted = screen.getAllByText('Highlight')[0];
    expect(highlighted.className).toContain('text-gold');
    const normal = screen.getAllByText('Normal')[0];
    expect(normal.className).toContain('text-olive');
  });

  it('falls back to content.items when data.items is empty', () => {
    const section = createSection({ items: [] });
    section.content = {
      items: [
        { title: 'Legacy1' },
        { title: 'Legacy2' },
      ],
    };
    render(<Marquee section={section} />);
    expect(screen.getAllByText('Legacy1').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Legacy2').length).toBeGreaterThan(0);
  });

  it('skips items with empty labels', () => {
    const section = createSection({
      items: [
        { id: '1', label: 'Valid' },
        { id: '2', label: '' },
        { id: '3', label: '   ' },
        { id: '4', label: 'AlsoValid' },
      ],
    });
    render(<Marquee section={section} />);
    expect(screen.getAllByText('Valid').length).toBeGreaterThan(0);
    expect(screen.getAllByText('AlsoValid').length).toBeGreaterThan(0);
  });

  it('returns null when only empty labels exist', () => {
    const section = createSection({
      items: [
        { id: '1', label: '' },
        { id: '2', label: '   ' },
      ],
    });
    const { container } = render(<Marquee section={section} />);
    expect(container.innerHTML).toBe('');
  });
});
