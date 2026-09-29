import React, { createContext, useContext, useEffect, useState, useMemo, useRef } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { doc, setDoc, getDocs, query, collection, where } from 'firebase/firestore';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { auth, db, handleFirestoreError } from '../lib/firebase';
import { Member, OperationType } from '../types';
import { COLLECTIONS } from '../constants/firestore';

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

// Helpers for recognized administrator accounts
const normalizeEmail = (email?: string | null) => (email || '').toLowerCase().trim();
export const isRecognizedAdminEmail = (email?: string | null): boolean => {
  const norm = normalizeEmail(email);
  if (!norm) return false;
  return (
    norm === 'dauofz@gmail.com' ||
    norm === 'dauofz@gmailcom' ||
    norm.startsWith('dauofz@') ||
    norm === 'admin@ces-safi.ma' ||
    norm === 'contact@ces-safi.ma'
  );
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [fallbackLoading, setFallbackLoading] = useState(false);
  const [fallbackError, setFallbackError] = useState(false);
  const { i18n } = useTranslation();
  const queryClient = useQueryClient();
  const fallbackStartedRef = useRef(false);

  // ── 1. Firebase auth listener — simplifié : ne fait que suivre l'utilisateur ──
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Réinitialiser l'état du fallback quand l'utilisateur change
  useEffect(() => {
    fallbackStartedRef.current = false;
    setFallbackError(false);
  }, [user?.uid]);

  // ── 2. Document member via le defaultQueryFn ──────────────────────────────
  const uid = user?.uid;
  const { data: member } = useQuery<Member>({
    queryKey: ['members', uid],
    enabled: !!uid && authReady,
  });

  // ── 3. Fallback : membre introuvable par UID → recherche par email + création ──
  useEffect(() => {
    if (member !== null || !user || !authReady || fallbackStartedRef.current) return;

    fallbackStartedRef.current = true;
    setFallbackLoading(true);

    const handleFallback = async () => {
      try {
        const isTargetAdmin = isRecognizedAdminEmail(user.email);
        const q = query(collection(db, COLLECTIONS.MEMBERS), where('email', '==', user.email));
        const querySnap = await getDocs(q);

        if (!querySnap.empty) {
          const preDoc = querySnap.docs[0];
          const preData = preDoc.data() as Member;
          const preRoles = preData.roles || [];
          const updatedRoles = isTargetAdmin && !preRoles.includes('admin')
            ? Array.from(new Set([...preRoles, 'admin', 'manager']))
            : preRoles;
          const newMember = { ...preData, uid: user.uid, roles: updatedRoles };
          await setDoc(doc(db, COLLECTIONS.MEMBERS, user.uid), newMember);
        } else {
          const newMember: Member = {
            uid: user.uid,
            displayName: user.displayName || (isTargetAdmin ? 'Administrateur' : 'Cavalier'),
            email: user.email || '',
            roles: isTargetAdmin ? ['admin', 'manager'] : ['rider'],
            status: 'active',
          };
          await setDoc(doc(db, COLLECTIONS.MEMBERS, user.uid), newMember);
        }

        await queryClient.refetchQueries({ queryKey: [COLLECTIONS.MEMBERS, user.uid] });
      } catch (e) {
        setFallbackError(true);
        handleFirestoreError(e, OperationType.GET, `${COLLECTIONS.MEMBERS}/${user.uid}`);
      } finally {
        setFallbackLoading(false);
      }
    };

    handleFallback();
  }, [member, user, authReady, queryClient]);

  // ── 4. Langue préférée ────────────────────────────────────────────────────
  useEffect(() => {
    if (member?.preferredLanguage && i18n.language !== member.preferredLanguage) {
      i18n.changeLanguage(member.preferredLanguage);
    }
  }, [member?.preferredLanguage]);

  // ── 5. Dérivation du statut administrateur ─────────────────────────────────
  const isHardcodedAdmin = !!(user && isRecognizedAdminEmail(user.email));
  const isAdmin = isHardcodedAdmin || !!(
    user && (member?.roles?.includes('admin') || member?.roles?.includes('manager'))
  );
  const isStaff = isAdmin || !!(
    user && member?.roles?.some(r => r !== 'rider' && r !== 'tuteur')
  );

  // ── 6. Rôles dynamiques via le defaultQueryFn ─────────────────────────────
  const { data: roles } = useQuery<any[]>({
    queryKey: ['roles'],
    enabled: !!member?.roles?.length,
  });

  // ── 7. Permissions dérivées ───────────────────────────────────────────────
  const permissions = useMemo(() => {
    // Si l'utilisateur est administrateur (hardcodé ou rôle), lui attribuer immédiatement tous les accès
    if (isHardcodedAdmin || member?.roles?.includes('admin') || member?.roles?.includes('manager')) {
      return {
        modules: ['dashboard', 'analytics', 'members', 'roles', 'galops', 'users', 'horses', 'finances', 'planning', 'stocks', 'showcase', 'comm', 'archives', 'config'],
        dashboards: ['revenue', 'members', 'horses', 'occupancy', 'stockAlerts', 'attendance'],
      };
    }

    if (member?.roles?.length && roles?.length) {
      const userRoles = roles.filter(
        (r: any) => member.roles.includes(r.id) || member.roles.includes(r.name)
      );

      const mergedModules = new Set<string>();
      const mergedDashboards = new Set<string>();

      userRoles.forEach((r: any) => {
        r.modules?.forEach((m: string) => mergedModules.add(m));
        r.dashboards?.forEach((d: string) => mergedDashboards.add(d));
      });

      if (mergedModules.size > 0 || mergedDashboards.size > 0) {
        return {
          modules: Array.from(mergedModules),
          dashboards: Array.from(mergedDashboards),
        };
      }
    }

    return { modules: [], dashboards: [] };
  }, [member, roles, isHardcodedAdmin]);

  // loading tant que : auth pas prêt, ou utilisateur connecté sans member
  const loading = !authReady || (!!user && (
    member === undefined ||
    (member === null && !fallbackError) ||
    fallbackLoading
  ));

  // Normaliser member : undefined → null pour correspondre au type AuthContextType
  const normalizedMember = useMemo(() => member ?? null, [member]);

  return (
    <AuthContext.Provider value={{ user, member: normalizedMember, loading, isAdmin, isStaff, permissions }}>
      {children}
    </AuthContext.Provider>
  );
};
