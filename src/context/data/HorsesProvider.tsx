import React, { createContext, useContext, useEffect, useState } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db, handleFirestoreError } from '../../lib/firebase';
import { Horse, OperationType } from '../../types';
import { useAuth } from '../AuthContext';
import { useLoading } from './LoadingProvider';

interface HorsesContextType {
  horses: Horse[];
}

const HorsesContext = createContext<HorsesContextType>({
  horses: [],
});

export const useHorsesData = () => useContext(HorsesContext);

export const HorsesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [horses, setHorses] = useState<Horse[]>([]);
  const { markLoaded } = useLoading();

  useEffect(() => {
    if (!user) {
      setHorses([]);
      return;
    }

    const unsub = onSnapshot(query(collection(db, 'horses'), orderBy('name')), (snap) => {
      setHorses(snap.docs.map(d => ({ id: d.id, ...d.data() } as Horse)));
      markLoaded('horses');
    }, (e) => {
      markLoaded('horses');
      handleFirestoreError(e, OperationType.GET, 'horses');
    });

    return () => unsub();
  }, [user]);

  return (
    <HorsesContext.Provider value={{ horses }}>
      {children}
    </HorsesContext.Provider>
  );
};
