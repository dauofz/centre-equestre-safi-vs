import React from 'react';
import { QueryClient, QueryClientProvider, type QueryFunctionContext } from '@tanstack/react-query';
import { collection, doc, getDoc, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';

/**
 * QueryFn par défaut basé sur queryKey :
 *   ['collectionName']               → getDocs() → liste de documents
 *   ['collectionName', 'docId']       → getDoc()  → document unique ou null
 *   Autre format                      → erreur explicite
 */
export async function defaultQueryFn({ queryKey }: QueryFunctionContext) {
  const [first, ...rest] = queryKey;

  if (typeof first === 'string') {
    // Collection query: ['horses'] → getDocs(collection(db, 'horses'))
    if (rest.length === 0) {
      const snapshot = await getDocs(collection(db, first));
      return snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    }

    // Document query: ['horses', 'docId123'] → getDoc(doc(db, 'horses', 'docId123'))
    if (rest.length === 1 && typeof rest[0] === 'string') {
      const snapshot = await getDoc(doc(db, first, rest[0]));
      if (!snapshot.exists()) return null;
      return { id: snapshot.id, ...snapshot.data() };
    }
  }

  throw new Error(
    `Impossible de générer un queryFn pour la clé "${queryKey.join('.')}". ` +
    'Utilisez le format ["collection"] ou ["collection", "docId"], ' +
    'ou fournissez un queryFn explicite dans useQuery().'
  );
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: defaultQueryFn,
      retry: 2,
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});

export function QueryProvider({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
