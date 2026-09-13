import React, { createContext, useContext, useEffect, useState } from 'react';
import { collection, onSnapshot, query, orderBy, where } from 'firebase/firestore';
import { db, handleFirestoreError } from '../../lib/firebase';
import { OperationType } from '../../types';
import { useAuth } from '../AuthContext';
import { useLoading } from './LoadingProvider';

interface FinanceContextType {
  transactions: any[];
}

const FinanceContext = createContext<FinanceContextType>({
  transactions: [],
});

export const useFinanceData = () => useContext(FinanceContext);

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isStaff } = useAuth();
  const [transactions, setTransactions] = useState<any[]>([]);
  const { markLoaded } = useLoading();

  useEffect(() => {
    if (!user) {
      setTransactions([]);
      return;
    }

    const unsubTrans = onSnapshot(
      isStaff
        ? query(collection(db, 'transactions'), orderBy('date', 'desc'))
        : query(collection(db, 'transactions'), where('memberUid', '==', user.uid), orderBy('date', 'desc')),
      (snap) => {
        setTransactions(snap.docs.map(d => ({ id: d.id, ...d.data() })));
        markLoaded('transactions');
      },
      (e) => {
        markLoaded('transactions');
        handleFirestoreError(e, OperationType.GET, 'transactions');
      }
    );

    return () => unsubTrans();
  }, [user, isStaff]);

  return (
    <FinanceContext.Provider value={{ transactions }}>
      {children}
    </FinanceContext.Provider>
  );
};
