import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { useAuth, AuthProvider } from './AuthContext';

// ── Contrôle du callback onAuthStateChanged ────────────────────────────────
const authCallback = vi.hoisted(() => ({ current: null as ((u: any) => void) | null }));

vi.mock('firebase/auth', () => ({
  onAuthStateChanged: vi.fn((_auth: any, cb: (u: any) => void) => {
    authCallback.current = cb;
    return () => {
      authCallback.current = null;
    };
  }),
  getAuth: vi.fn(() => ({
    onAuthStateChanged: vi.fn(),
  })),
  setPersistence: vi.fn(() => Promise.resolve()),
  browserLocalPersistence: {},
}));

vi.mock('firebase/firestore', () => ({
  collection: vi.fn((db: any, path: string) => ({ _db: db, _path: path })),
  doc: vi.fn((db: any, path: string, ...rest: string[]) => ({
    _db: db, _path: path, _id: rest[0],
  })),
  query: vi.fn((...args: any[]) => ({ _type: 'query', args })),
  where: vi.fn(() => ({ _type: 'where' })),
  getDoc: vi.fn(),
  getDocs: vi.fn(),
  setDoc: vi.fn(() => Promise.resolve()),
  getFirestore: vi.fn(() => ({ _mockDb: true })),
  getDocFromServer: vi.fn(),
  enableIndexedDbPersistence: vi.fn(() => Promise.resolve()),
  Timestamp: { fromDate: vi.fn() },
}));

vi.mock('firebase/app', () => ({
  initializeApp: vi.fn(() => ({})),
}));

vi.mock('firebase/storage', () => ({
  getStorage: vi.fn(),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: {
      language: 'fr',
      changeLanguage: vi.fn(),
    },
  }),
}));

// Mock handleFirestoreError pour éviter les rejets non gérés dans le test d'échec
vi.mock('../lib/firebase', async () => {
  const actual = await vi.importActual<typeof import('../lib/firebase')>('../lib/firebase');
  return {
    ...actual,
    handleFirestoreError: vi.fn(),
  };
});

// ── SUT ────────────────────────────────────────────────────────────────────
import { QueryProvider, queryClient } from './QueryProvider';
import * as firestore from 'firebase/firestore';
import { handleFirestoreError } from '../lib/firebase';

// ── Helpers ────────────────────────────────────────────────────────────────

function renderWithProviders(ui: React.ReactElement) {
  return render(
    <QueryProvider>
      <AuthProvider>{ui}</AuthProvider>
    </QueryProvider>
  );
}

function TestConsumer() {
  const { user, member, loading, isAdmin, isStaff, permissions } = useAuth();

  if (loading) {
    return <div data-testid="loading">Chargement…</div>;
  }

  return (
    <div>
      <span data-testid="user-uid">{user?.uid || 'null'}</span>
      <span data-testid="member-uid">{member?.uid || 'null'}</span>
      <span data-testid="member-name">{member?.displayName || 'null'}</span>
      <span data-testid="member-roles">{JSON.stringify(member?.roles || [])}</span>
      <span data-testid="is-admin">{String(isAdmin)}</span>
      <span data-testid="is-staff">{String(isStaff)}</span>
      <span data-testid="permissions-modules">
        {JSON.stringify(permissions.modules)}
      </span>
      <span data-testid="permissions-dashboards">
        {JSON.stringify(permissions.dashboards)}
      </span>
    </div>
  );
}

const memberDoc = {
  id: 'uid123',
  exists: () => true,
  data: () => ({
    uid: 'uid123',
    displayName: 'Jean Dupont',
    email: 'jean@example.com',
    roles: ['admin', 'instructor'],
    status: 'active',
  }),
};

const memberData = {
  uid: 'uid123',
  displayName: 'Jean Dupont',
  email: 'jean@example.com',
  roles: ['admin', 'instructor'],
  status: 'active',
};

const mockAdminRole = {
  id: 'admin',
  data: () => ({
    name: 'admin',
    modules: ['dashboard', 'analytics', 'members'],
    dashboards: ['revenue', 'members'],
  }),
};

// ── Tests ──────────────────────────────────────────────────────────────────

