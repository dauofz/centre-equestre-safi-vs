import React, { createContext, useContext, useRef, useCallback, useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';

interface LoadingContextType {
  markLoaded: (name: string) => void;
  loading: boolean;
}

const LoadingContext = createContext<LoadingContextType>({
  markLoaded: () => {},
  loading: true,
});

export const useLoading = () => useContext(LoadingContext);

export const LoadingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isStaff } = useAuth();
  const [loading, setLoading] = useState(true);
  const loadedSubsystems = useRef<Set<string>>(new Set());
  const currentUserId = user?.uid || null;
  const prevUserIdRef = useRef<string | null>(null);

  // When user changes, reset auth-dependent subsystems
  useEffect(() => {
    if (prevUserIdRef.current !== currentUserId) {
      prevUserIdRef.current = currentUserId;
      const authKeys = ['horses', 'lessons', 'bookings', 'transactions', 'members', 'stocks', 'roles'];
      authKeys.forEach(k => loadedSubsystems.current.delete(k));
      setLoading(true);
    }
  }, [currentUserId]);

  const markLoaded = useCallback((name: string) => {
    loadedSubsystems.current.add(name);

    const required = new Set(['club', 'galops', 'vitrine', 'languages', 'news']);

    if (user) {
      required.add('horses');
      required.add('lessons');
      required.add('bookings');
      required.add('transactions');

      if (isStaff) {
        required.add('members');
        required.add('stocks');
        required.add('roles');
      }
    }

    const allReady = Array.from(required).every(req => loadedSubsystems.current.has(req));
    if (allReady) {
      setLoading(false);
    }
  }, [user, isStaff]);

  return (
    <LoadingContext.Provider value={{ markLoaded, loading }}>
      {children}
    </LoadingContext.Provider>
  );
};
