import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';

// Mock Firebase
vi.mock('firebase/firestore', () => ({
  doc: vi.fn(),
  setDoc: vi.fn().mockResolvedValue(undefined),
  getDoc: vi.fn().mockResolvedValue({ exists: () => false, data: () => null }),
  collection: vi.fn(),
  query: vi.fn(),
  orderBy: vi.fn(),
  onSnapshot: vi.fn((q, cb) => {
    cb({ docs: [], docChanges: () => [] });
    return vi.fn();
  }),
}));

vi.mock('firebase/app', () => ({
  initializeApp: vi.fn(() => ({})),
}));

vi.mock('firebase/auth', () => ({
  getAuth: vi.fn(() => ({
    onAuthStateChanged: vi.fn((cb) => { cb(null); return () => {}; }),
  })),
  setPersistence: vi.fn(),
  browserLocalPersistence: {},
}));

vi.mock('firebase/storage', () => ({
  getStorage: vi.fn(),
}));

vi.mock('@/lib/firebase', () => ({
  db: {},
  auth: {},
  storage: {},
  handleFirestoreError: vi.fn(),
}));

import { ThemeProvider, useTheme } from '@/context/ThemeContext';
import { DEFAULT_DESIGN_TOKENS } from '@/types/theme';

describe('ThemeContext', () => {
  it('provides default tokens on mount', async () => {
    const wrapper = ({ children }: any) => <ThemeProvider>{children}</ThemeProvider>;
    const { result } = renderHook(() => useTheme(), { wrapper });

    // Tokens should be default initially (before Firestore load)
    expect(result.current.tokens).toEqual(DEFAULT_DESIGN_TOKENS);
  });

  it('updateColor changes a color and auto-derives light variants', () => {
    const wrapper = ({ children }: any) => <ThemeProvider>{children}</ThemeProvider>;
    const { result } = renderHook(() => useTheme(), { wrapper });

    act(() => {
      result.current.updateColor('olive', '#FF0000');
    });

    expect(result.current.tokens.colors.olive).toBe('#FF0000');
    expect(result.current.tokens.colors.oliveLight).not.toBe(DEFAULT_DESIGN_TOKENS.colors.oliveLight);
  });

  it('updateTypography changes a typography token', () => {
    const wrapper = ({ children }: any) => <ThemeProvider>{children}</ThemeProvider>;
    const { result } = renderHook(() => useTheme(), { wrapper });

    act(() => {
      result.current.updateTypography('sans', 'Arial, sans-serif');
    });

    expect(result.current.tokens.typography.sans).toBe('Arial, sans-serif');
  });

  it('resetTokens restores defaults', () => {
    const wrapper = ({ children }: any) => <ThemeProvider>{children}</ThemeProvider>;
    const { result } = renderHook(() => useTheme(), { wrapper });

    act(() => {
      result.current.updateColor('olive', '#FF0000');
    });
    expect(result.current.tokens.colors.olive).toBe('#FF0000');

    act(() => {
      result.current.resetTokens();
    });
    expect(result.current.tokens.colors.olive).toBe(DEFAULT_DESIGN_TOKENS.colors.olive);
  });

  it('getPresets returns section presets', () => {
    const wrapper = ({ children }: any) => <ThemeProvider>{children}</ThemeProvider>;
    const { result } = renderHook(() => useTheme(), { wrapper });

    const presets = result.current.getPresets('hero_fullscreen');
    expect(presets.length).toBeGreaterThan(0);
    expect(presets[0]).toHaveProperty('layout');
    expect(presets[0]).toHaveProperty('effects');
  });
});
