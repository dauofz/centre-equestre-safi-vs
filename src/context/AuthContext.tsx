import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc, getDocs, query, collection, where } from 'firebase/firestore';
import { useTranslation } from 'react-i18next';
import { auth, db, handleFirestoreError } from '../lib/firebase';
import { Member, OperationType } from '../types';

interface AuthContextType {
  user: User | null;
  member: Member | null;
  loading: boolean;
  isAdmin: boolean;
  isStaff: boolean;
  permissions: {
    modules: string[];
    dashboards: string[];
  };
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  member: null,
  loading: true,
  isAdmin: false,
  isStaff: false,
  permissions: {
    modules: [],
    dashboards: [],
  },
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [member, setMember] = useState<Member | null>(null);
  const [loading, setLoading] = useState(true);
  const [permissions, setPermissions] = useState<{ modules: string[]; dashboards: string[] }>({ modules: [], dashboards: [] });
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
            setLoading(false);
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
            const data = docSnap.data() as Member;
            
            // Apply preferred language immediately
            if (data.preferredLanguage && i18n.language !== data.preferredLanguage) {
              i18n.changeLanguage(data.preferredLanguage);
            }

            setMember(data);

            // Phase 2: Load dynamic permissions
            if (data.roles && data.roles.length > 0) {
              try {
                const rolesSnap = await getDocs(collection(db, 'roles'));
                const allRoles = rolesSnap.docs.map(d => ({ id: d.id, ...d.data() } as any));
                
                const userRoles = allRoles.filter(r => data.roles.includes(r.id) || data.roles.includes(r.name));
                
                const mergedModules = new Set<string>();
                const mergedDashboards = new Set<string>();
                
                userRoles.forEach((r: any) => {
                  r.modules?.forEach((m: string) => mergedModules.add(m));
                  r.dashboards?.forEach((d: string) => mergedDashboards.add(d));
                });

                setPermissions({
                  modules: Array.from(mergedModules),
                  dashboards: Array.from(mergedDashboards)
                });
              } catch (rolesErr) {
                console.warn("[AuthContext] Failed to load dynamic roles:", rolesErr);
                // Fallback to basic roles if failed
                if (data.roles.includes('admin')) {
                  setPermissions({
                    modules: ['dashboard', 'analytics', 'members', 'roles', 'galops', 'users', 'horses', 'finances', 'planning', 'stocks', 'showcase', 'comm', 'archives', 'config'],
                    dashboards: ['revenue', 'members', 'horses', 'occupancy', 'stockAlerts', 'attendance']
                  });
                }
              }
            }
          } else {
            const newMember: Member = {
              uid: u.uid,
              displayName: u.displayName || 'Cavalier',
              email: u.email || '',
              roles: ['rider'],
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
          setPermissions({ modules: [], dashboards: [] });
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
  const ADMIN_EMAILS = ['dauofz@gmail.com', 'admin@ces-safi.ma', 'contact@ces-safi.ma'];
  
  const isHardcodedAdmin = !!(user && user.email && ADMIN_EMAILS.includes(user.email));
  const isAdmin = isHardcodedAdmin || !!(user && (member?.roles?.includes('admin') || member?.roles?.includes('manager')));
  const isStaff = isAdmin || !!(user && member?.roles?.some(r => r !== 'rider' && r !== 'tuteur'));

  return (
    <AuthContext.Provider value={{ user, member, loading, isAdmin, isStaff, permissions }}>
      {children}
    </AuthContext.Provider>
  );
};
