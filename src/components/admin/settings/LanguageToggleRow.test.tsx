import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { LanguageToggleRow } from './LanguageToggleRow';

// ─── Mock react-i18next (not used by the component itself, but cn is) ────────

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'fr', changeLanguage: vi.fn() },
  }),
}));

// ─── Helpers ─────────────────────────────────────────────────────────────────

const defaultData = {
  panel: true,
  vitrine: false,
  nameFr: 'Français',
  nameEn: 'French',
};

const renderComponent = (
  overrides: Partial<{
    code: string;
    data: typeof defaultData;
    displayName: string;
    saving: boolean;
    onToggle: (code: string, type: 'panel' | 'vitrine') => void;
  }> = {}
) => {
  const props = {
    code: 'fr',
    data: defaultData,
    displayName: 'Français',
    saving: false,
    onToggle: vi.fn(),
    ...overrides,
  };
  return render(<LanguageToggleRow {...props} />);
};

describe('LanguageToggleRow', () => {
  describe('Rendu de base', () => {
    it('affiche le code de la langue', () => {
      renderComponent({ code: 'en' });
      expect(screen.getByText('en')).toBeTruthy();
    });

    it('affiche le nom de la langue', () => {
      renderComponent({ displayName: 'English' });
      expect(screen.getByText('English')).toBeTruthy();
    });

    it('affiche les labels Staff et Client', () => {
      renderComponent();
      expect(screen.getByText('👨💼 Staff')).toBeTruthy();
      expect(screen.getByText('🌐 Client')).toBeTruthy();
    });
  });

  describe('État visuel selon la configuration', () => {
    it('affiche un fond blanc quand au moins un toggle est activé', () => {
      const { container } = renderComponent({
        data: { panel: true, vitrine: false, nameFr: 'FR', nameEn: 'FR' },
      });
      const row = container.firstChild as HTMLElement;
      expect(row.className).toContain('bg-white');
      expect(row.className).toContain('border-gold/20');
    });

    it('affiche un fond semi-transparent quand les deux toggles sont désactivés', () => {
      const { container } = renderComponent({
        data: { panel: false, vitrine: false, nameFr: 'EN', nameEn: 'EN' },
      });
      const row = container.firstChild as HTMLElement;
      expect(row.className).toContain('opacity-60');
    });
  });

  describe('Toggles Panel (Staff)', () => {
    it('appelle onToggle avec "panel" au clic sur le toggle Staff', () => {
      const onToggle = vi.fn();
      renderComponent({ onToggle, code: 'en' });

      // Le toggle Staff est le premier bouton après le label
      const staffToggle = screen.getByText('👨💼 Staff').nextElementSibling as HTMLElement;
      fireEvent.click(staffToggle);

      expect(onToggle).toHaveBeenCalledWith('en', 'panel');
    });

    it('désactive le toggle Panel pour "fr"', () => {
      renderComponent({ code: 'fr' });
      const staffToggle = screen.getByText('👨💼 Staff').nextElementSibling as HTMLButtonElement;
      expect(staffToggle.disabled).toBe(true);
    });

    it('permet le toggle Panel pour les autres langues', () => {
      renderComponent({ code: 'en' });
      const staffToggle = screen.getByText('👨💼 Staff').nextElementSibling as HTMLButtonElement;
      expect(staffToggle.disabled).toBe(false);
    });

    it('affiche la couleur verte quand panel est activé', () => {
      renderComponent({
        data: { panel: true, vitrine: false, nameFr: 'FR', nameEn: 'FR' },
      });
      const staffToggle = screen.getByText('👨💼 Staff').nextElementSibling as HTMLElement;
      expect(staffToggle.className).toContain('bg-emerald-500');
    });

    it('affiche le fond gris quand panel est désactivé', () => {
      renderComponent({
        data: { panel: false, vitrine: true, nameFr: 'EN', nameEn: 'EN' },
      });
      const staffToggle = screen.getByText('👨💼 Staff').nextElementSibling as HTMLElement;
      expect(staffToggle.className).toContain('bg-olive/10');
    });
  });

  describe('Toggles Vitrine (Client)', () => {
    it('appelle onToggle avec "vitrine" au clic sur le toggle Client', () => {
      const onToggle = vi.fn();
      renderComponent({ onToggle, code: 'es' });

      const clientToggle = screen.getByText('🌐 Client').nextElementSibling as HTMLElement;
      fireEvent.click(clientToggle);

      expect(onToggle).toHaveBeenCalledWith('es', 'vitrine');
    });

    it('affiche la couleur gold quand vitrine est activé', () => {
      renderComponent({
        data: { panel: false, vitrine: true, nameFr: 'FR', nameEn: 'FR' },
      });
      const clientToggle = screen.getByText('🌐 Client').nextElementSibling as HTMLElement;
      expect(clientToggle.className).toContain('bg-gold');
    });

    it('affiche le fond gris quand vitrine est désactivé', () => {
      renderComponent({
        data: { panel: true, vitrine: false, nameFr: 'FR', nameEn: 'FR' },
      });
      const clientToggle = screen.getByText('🌐 Client').nextElementSibling as HTMLElement;
      expect(clientToggle.className).toContain('bg-olive/10');
    });
  });

  describe('État saving', () => {
    it('désactive les deux toggles quand saving est true', () => {
      renderComponent({ saving: true });
      const toggles = screen.getAllByRole('button');
      toggles.forEach((btn) => {
        expect((btn as HTMLButtonElement).disabled).toBe(true);
      });
    });

    it('ajoute opacity-50 aux toggles quand saving est true', () => {
      renderComponent({ saving: true });
      const staffToggle = screen.getByText('👨💼 Staff').nextElementSibling as HTMLElement;
      expect(staffToggle.className).toContain('opacity-50');
    });
  });

  describe('Position du curseur', () => {
    it('positionne le curseur à gauche quand panel est désactivé', () => {
      renderComponent({
        data: { panel: false, vitrine: false, nameFr: 'FR', nameEn: 'FR' },
      });
      const slider = document.querySelector('.left-1');
      expect(slider).toBeTruthy();
    });

    it('positionne le curseur à droite quand panel est activé', () => {
      renderComponent({
        data: { panel: true, vitrine: false, nameFr: 'FR', nameEn: 'FR' },
      });
      const slider = document.querySelector('.left-7');
      expect(slider).toBeTruthy();
    });
  });
});
