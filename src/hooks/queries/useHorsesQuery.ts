import { useQuery } from '@tanstack/react-query';
import type { Horse } from '../../types';

const HORSES_QUERY_KEY = ['horses'] as const;

/**
 * Hook TanStack Query pour le module chevaux.
 * 
 * Le cache est alimenté par un unique listener onSnapshot
 * géré dans <HorsesSyncProvider> (monté une seule fois dans l'arbre React).
 * 
 * Ce hook se contente de lire le cache TanStack Query.
 */
export function useHorsesQuery() {
  return useQuery<Horse[]>({
    queryKey: HORSES_QUERY_KEY,
    enabled: false,          // pas de fetch — onSnapshot remplit le cache
    refetchOnMount: false,
    initialData: [],
  });
}

/** Raccourci pour récupérer le tableau de chevaux directement */
export function useHorsesList(): Horse[] {
  const { data } = useHorsesQuery();
  return data ?? [];
}
