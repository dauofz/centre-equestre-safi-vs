import { useMemo } from 'react';
import { useData } from '../context/DataContext';
import { LANGUAGES } from '../lib/constants';

export function useAvailableLanguages() {
  const { languageConfig } = useData();

  const panelLangs = useMemo(() => {
    if (!languageConfig) return LANGUAGES.filter(l => l.code === 'fr');
    return LANGUAGES.filter(l => languageConfig[l.code]?.panel);
  }, [languageConfig]);

  const vitrineLangs = useMemo(() => {
    if (!languageConfig) return LANGUAGES.filter(l => l.code === 'fr');
    return LANGUAGES.filter(l => languageConfig[l.code]?.vitrine);
  }, [languageConfig]);

  return { panelLangs, vitrineLangs };
}
