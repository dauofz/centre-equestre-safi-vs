import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc, getDocs, query, collection, where } from 'firebase/firestore';
import { useTranslation } from 'react-i18next';
import { auth, db, handleFirestoreError } from '../lib/firebase';
import { Member, OperationType } from '../types';
import { ADMIN_EMAILS } from '../lib/constants';

interface AuthContextType {
  user: User | null;
  member: Member | null;
  loading: boolean;
  isAdmin: boolean;
  isStaff: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  member: null,
  loading: true,
  isAdmin: false,
  isStaff: false,
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [member, setMember] = useState<Member | null>(null);
  const [loading, setLoading] = useState(true);
  const { i18n } = useTranslation();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      try {
        setUser(u);
        if (u) {
          const docRef = doc(db, 'members', u.uid);
          let docSnap;
          try {
            docSnap = await getDoc(docRef);
          } catch (e) {
            handleFirestoreError(e, OperationType.GET, `members/${u.uid}`);
            return;
          }
          
          if (!docSnap.exists()) {
            const q = query(collection(db, 'members'), where('email', '==', u.email));
            try {
              const querySnap = await getDocs(q);
              if (!querySnap.empty) {
                const preDoc = querySnap.docs[0];
                const preData = preDoc.data() as Member;
                const newMember = { ...preData, uid: u.uid };
                await setDoc(docRef, newMember);
                docSnap = await getDoc(docRef);
              }
            } catch (e) {
              handleFirestoreError(e, OperationType.GET, 'members');
            }
          }

          if (docSnap && docSnap.exists()) {
            let data = docSnap.data() as Member;
            
            // Apply preferred language immediately
            if (data.preferredLanguage && i18n.language !== data.preferredLanguage) {
              i18n.changeLanguage(data.preferredLanguage);
            }

            // Bootstrap admin role if email matches, but prefer dynamic roles thereafter
            const isEmailAdmin = ADMIN_EMAILS.includes(u.email || '');
            if (isEmailAdmin && !data.roles?.includes('admin')) {
              data = { ...data, roles: Array.from(new Set([...(data.roles || []), 'admin'])), status: 'active' };
              try {
                await setDoc(docRef, data, { merge: true });
              } catch (e) {
                handleFirestoreError(e, OperationType.UPDATE, `members/${u.uid}`);
              }
            }
            setMember(data);
          } else {
            const isEmailAdmin = ADMIN_EMAILS.includes(u.email || '');
            const newMember: Member = {
              uid: u.uid,
              displayName: u.displayName || 'Cavalier',
              email: u.email || '',
              roles: [isEmailAdmin ? 'admin' : 'rider'],
              status: 'active'
            };
            try {
              await setDoc(docRef, newMember);
              setMember(newMember);
            } catch (e) {
              handleFirestoreError(e, OperationType.CREATE, `members/${u.uid}`);
            }
          }
        } else {
          setMember(null);
        }
      } catch (error) {
        console.error("Auth status change error:", error);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // Use dynamic roles from Firestore for authorization
  const isAdmin = !!(user && member?.roles?.includes('admin'));
  const isStaff = !!(user && (isAdmin || member?.roles?.some(r => ['manager', 'instructor', 'secretary'].includes(r))));

  return (
    <AuthContext.Provider value={{ user, member, loading, isAdmin, isStaff }}>
      {children}
    </AuthContext.Provider>
  );
};
