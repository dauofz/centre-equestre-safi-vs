import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import {
  DesignTokens,
  DEFAULT_DESIGN_TOKENS,
  SectionPreset,
  SECTION_PRESETS,
} from '../types/theme';
import { SectionType } from '../types/showcase';
import { DOC_PATHS } from '../constants/firestore';

/**
 * Shape of the showcase theme context.
 */
export interface ThemeContextType {
  /** Current design tokens */
  tokens: DesignTokens;
  /** Replace all tokens at once (e.g. after loading from Firestore) */
  setTokens: React.Dispatch<React.SetStateAction<DesignTokens>>;
  /** Update a single color token (auto-derived oliveLight / goldLight are recomputed) */
  updateColor: (key: keyof DesignTokens['colors'], value: string) => void;
  /** Update typography tokens */
  updateTypography: (key: keyof DesignTokens['typography'], value: string) => void;
  /** Get available presets for a given section type */
  getPresets: (sectionType: SectionType) => SectionPreset[];
  /** Reset tokens to defaults */
  resetTokens: () => void;
  /** Whether tokens have been loaded from Firestore */
  loaded: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = (): ThemeContextType => {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
};

/**
 * Auto-compute lighter variants for a hex colour.
 */
function lighten(hex: string, amount: number): string {
  const normalized = hex.replace(/^#/, '').toLowerCase();
  const full = normalized.length === 3
    ? normalized.replace(/(.)/g, '$1$1')
    : normalized;
  const num = parseInt(full, 16);
  if (isNaN(num)) return hex;
  const r = Math.min(255, ((num >> 16) & 0xff) + amount);
  const g = Math.min(255, ((num >> 8) & 0xff) + amount);
  const b = Math.min(255, (num & 0xff) + amount);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

/** Map color token keys to the CSS custom property name used by Tailwind v4. */
const COLOR_CSS_MAP: Record<keyof DesignTokens['colors'], string> = {
  olive: '--color-olive',
  oliveLight: '--color-olive-light',
  gold: '--color-gold',
  goldLight: '--color-gold-light',
  cream: '--color-cream',
  sand: '--color-sand',
  ink: '--color-ink',
  stone: '--color-stone',
};

const THEME_DOC_PATH = DOC_PATHS.THEME;

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tokens, setTokens] = useState<DesignTokens>(DEFAULT_DESIGN_TOKENS);
  const [loaded, setLoaded] = useState(false);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load tokens from Firestore on mount
  useEffect(() => {
    const loadTheme = async () => {
      try {
        const snap = await getDoc(doc(db, THEME_DOC_PATH));
        if (snap.exists()) {
          const data = snap.data() as Partial<DesignTokens>;
          setTokens(prev => ({
            ...prev,
            ...(data.colors && { colors: { ...prev.colors, ...data.colors } }),
            ...(data.typography && { typography: { ...prev.typography, ...data.typography } }),
          }));
        }
      } catch (err) {
        console.warn('Could not load theme from Firestore:', err);
      } finally {
        setLoaded(true);
      }
    };
    loadTheme();
  }, []);

  // Sync tokens to CSS custom properties on :root
  useEffect(() => {
    const root = document.documentElement;
    Object.entries(COLOR_CSS_MAP).forEach(([key, cssVar]) => {
      const value = tokens.colors[key as keyof typeof tokens.colors];
      if (value) {
        root.style.setProperty(cssVar, value);
      }
    });

    root.style.setProperty('--font-sans', tokens.typography.sans);
    root.style.setProperty('--font-serif', tokens.typography.serif);
    root.style.setProperty('--font-display', tokens.typography.display);
  }, [tokens]);

  // Persist tokens to Firestore (debounced 1s)
  useEffect(() => {
    if (!loaded) return;
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      setDoc(doc(db, THEME_DOC_PATH), {
        colors: tokens.colors,
        typography: tokens.typography,
      }).catch(err => {
        console.warn('Could not save theme to Firestore:', err);
      });
    }, 1000);
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [tokens, loaded]);

  const updateColor = useCallback((key: keyof DesignTokens['colors'], value: string) => {
    setTokens((prev) => {
      const updated = { ...prev.colors, [key]: value };
      if (key === 'olive') updated.oliveLight = lighten(value, 30);
      if (key === 'gold') updated.goldLight = lighten(value, 40);
      return { ...prev, colors: updated };
    });
  }, []);

  const updateTypography = useCallback((key: keyof DesignTokens['typography'], value: string) => {
    setTokens((prev) => ({
      ...prev,
      typography: { ...prev.typography, [key]: value },
    }));
  }, []);

  const getPresets = useCallback((sectionType: SectionType): SectionPreset[] => {
    return SECTION_PRESETS[sectionType] || [];
  }, []);

  const resetTokens = useCallback(() => {
    setTokens(DEFAULT_DESIGN_TOKENS);
  }, []);

  return (
    <ThemeContext.Provider value={{ tokens, setTokens, updateColor, updateTypography, getPresets, resetTokens, loaded }}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeContext;