describe('AuthContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    authCallback.current = null;
    queryClient.clear();
  });

  // ── Loading initial ────────────────────────────────────────────────────
  it('affiche le chargement avant que onAuthStateChanged ne réponde', async () => {
    // Ne pas appeler authCallback — l'état auth n'est pas encore prêt
    renderWithProviders(<TestConsumer />);

    expect(screen.getByTestId('loading')).toBeTruthy();
  });

  // ── Non connecté ───────────────────────────────────────────────────────
  it("fournit user=null, member=null, loading=false quand personne n'est connecté", async () => {
    renderWithProviders(<TestConsumer />);

    // Simuler onAuthStateChanged avec null (pas d'utilisateur)
    expect(authCallback.current).not.toBeNull();
    authCallback.current!(null);

    await waitFor(() => {
      expect(screen.queryByTestId('loading')).toBeNull();
    });

    expect(screen.getByTestId('user-uid').textContent).toBe('null');
    expect(screen.getByTestId('member-uid').textContent).toBe('null');
    expect(screen.getByTestId('is-admin').textContent).toBe('false');
    expect(screen.getByTestId('is-staff').textContent).toBe('false');
  });

  // ── Connecté avec membre existant ──────────────────────────────────────
  it('charge le membre quand un utilisateur est connecté', async () => {
    vi.mocked(firestore.getDoc).mockResolvedValueOnce(memberDoc as any);

    renderWithProviders(<TestConsumer />);

    authCallback.current!({
      uid: 'uid123',
      email: 'jean@example.com',
      displayName: 'Jean Dupont',
    });

    await waitFor(() => {
      expect(screen.queryByTestId('loading')).toBeNull();
    });

    expect(screen.getByTestId('member-name').textContent).toBe('Jean Dupont');
    expect(screen.getByTestId('member-roles').textContent).toBe(
      JSON.stringify(['admin', 'instructor'])
    );
  });

  // ── Admin / Staff ──────────────────────────────────────────────────────
  it("calcule isAdmin et isStaff à partir des rôles du membre", async () => {
    vi.mocked(firestore.getDoc).mockResolvedValueOnce(memberDoc as any);

    renderWithProviders(<TestConsumer />);

    authCallback.current!({
      uid: 'uid123',
      email: 'jean@example.com',
    });

    await waitFor(() => {
      expect(screen.queryByTestId('loading')).toBeNull();
    });

    expect(screen.getByTestId('is-admin').textContent).toBe('true');
    expect(screen.getByTestId('is-staff').textContent).toBe('true');
  });

  // ── Staff non-admin (instructor) ───────────────────────────────────────
  it("reconnaît un staff non-admin (roles: ['instructor']) — isAdmin=false, isStaff=true", async () => {
    const instructorMember = {
      id: 'instructor-uid',
      exists: () => true,
      data: () => ({
        uid: 'instructor-uid',
        displayName: 'Marie Instructor',
        email: 'marie@example.com',
        roles: ['instructor'],
        status: 'active',
      }),
    };

    vi.mocked(firestore.getDoc).mockResolvedValueOnce(instructorMember as any);

    renderWithProviders(<TestConsumer />);

    authCallback.current!({
      uid: 'instructor-uid',
      email: 'marie@example.com',
      displayName: 'Marie Instructor',
    });

    await waitFor(() => {
      expect(screen.queryByTestId('loading')).toBeNull();
    });

    // Staff mais pas admin
    expect(screen.getByTestId('is-admin').textContent).toBe('false');
    expect(screen.getByTestId('is-staff').textContent).toBe('true');
    expect(screen.getByTestId('member-roles').textContent).toBe(
      JSON.stringify(['instructor'])
    );
    // Pas de permissions : ni admin roles ni roles chargés depuis Firestore
    expect(screen.getByTestId('permissions-modules').textContent).toBe(
      JSON.stringify([])
    );
    expect(screen.getByTestId('permissions-dashboards').textContent).toBe(
      JSON.stringify([])
    );
  });

  // ── Admin hardcodé par email ───────────────────────────────────────────
  it("reconnaît les admins hardcodés par email (même sans rôles)", async () => {
    // Membre sans rôle admin
    const basicMember = {
      id: 'admin-email-uid',
      exists: () => true,
      data: () => ({
        uid: 'admin-email-uid',
        displayName: 'Super Admin',
        email: 'dauofz@gmail.com',
        roles: ['rider'],
        status: 'active',
      }),
    };
    vi.mocked(firestore.getDoc).mockResolvedValueOnce(basicMember as any);

    renderWithProviders(<TestConsumer />);

    authCallback.current!({
      uid: 'admin-email-uid',
      email: 'dauofz@gmail.com',
    });

    await waitFor(() => {
      expect(screen.queryByTestId('loading')).toBeNull();
    });

    // isAdmin est true grâce à l'email hardcodé, même si le rôle est 'rider'
    expect(screen.getByTestId('is-admin').textContent).toBe('true');
    expect(screen.getByTestId('is-staff').textContent).toBe('true');
    expect(screen.getByTestId('member-roles').textContent).toContain('rider');
  });

  // ── Rôles chargés → permissions ───────────────────────────────────────
  it('calcule les permissions à partir des rôles Firestore', async () => {
    vi.mocked(firestore.getDoc).mockResolvedValueOnce(memberDoc as any);
    vi.mocked(firestore.getDocs).mockResolvedValueOnce({
      docs: [mockAdminRole],
    } as any);

    renderWithProviders(<TestConsumer />);

    authCallback.current!({
      uid: 'uid123',
      email: 'jean@example.com',
    });

    await waitFor(() => {
      expect(screen.queryByTestId('loading')).toBeNull();
    });

    await waitFor(() => {
      const modulesText = screen.getByTestId('permissions-modules').textContent;
      expect(modulesText).toContain('dashboard');
      expect(modulesText).toContain('analytics');
      expect(modulesText).toContain('members');
    });
  });

  // ── Fallback : membre introuvable par UID → recherche par email ────────
  it('déclenche le fallback quand le doc membre est introuvable', async () => {
    // getDoc retourne null (document inexistant)
    vi.mocked(firestore.getDoc).mockResolvedValueOnce({
      exists: () => false,
    } as any);
    // getDocs pour la recherche par email retourne un membre pré-existant
    vi.mocked(firestore.getDocs).mockResolvedValueOnce({
      empty: false,
      docs: [
        {
          id: 'pre-existing-id',
          data: () => ({
            uid: 'pre-existing-id',
            displayName: 'Ancien Compte',
            email: 'jean@example.com',
            roles: ['rider'],
            status: 'active',
          }),
        },
      ],
    } as any);
    // Après setDoc, refetchQueries → getDoc retourne le membre migré
    vi.mocked(firestore.getDoc).mockResolvedValueOnce({
      id: 'uid123',
      exists: () => true,
      data: () => ({
        uid: 'uid123',
        displayName: 'Ancien Compte',
        email: 'jean@example.com',
        roles: ['rider'],
        status: 'active',
      }),
    } as any);

    renderWithProviders(<TestConsumer />);

    authCallback.current!({
      uid: 'uid123',
      email: 'jean@example.com',
    });

    await waitFor(
      () => {
        expect(screen.queryByTestId('loading')).toBeNull();
      },
      { timeout: 3000 }
    );

    // Le membre a été trouvé via fallback (recherche par email)
    expect(screen.getByTestId('member-name').textContent).toBe('Ancien Compte');
    expect(firestore.setDoc).toHaveBeenCalledWith(
      expect.any(Object),
      expect.objectContaining({ uid: 'uid123' })
    );
  });

  // ── Fallback : création d'un nouveau membre ────────────────────────────
  it("crée un nouveau membre dans Firestore si aucun n'existe par email", async () => {
    // getDoc retourne null
    vi.mocked(firestore.getDoc).mockResolvedValueOnce({
      exists: () => false,
    } as any);
    // getDocs pour l'email ne trouve rien
    vi.mocked(firestore.getDocs).mockResolvedValueOnce({
      empty: true,
      docs: [],
    } as any);
    // Après setDoc, refetchQueries → getDoc retourne le nouveau membre
    vi.mocked(firestore.getDoc).mockResolvedValueOnce({
      id: 'new-uid',
      exists: () => true,
      data: () => ({
        uid: 'new-uid',
        displayName: 'Nouveau Cavalier',
        email: 'nouveau@example.com',
        roles: ['rider'],
        status: 'active',
      }),
    } as any);

    renderWithProviders(<TestConsumer />);

    authCallback.current!({
      uid: 'new-uid',
      email: 'nouveau@example.com',
      displayName: 'Nouveau Cavalier',
    });

    await waitFor(
      () => {
        expect(screen.queryByTestId('loading')).toBeNull();
      },
      { timeout: 3000 }
    );

    expect(screen.getByTestId('member-name').textContent).toBe('Nouveau Cavalier');
    // Vérifie que setDoc a été appelé avec un nouveau membre
    expect(firestore.setDoc).toHaveBeenCalledWith(
      expect.any(Object),
      expect.objectContaining({
        uid: 'new-uid',
        email: 'nouveau@example.com',
        roles: ['rider'],
      })
    );
  });

  // ── Fallback : échec d'écriture ──────────────────────────────────────────
  it("quand setDoc rejette (fallback en erreur), loading devient false et member reste null", async () => {
    // getDoc retourne null (document inexistant par UID)
    vi.mocked(firestore.getDoc).mockResolvedValueOnce({
      exists: () => false,
    } as any);
    // getDocs pour l'email — retourne vide, on va devoir créer
    vi.mocked(firestore.getDocs).mockResolvedValueOnce({
      empty: true,
      docs: [],
    } as any);
    // setDoc REJETTE → simulation d'échec Firestore (permission, réseau, etc.)
    vi.mocked(firestore.setDoc).mockRejectedValueOnce(new Error('Permission denied'));

    renderWithProviders(<TestConsumer />);

    authCallback.current!({
      uid: 'fail-uid',
      email: 'fail@example.com',
      displayName: 'Test Fail',
    });

    await waitFor(
      () => {
        expect(screen.queryByTestId('loading')).toBeNull();
      },
      { timeout: 3000 }
    );

    // Member doit être null (le fallback a échoué)
    expect(screen.getByTestId('member-uid').textContent).toBe('null');
    expect(screen.getByTestId('member-name').textContent).toBe('null');

    // User est toujours connecté malgré l'échec
    expect(screen.getByTestId('user-uid').textContent).toBe('fail-uid');

    // isAdmin et isStaff doivent être false (pas de member → pas de rôles)
    expect(screen.getByTestId('is-admin').textContent).toBe('false');
    expect(screen.getByTestId('is-staff').textContent).toBe('false');

    // handleFirestoreError doit avoir été appelé avec l'erreur
    expect(handleFirestoreError).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'Permission denied' }),
      expect.any(String),
      expect.stringContaining('fail-uid')
    );

    // setDoc a bien été tenté
    expect(firestore.setDoc).toHaveBeenCalledWith(
      expect.any(Object),
      expect.objectContaining({ uid: 'fail-uid' })
    );
  });

  it("reconnaît dauofz@gmailcom sans point et lui accorde tous les accès administrateur", async () => {
    const basicMember = {
      id: 'dauofz-uid',
      exists: () => true,
      data: () => ({
        uid: 'dauofz-uid',
        displayName: 'Dauofz Admin',
        email: 'dauofz@gmailcom',
        roles: ['rider'],
        status: 'active',
      }),
    };
    vi.mocked(firestore.getDoc).mockResolvedValueOnce(basicMember as any);

    renderWithProviders(<TestConsumer />);

    authCallback.current!({
      uid: 'dauofz-uid',
      email: 'dauofz@gmailcom',
    });

    await waitFor(() => {
      expect(screen.queryByTestId('loading')).toBeNull();
    });

    expect(screen.getByTestId('is-admin').textContent).toBe('true');
    expect(screen.getByTestId('is-staff').textContent).toBe('true');
    const modules = JSON.parse(screen.getByTestId('permissions-modules').textContent || '[]');
    expect(modules).toContain('dashboard');
    expect(modules).toContain('horses');
    expect(modules).toContain('planning');
    expect(modules).toContain('members');
  });
});
