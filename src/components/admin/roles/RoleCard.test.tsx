import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { RoleCard } from './RoleCard';
import { ShieldCheck, Users, DollarSign } from 'lucide-react';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        modulesAccessed: 'Modules accessibles',
        noModulesAssigned: 'Aucun module assigné',
        edit: 'Modifier',
        delete: 'Supprimer',
      };
      return translations[key] || key;
    },
    i18n: { language: 'fr', changeLanguage: vi.fn() },
  }),
}));

vi.mock('motion/react', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  },
}));

const mockSidebarItems = [
  { id: 'dashboard', label: 'Dashboard', icon: ShieldCheck },
  { id: 'members', label: 'Membres', icon: Users },
  { id: 'finances', label: 'Finances', icon: DollarSign },
];

const mockRole = {
  id: 'admin',
  name: 'Administrateur',
  modules: ['dashboard', 'members', 'finances'],
  dashboards: ['revenue', 'attendance'],
};

const renderComponent = (
  role = mockRole,
  onEdit = vi.fn(),
  onDelete = vi.fn()
) => {
  return render(
    <RoleCard
      role={role}
      sidebarItems={mockSidebarItems}
      onEdit={onEdit}
      onDelete={onDelete}
    />
  );
};

describe('RoleCard', () => {
  it('rend le nom du rôle', () => {
    renderComponent();
    expect(screen.getByText('Administrateur')).toBeTruthy();
  });

  it('affiche les badges des modules accessibles', () => {
    renderComponent();
    expect(screen.getByText('Dashboard')).toBeTruthy();
    expect(screen.getByText('Membres')).toBeTruthy();
    expect(screen.getByText('Finances')).toBeTruthy();
  });

  it('affiche le titre "Modules accessibles"', () => {
    renderComponent();
    expect(screen.getByText('Modules accessibles')).toBeTruthy();
  });

  it('affiche le message vide quand aucun module', () => {
    renderComponent({ ...mockRole, modules: [] });
    expect(screen.getByText('Aucun module assigné')).toBeTruthy();
  });

  it('appelle onEdit au clic sur le bouton edit', () => {
    const onEdit = vi.fn();
    renderComponent(mockRole, onEdit);
    const editBtn = screen.getByLabelText('Modifier');
    fireEvent.click(editBtn);
    expect(onEdit).toHaveBeenCalledOnce();
  });

  it('appelle onDelete au clic sur le bouton delete', () => {
    const onDelete = vi.fn();
    renderComponent(mockRole, vi.fn(), onDelete);
    const deleteBtn = screen.getByLabelText('Supprimer');
    fireEvent.click(deleteBtn);
    expect(onDelete).toHaveBeenCalledOnce();
  });

  it('ignore silencieusement les modules inconnus sans planter', () => {
    const roleWithUnknownModule = {
      ...mockRole,
      modules: ['unknown-module'],
    };
    renderComponent(roleWithUnknownModule);
    // Le nom du rôle s'affiche toujours
    expect(screen.getByText('Administrateur')).toBeTruthy();
    // Aucun badge de module ne devrait être rendu (unknown-module n'est pas dans sidebarItems)
    // Le conteneur de badges existe mais est vide
    const badgeContainer = screen.getByText('Modules accessibles').closest('div')?.querySelector('div.flex-wrap');
    expect(badgeContainer?.children.length).toBe(0);
  });
});
