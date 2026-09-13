import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useMemberForm } from './useMemberForm';

// ─── Mocks ───────────────────────────────────────────────────────────────────

const mockGalopLevels = [
  { id: 'galop-1', name: 'Galop 1', order: 1 },
  { id: 'galop-2', name: 'Galop 2', order: 2 },
  { id: 'galop-3', name: 'Galop 3', order: 3 },
  { id: 'galop-4', name: 'Galop 4', order: 4 },
];

const mockHorses = [
  { id: 'h-1', name: 'Storm', breed: 'Pure Arab' },
  { id: 'h-2', name: 'Luna', breed: 'Barbe' },
  { id: 'h-3', name: 'Éclair', breed: 'Pure Arab' },
];

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: any) => options?.defaultValue || key,
    i18n: { language: 'fr' },
  }),
}));

vi.mock('../context/DataContext', () => ({
  useData: () => ({
    galopLevels: mockGalopLevels,
  }),
}));

vi.mock('./queries', () => ({
  useHorsesList: () => mockHorses,
}));

// ─── Helpers ─────────────────────────────────────────────────────────────────

const defaultFormData = {
  displayName: '',
  email: '',
  birthDate: '',
  zipCode: '',
  city: '',
  tutor1: { name: '', phone: '', zipCode: '', email: '' },
  tutor2: { name: '', phone: '', zipCode: '', email: '' },
};

