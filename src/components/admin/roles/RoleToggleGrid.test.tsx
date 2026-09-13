import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { RoleToggleGrid } from './RoleToggleGrid';
import { ShieldCheck, DollarSign } from 'lucide-react';

const mockItems = [
  { id: 'dashboard', label: 'Dashboard', icon: ShieldCheck },
  { id: 'members', label: 'Membres', icon: DollarSign },
  { id: 'analytics', label: 'Analytiques' },
];

const renderComponent = (
  items = mockItems,
  selected: string[] = [],
  onToggle = vi.fn(),
  variant: 'vertical' | 'horizontal' = 'vertical'
) => {
  return render(
    <RoleToggleGrid
      items={items}
      selected={selected}
      onToggle={onToggle}
      variant={variant}
    />
  );
};

describe('RoleToggleGrid', () => {
  it('rend tous les éléments', () => {
    renderComponent();
    expect(screen.getByText('Dashboard')).toBeTruthy();
    expect(screen.getByText('Membres')).toBeTruthy();
    expect(screen.getByText('Analytiques')).toBeTruthy();
  });

  it('appelle onToggle avec l\'id au clic', () => {
    const onToggle = vi.fn();
    renderComponent(mockItems, [], onToggle);
    fireEvent.click(screen.getByText('Dashboard'));
    expect(onToggle).toHaveBeenCalledWith('dashboard');
  });

  it('marque les éléments sélectionnés', () => {
    const onToggle = vi.fn();
    renderComponent(mockItems, ['dashboard', 'analytics'], onToggle);
    // Vérifie que les classes gold sont appliquées aux éléments sélectionnés
    const dashboardBtn = screen.getByText('Dashboard').closest('button');
    expect(dashboardBtn?.className).toContain('border-gold');
    const membersBtn = screen.getByText('Membres').closest('button');
    expect(membersBtn?.className).not.toContain('border-gold');
  });

  it('rend les icônes quand fournies', () => {
    renderComponent();
    // Les icônes sont des éléments SVG
    const svgs = document.querySelectorAll('svg');
    expect(svgs.length).toBeGreaterThanOrEqual(2);
  });

  it('applique la classe grid différente selon la variante vertical', () => {
    renderComponent(mockItems, [], vi.fn(), 'vertical');
    const container = screen.getByText('Dashboard').closest('div[class*="grid"]');
    expect(container?.className).toContain('lg:grid-cols-4');
  });

  it('applique la classe grid différente selon la variante horizontal', () => {
    renderComponent(mockItems, [], vi.fn(), 'horizontal');
    const container = screen.getByText('Dashboard').closest('div[class*="grid"]');
    expect(container?.className).not.toContain('lg:grid-cols-4');
  });

  it('fonctionne avec une liste vide', () => {
    const { container } = renderComponent([], [], vi.fn());
    // Ne devrait pas crasher
    expect(container.textContent).toBe('');
  });
});
