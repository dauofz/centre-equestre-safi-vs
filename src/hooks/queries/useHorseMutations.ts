import { useMutation, useQueryClient } from '@tanstack/react-query';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import type { Horse } from '../../types';
import { COLLECTIONS } from '../../constants/firestore';
import { HorseOwnershipService } from '../../services/horseOwnershipService';

const HORSES_QUERY_KEY = [COLLECTIONS.HORSES] as const;
const MEMBERS_QUERY_KEY = [COLLECTIONS.MEMBERS] as const;

export function useCreateHorse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (horseData: Partial<Horse>) => {
      const horseId = await HorseOwnershipService.saveHorse(
        db,
        undefined,
        horseData as any
      );
      return { id: horseId, ...horseData };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: HORSES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: MEMBERS_QUERY_KEY });
    },
  });
}

export function useUpdateHorse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...data }: Partial<Horse> & { id: string }) => {
      await HorseOwnershipService.saveHorse(
        db,
        id,
        data as any
      );
      return { id, ...data };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: HORSES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: MEMBERS_QUERY_KEY });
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
      await HorseOwnershipService.deleteHorse(db, id);
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: HORSES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: MEMBERS_QUERY_KEY });
    },
  });
}