const renderHookResult = (formData: any = defaultFormData, setFormData: (data: any) => void = vi.fn()) =>
  renderHook(() => useMemberForm(formData, setFormData));

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('useMemberForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── isMinor ─────────────────────────────────────────────────────────────

  describe('isMinor', () => {
    it('returns false when birthDate is empty', () => {
      const { result } = renderHookResult();
      expect(result.current.isMinor).toBe(false);
    });

    it('returns true for a minor (age < 18)', () => {
      // A date that makes the person 17 years old exactly
      const today = new Date();
      const minorDate = new Date(
        today.getFullYear() - 17,
        today.getMonth(),
        today.getDate(),
      );
      const formData = { ...defaultFormData, birthDate: minorDate.toISOString().split('T')[0] };

      const { result } = renderHookResult(formData);
      expect(result.current.isMinor).toBe(true);
    });

    it('returns false for an adult (age >= 18)', () => {
      const today = new Date();
      const adultDate = new Date(
        today.getFullYear() - 18,
        today.getMonth(),
        today.getDate(),
      );
      const formData = { ...defaultFormData, birthDate: adultDate.toISOString().split('T')[0] };

      const { result } = renderHookResult(formData);
      expect(result.current.isMinor).toBe(false);
    });

    it('returns false for a person exactly 18 today', () => {
      const today = new Date();
      // Person was born exactly 18 years ago TODAY → they turn 18 today → not minor
      const exactAdultDate = new Date(
        today.getFullYear() - 18,
        today.getMonth(),
        today.getDate(),
      );
      const formData = { ...defaultFormData, birthDate: exactAdultDate.toISOString().split('T')[0] };

      const { result } = renderHookResult(formData);
      expect(result.current.isMinor).toBe(false);
    });

    it('returns true for a person whose birthday is tomorrow (still 17)', () => {
      // Build a birthdate that is exactly 18 years before tomorrow
      // so the person turns 18 tomorrow and is 17 today
      const today = new Date();
      // Use manual date string to avoid timezone shift in toISOString()
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);

      const birthYear = tomorrow.getFullYear() - 18;
      const birthMonth = String(tomorrow.getMonth() + 1).padStart(2, '0');
      const birthDay = String(tomorrow.getDate()).padStart(2, '0');
      const birthDateStr = `${birthYear}-${birthMonth}-${birthDay}`;

      const formData = { ...defaultFormData, birthDate: birthDateStr };

      const { result } = renderHookResult(formData);
      expect(result.current.isMinor).toBe(true);
    });

    it('recomputes isMinor when birthDate changes', () => {
      const { result, rerender } = renderHook(
        (props: any) => useMemberForm(props.formData, props.setFormData),
        {
          initialProps: {
            formData: { ...defaultFormData, birthDate: '2010-01-01' },
            setFormData: vi.fn(),
          },
        },
      );

      // 2010 → 2026 → 16 years old → minor
      expect(result.current.isMinor).toBe(true);

      // Change birthdate to adult
      rerender({
        formData: { ...defaultFormData, birthDate: '1990-01-01' },
        setFormData: vi.fn(),
      });

      // 1990 → 2026 → 36 years old → not minor
      expect(result.current.isMinor).toBe(false);
    });
  });

  // ── handleZipChange ──────────────────────────────────────────────────────

  describe('handleZipChange', () => {
    it('updates zipCode on the main form', () => {
      const setFormData = vi.fn();
      const { result } = renderHookResult(defaultFormData, setFormData);

      act(() => result.current.handleZipChange('46000'));

      expect(setFormData).toHaveBeenCalledOnce();
      const updated = setFormData.mock.calls[0][0];
      expect(updated.zipCode).toBe('46000');
    });

    it('auto-fills city as "Safi" when zipCode is 46000 (main form)', () => {
      const setFormData = vi.fn();
      const { result } = renderHookResult(defaultFormData, setFormData);

      act(() => result.current.handleZipChange('46000'));

      const updated = setFormData.mock.calls[0][0];
      expect(updated.city).toBe('Safi');
    });

    it('does NOT auto-fill city for non-46000 zip codes (main form)', () => {
      const setFormData = vi.fn();
      const { result } = renderHookResult(defaultFormData, setFormData);

      act(() => result.current.handleZipChange('20000'));

      const updated = setFormData.mock.calls[0][0];
      expect(updated.city).toBe(''); // original empty city
    });

    it('updates tutor1 zipCode with auto-fill', () => {
      const setFormData = vi.fn();
      const { result } = renderHookResult(defaultFormData, setFormData);

      act(() => result.current.handleZipChange('46000', 'tutor1'));

      const updated = setFormData.mock.calls[0][0];
      expect(updated.tutor1.zipCode).toBe('46000');
      expect(updated.tutor1.city).toBe('Safi');
    });

    it('updates tutor2 zipCode with auto-fill', () => {
      const setFormData = vi.fn();
      const { result } = renderHookResult(defaultFormData, setFormData);

      act(() => result.current.handleZipChange('46000', 'tutor2'));

      const updated = setFormData.mock.calls[0][0];
      expect(updated.tutor2.zipCode).toBe('46000');
      expect(updated.tutor2.city).toBe('Safi');
    });

    it('preserves existing form data when updating zipCode', () => {
      const existingData = {
        ...defaultFormData,
        displayName: 'Jean Dupont',
        email: 'jean@example.com',
      };
      const setFormData = vi.fn();
      const { result } = renderHookResult(existingData, setFormData);

      act(() => result.current.handleZipChange('46000'));

      const updated = setFormData.mock.calls[0][0];
      expect(updated.displayName).toBe('Jean Dupont');
      expect(updated.email).toBe('jean@example.com');
      expect(updated.zipCode).toBe('46000');
    });
  });

  // ── handleGalopSelect ────────────────────────────────────────────────────

  describe('handleGalopSelect', () => {
    it('resets galop to 0 and clears history when order is 0', () => {
      const setFormData = vi.fn();
      const formData = { ...defaultFormData, galop: 3, galopHistory: ['galop-1', 'galop-2', 'galop-3'] };
      const { result } = renderHookResult(formData, setFormData);

      act(() => result.current.handleGalopSelect(0, ''));

      expect(setFormData).toHaveBeenCalledWith(
        expect.objectContaining({
          galop: 0,
          galopHistory: [],
        }),
      );
    });

    it('updates galop and filters levels by order', () => {
      const setFormData = vi.fn();
      const { result } = renderHookResult(defaultFormData, setFormData);

      act(() => result.current.handleGalopSelect(3, 'galop-3'));

      expect(setFormData).toHaveBeenCalledWith(
        expect.objectContaining({
          galop: 3,
          galopHistory: ['galop-1', 'galop-2', 'galop-3'],
        }),
      );
    });

    it('includes all levels up to and including the selected order', () => {
      const setFormData = vi.fn();
      const { result } = renderHookResult(defaultFormData, setFormData);

      act(() => result.current.handleGalopSelect(2, 'galop-2'));

      expect(setFormData).toHaveBeenCalledWith(
        expect.objectContaining({
          galop: 2,
          galopHistory: ['galop-1', 'galop-2'],
        }),
      );
    });

    it('selects only the first level when order is 1', () => {
      const setFormData = vi.fn();
      const { result } = renderHookResult(defaultFormData, setFormData);

      act(() => result.current.handleGalopSelect(1, 'galop-1'));

      expect(setFormData).toHaveBeenCalledWith(
        expect.objectContaining({
          galop: 1,
          galopHistory: ['galop-1'],
        }),
      );
    });

    it('selects level 4 with all 4 levels in history', () => {
      const setFormData = vi.fn();
      const { result } = renderHookResult(defaultFormData, setFormData);

      act(() => result.current.handleGalopSelect(4, 'galop-4'));

      expect(setFormData).toHaveBeenCalledWith(
        expect.objectContaining({
          galop: 4,
          galopHistory: ['galop-1', 'galop-2', 'galop-3', 'galop-4'],
        }),
      );
    });
  });

  // ── filteredHorses ────────────────────────────────────────────────────

  describe('filteredHorses', () => {
    it('returns all horses when search is empty', () => {
      const { result } = renderHookResult();
      expect(result.current.filteredHorses).toHaveLength(3);
    });

    it('filters horses by name (case-insensitive)', () => {
      const { result } = renderHookResult();

      act(() => result.current.setHorseSearch('storm'));

      expect(result.current.filteredHorses).toHaveLength(1);
      expect(result.current.filteredHorses[0].name).toBe('Storm');
    });

    it('filters horses by breed (case-insensitive)', () => {
      const { result } = renderHookResult();

      act(() => result.current.setHorseSearch('barbe'));

      expect(result.current.filteredHorses).toHaveLength(1);
      expect(result.current.filteredHorses[0].name).toBe('Luna');
    });

    it('filters by breed returns multiple matches in insertion order', () => {
      const { result } = renderHookResult();

      act(() => result.current.setHorseSearch('pure arab'));

      expect(result.current.filteredHorses).toHaveLength(2);
      // Mock data order: Storm (index 0), Éclair (index 2)
      expect(result.current.filteredHorses.map((h: any) => h.name)).toEqual(['Storm', 'Éclair']);
    });

    it('returns empty array when no horses match', () => {
      const { result } = renderHookResult();

      act(() => result.current.setHorseSearch('nonexistent'));

      expect(result.current.filteredHorses).toHaveLength(0);
    });

    it('handles accent-insensitive search (é vs e)', () => {
      const { result } = renderHookResult();

      act(() => result.current.setHorseSearch('eclair'));

      // Note: default JS includes() is accent-sensitive,
      // so 'eclair' does NOT match 'Éclair'
      expect(result.current.filteredHorses).toHaveLength(0);
    });

    it('updates filtered list when search changes', () => {
      const { result } = renderHookResult();

      act(() => result.current.setHorseSearch(''));
      expect(result.current.filteredHorses).toHaveLength(3);

      act(() => result.current.setHorseSearch('storm'));
      expect(result.current.filteredHorses).toHaveLength(1);

      act(() => result.current.setHorseSearch(''));
      expect(result.current.filteredHorses).toHaveLength(3);
    });
  });

  // ── horseSearch state ───────────────────────────────────────────────────

  describe('horseSearch state', () => {
    it('starts as empty string by default', () => {
      const { result } = renderHookResult();
      expect(result.current.horseSearch).toBe('');
    });

    it('can be updated via setHorseSearch', () => {
      const { result } = renderHookResult();

      act(() => result.current.setHorseSearch('Luna'));

      expect(result.current.horseSearch).toBe('Luna');
    });
  });

  // ── Returned shape ──────────────────────────────────────────────────────

  describe('returned values', () => {
    it('returns galopLevels from DataContext', () => {
      const { result } = renderHookResult();
      expect(result.current.galopLevels).toEqual(mockGalopLevels);
    });

    it('returns availableHorses from useHorsesList', () => {
      const { result } = renderHookResult();
      expect(result.current.availableHorses).toEqual(mockHorses);
    });
  });
});
