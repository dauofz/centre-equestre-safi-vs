import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MaintenanceCard } from './MaintenanceCard';
import { RefreshCcw } from 'lucide-react';

// ─── Mocks ───────────────────────────────────────────────────────────────────

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'fr', changeLanguage: vi.fn() },
  }),
}));

// Mock Button to avoid Firebase/style issues
vi.mock('../../ui/Button', () => ({
  Button: ({ children, onClick, disabled, variant, className, type = 'button' }: any) => (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      data-variant={variant}
      className={className}
    >
      {children}
    </button>
  ),
}));

// ─── Helpers ─────────────────────────────────────────────────────────────────

const defaultProps = {
  icon: <RefreshCcw data-testid="test-icon" className="w-5 h-5" />,
  title: 'Synchronisation',
  description: 'Description de la carte',
  buttonLabel: 'Action',
  onClick: vi.fn(),
};

const renderComponent = (overrides = {}) => {
  return render(<MaintenanceCard {...defaultProps} {...overrides} />);
};

describe('MaintenanceCard', () => {
  describe('Rendu de base', () => {
    it('affiche le titre', () => {
      renderComponent({ title: 'Titre Test' });
      expect(screen.getByText('Titre Test')).toBeTruthy();
    });

    it('affiche la description', () => {
      renderComponent({ description: 'Description test' });
      expect(screen.getByText('Description test')).toBeTruthy();
    });

    it('affiche le label du bouton', () => {
      renderComponent({ buttonLabel: 'Lancer' });
      expect(screen.getByText('Lancer')).toBeTruthy();
    });

    it('displays the icon', () => {
      renderComponent();
      expect(screen.getByTestId('test-icon')).toBeTruthy();
    });
  });

  describe('Variantes visuelles', () => {
    it('applique le style gold par défaut (variant=default)', () => {
      const { container } = renderComponent({ variant: 'default' });
      const card = container.firstChild as HTMLElement;
      expect(card.className).toContain('bg-white');
      expect(card.className).toContain('border-stone-100');
    });

    it('applique le style gold quand variant="gold"', () => {
      const { container } = renderComponent({ variant: 'gold' });
      const card = container.firstChild as HTMLElement;
      expect(card.className).toContain('bg-gold/5');
      expect(card.className).toContain('border-gold/10');
    });

    it('passe le variant "outline" au Button pour variant=default', () => {
      renderComponent({ variant: 'default' });
      const btn = screen.getByText('Action');
      expect(btn.getAttribute('data-variant')).toBe('outline');
    });

    it('passe le variant "secondary" au Button pour variant=gold', () => {
      renderComponent({ variant: 'gold' });
      const btn = screen.getByText('Action');
      expect(btn.getAttribute('data-variant')).toBe('secondary');
    });
  });

  describe('Interactions', () => {
    it('appelle onClick au clic sur le bouton', () => {
      const onClick = vi.fn();
      renderComponent({ onClick });
      fireEvent.click(screen.getByText('Action'));
      expect(onClick).toHaveBeenCalledOnce();
    });

    it('désactive le bouton quand disabled est true', () => {
      renderComponent({ disabled: true });
      const btn = screen.getByText('Action') as HTMLButtonElement;
      expect(btn.disabled).toBe(true);
    });

    it('ne désactive pas le bouton par défaut', () => {
      renderComponent();
      const btn = screen.getByText('Action') as HTMLButtonElement;
      expect(btn.disabled).toBe(false);
    });

    it('does not call onClick when disabled', () => {
      const onClick = vi.fn();
      renderComponent({ onClick, disabled: true });
      fireEvent.click(screen.getByText('Action'));
      expect(onClick).not.toHaveBeenCalled();
    });
  });

  describe('Contenu dynamique', () => {
    it('accepte un ReactNode comme buttonLabel', () => {
      renderComponent({
        buttonLabel: <span data-testid="dynamic-label">Label Dynamique</span>,
      });
      expect(screen.getByTestId('dynamic-label')).toBeTruthy();
      expect(screen.getByText('Label Dynamique')).toBeTruthy();
    });

    it('accepte un ReactNode comme icon', () => {
      renderComponent({
        icon: <div data-testid="custom-icon">⚡</div>,
      });
      expect(screen.getByTestId('custom-icon')).toBeTruthy();
    });
  });
});
