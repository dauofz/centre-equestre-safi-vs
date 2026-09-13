import React, { createContext, useContext, useEffect, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db, handleFirestoreError } from '../../lib/firebase';
import { OperationType } from '../../types';
import { useAuth } from '../AuthContext';
import { useLoading } from './LoadingProvider';

interface AdminDataContextType {
  membersList: any[];
  stocks: any[];
  roles: any[];
}

const AdminDataContext = createContext<AdminDataContextType>({
  membersList: [],
  stocks: [],
  roles: [],
});

export const useAdminData = () => useContext(AdminDataContext);

export const AdminDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isStaff } = useAuth();
  const [membersList, setMembersList] = useState<any[]>([]);
  const [stocks, setStocks] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const { markLoaded } = useLoading();

  useEffect(() => {
    if (!user || !isStaff) {
      setMembersList([]);
      setStocks([]);
      setRoles([]);
      return;
    }

    const unsubMembers = onSnapshot(collection(db, 'members'), (snap) => {
      setMembersList(snap.docs.map(d => ({ uid: d.id, ...d.data() })));
      markLoaded('members');
    }, (e) => {
      markLoaded('members');
      handleFirestoreError(e, OperationType.GET, 'members');
    });

    const unsubStocks = onSnapshot(collection(db, 'stocks'), (snap) => {
      setStocks(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      markLoaded('stocks');
    }, (e) => {
      markLoaded('stocks');
      handleFirestoreError(e, OperationType.GET, 'stocks');
    });

    const unsubRoles = onSnapshot(collection(db, 'roles'), (snap) => {
      setRoles(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      markLoaded('roles');
    }, (e) => {
      console.warn('DataContext: Roles load failed:', e);
      setRoles([]);
      markLoaded('roles');
    });

    return () => {
      unsubMembers();
      unsubStocks();
      unsubRoles();
    };
  }, [user, isStaff]);

  return (
    <AdminDataContext.Provider value={{ membersList, stocks, roles }}>
      {children}
    </AdminDataContext.Provider>
  );
};
