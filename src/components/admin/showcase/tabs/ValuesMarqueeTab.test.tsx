import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ValuesMarqueeTab } from './ValuesMarqueeTab';
import { ShowcaseSection } from '../../../../types/showcase';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: any) => opts?.defaultValue || key,
  }),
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
  metadata: {} as any,
});

describe('ValuesMarqueeTab', () => {
  it('adds a new item when clicking add button', () => {
    const section = createSection({ items: [], speed: 40, direction: 'left', pauseOnHover: true });
    let currentSection = section;
    const setEditedSection = vi.fn((fn) => {
      currentSection = typeof fn === 'function' ? fn(currentSection) : fn;
    });

    render(<ValuesMarqueeTab editedSection={currentSection} setEditedSection={setEditedSection} />);

    fireEvent.click(screen.getByText('Ajouter une valeur'));

    expect(setEditedSection).toHaveBeenCalled();
    const call = setEditedSection.mock.calls[0][0];
    const newState = typeof call === 'function' ? call(section) : call;
    expect(newState.data.items.length).toBe(1);
    expect(newState.data.items[0].label).toBe('');
    expect(newState.data.items[0].id).toBeDefined();
  });

  it('updates item label when typing', () => {
    const section = createSection({
      items: [{ id: 'abc', label: '', description: '', icon: '', highlight: false }],
      speed: 40,
      direction: 'left',
      pauseOnHover: true,
    });
    let currentSection = section;
    const setEditedSection = vi.fn((fn) => {
      currentSection = typeof fn === 'function' ? fn(currentSection) : fn;
    });

    render(<ValuesMarqueeTab editedSection={currentSection} setEditedSection={setEditedSection} />);

    const input = screen.getByPlaceholderText(/Ex: Excellence/);
    fireEvent.change(input, { target: { value: 'Sécurité' } });

    expect(setEditedSection).toHaveBeenCalled();
    const call = setEditedSection.mock.calls[0][0];
    const newState = typeof call === 'function' ? call(currentSection) : call;
    expect(newState.data.items[0].label).toBe('Sécurité');
  });

  it('removes an item', () => {
    const section = createSection({
      items: [
        { id: 'a', label: 'Keep', description: '', icon: '', highlight: false },
        { id: 'b', label: 'Remove', description: '', icon: '', highlight: false },
      ],
      speed: 40,
      direction: 'left',
      pauseOnHover: true,
    });
    let currentSection = section;
    const setEditedSection = vi.fn((fn) => {
      currentSection = typeof fn === 'function' ? fn(currentSection) : fn;
    });

    render(<ValuesMarqueeTab editedSection={currentSection} setEditedSection={setEditedSection} />);

    const trashButtons = screen.getAllByRole('button').filter(
      (el) => el.querySelector('.lucide-trash-2')
    );
    fireEvent.click(trashButtons[1]);

    expect(setEditedSection).toHaveBeenCalled();
    const call = setEditedSection.mock.calls[0][0];
    const newState = typeof call === 'function' ? call(currentSection) : call;
    expect(newState.data.items.length).toBe(1);
    expect(newState.data.items[0].label).toBe('Keep');
  });

  it('toggles highlight', () => {
    const section = createSection({
      items: [{ id: 'a', label: 'Test', description: '', icon: '', highlight: false }],
      speed: 40,
      direction: 'left',
      pauseOnHover: true,
    });
    let currentSection = section;
    const setEditedSection = vi.fn((fn) => {
      currentSection = typeof fn === 'function' ? fn(currentSection) : fn;
    });

    render(<ValuesMarqueeTab editedSection={currentSection} setEditedSection={setEditedSection} />);

    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[0]);

    expect(setEditedSection).toHaveBeenCalled();
    const call = setEditedSection.mock.calls[0][0];
    const newState = typeof call === 'function' ? call(currentSection) : call;
    expect(newState.data.items[0].highlight).toBe(true);
  });

  it('changes speed', () => {
    const section = createSection({
      items: [],
      speed: 40,
      direction: 'left',
      pauseOnHover: true,
    });
    let currentSection = section;
    const setEditedSection = vi.fn((fn) => {
      currentSection = typeof fn === 'function' ? fn(currentSection) : fn;
    });

    render(<ValuesMarqueeTab editedSection={currentSection} setEditedSection={setEditedSection} />);

    const speedInput = screen.getByDisplayValue('40');
    fireEvent.change(speedInput, { target: { value: '25' } });

    expect(setEditedSection).toHaveBeenCalled();
    const call = setEditedSection.mock.calls[0][0];
    const newState = typeof call === 'function' ? call(currentSection) : call;
    expect(newState.data.speed).toBe(25);
  });

  it('changes direction', () => {
    const section = createSection({
      items: [],
      speed: 40,
      direction: 'left',
      pauseOnHover: true,
    });
    let currentSection = section;
    const setEditedSection = vi.fn((fn) => {
      currentSection = typeof fn === 'function' ? fn(currentSection) : fn;
    });

    render(<ValuesMarqueeTab editedSection={currentSection} setEditedSection={setEditedSection} />);

    const dirSelect = screen.getByDisplayValue('Gauche');
    fireEvent.change(dirSelect, { target: { value: 'right' } });

    expect(setEditedSection).toHaveBeenCalled();
    const call = setEditedSection.mock.calls[0][0];
    const newState = typeof call === 'function' ? call(currentSection) : call;
    expect(newState.data.direction).toBe('right');
  });

  it('renders existing items list', () => {
    const section = createSection({
      items: [
        { id: 'a', label: 'Excellence', description: 'Desc A', icon: 'Star', highlight: true },
        { id: 'b', label: ' Tradition', description: 'Desc B', icon: '', highlight: false },
      ],
      speed: 40,
      direction: 'left',
      pauseOnHover: true,
    });

    render(<ValuesMarqueeTab editedSection={section} setEditedSection={() => {}} />);

    expect(screen.getAllByText('Excellence').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Tradition').length).toBeGreaterThan(0);
  });
});
