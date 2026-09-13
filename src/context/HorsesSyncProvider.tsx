import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from './AuthContext';
import type { Horse } from '../types';

const HORSES_QUERY_KEY = ['horses'] as const;

/**
 * Met en place un unique listener Firestore onSnapshot pour le module chevaux.
 * Les données sont stockées dans le cache TanStack Query.
 * Ce provider doit être monté une seule fois dans l'arbre React.
 */
export function HorsesSyncProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!user) {
      queryClient.setQueryData<Horse[]>(HORSES_QUERY_KEY, []);
      return;
    }

    const unsub = onSnapshot(
      query(collection(db, 'horses'), orderBy('name')),
      (snap) => {
        const horses = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Horse));
        queryClient.setQueryData<Horse[]>(HORSES_QUERY_KEY, horses);
      },
      (error) => {
        console.error('HorsesSyncProvider onSnapshot error:', error);
      }
    );

    return () => unsub();
  }, [user, queryClient]);

  return <>{children}</>;
}
