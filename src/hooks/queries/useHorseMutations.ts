import { useMutation, useQueryClient } from '@tanstack/react-query';
import { doc, setDoc, addDoc, collection, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import type { Horse } from '../../types';
import { COLLECTIONS } from '../../constants/firestore';

const HORSES_QUERY_KEY = [COLLECTIONS.HORSES] as const;

export function useCreateHorse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (horseData: Partial<Horse>) => {
      const docRef = await addDoc(collection(db, COLLECTIONS.HORSES), {
        ...horseData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return { id: docRef.id, ...horseData };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: HORSES_QUERY_KEY });
    },
  });
}

export function useUpdateHorse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...data }: Partial<Horse> & { id: string }) => {
      await setDoc(doc(db, COLLECTIONS.HORSES, id), { ...data, updatedAt: serverTimestamp() }, { merge: true });
      return { id, ...data };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: HORSES_QUERY_KEY });
    },
  });
}

export function useArchiveHorse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await setDoc(doc(db, COLLECTIONS.HORSES, id), { status: 'Archived', updatedAt: serverTimestamp() }, { merge: true });
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: HORSES_QUERY_KEY });
    },
  });
}

export function useDeleteHorse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await deleteDoc(doc(db, COLLECTIONS.HORSES, id));
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: HORSES_QUERY_KEY });
    },
  });
}
