import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { useQuery } from '@tanstack/react-query';

// ── Mocks Firebase ──────────────────────────────────────────────────────────
vi.mock('firebase/firestore', () => ({
  collection: vi.fn((db, path) => ({ _db: db, _path: path, _type: 'collection' })),
  doc: vi.fn((db, path, ...rest) => ({ _db: db, _path: path, _id: rest[0], _type: 'doc' })),
  getDoc: vi.fn(),
  getDocs: vi.fn(),
  getFirestore: vi.fn(() => ({ _mock: true })),
  getDocFromServer: vi.fn(),
  enableIndexedDbPersistence: vi.fn(() => Promise.resolve()),
  Timestamp: { fromDate: vi.fn() },
}));

vi.mock('firebase/app', () => ({
  initializeApp: vi.fn(() => ({})),
}));

vi.mock('firebase/auth', () => ({
  getAuth: vi.fn(() => ({
    onAuthStateChanged: vi.fn((cb) => {
      if (typeof cb === 'function') cb(null);
      return () => {};
    }),
  })),
  setPersistence: vi.fn(() => Promise.resolve()),
  browserLocalPersistence: {},
}));

vi.mock('firebase/storage', () => ({
  getStorage: vi.fn(),
}));

// ── SUT ────────────────────────────────────────────────────────────────────
import { QueryProvider, queryClient } from './QueryProvider';
import * as firestore from 'firebase/firestore';

// ── Test helpers ───────────────────────────────────────────────────────────

/** A simple component that fetches a collection using the default queryFn */
function CollectionList({ collectionName }: { collectionName: string }) {
  const { data, isPending, error } = useQuery<any[]>({ queryKey: [collectionName] });

  if (isPending) return <div data-testid="loading">Chargement…</div>;
  if (error) return <div data-testid="error">{error.message}</div>;
  if (!data || data.length === 0) return <div data-testid="empty">Aucun résultat</div>;

  return (
    <div data-testid="data">
      {data.map((item: any) => (
        <div key={item.id} data-testid={`item-${item.id}`}>
          {item.name || item.title || item.id}
        </div>
      ))}
    </div>
  );
}

/** A component that fetches a single document by ID */
function DocumentView({ collectionName, docId }: { collectionName: string; docId: string }) {
  const { data, isPending, error } = useQuery<any>({ queryKey: [collectionName, docId] });

  if (isPending) return <div data-testid="loading">Chargement…</div>;
  if (error) return <div data-testid="error">{error.message}</div>;
  if (data === null) return <div data-testid="not-found">Document introuvable</div>;

  return (
    <div data-testid="data">
      <span data-testid="doc-id">{data.id}</span>
      <span data-testid="doc-name">{data.name}</span>
    </div>
  );
}

/** A component that uses an invalid queryKey format (should throw at runtime) */
function InvalidQuery() {
  const { data, isPending, error } = useQuery<any>({
    queryKey: ['horses', 'sub', 'extra'],
    retry: false,
  });

  if (isPending) return <div data-testid="loading">Chargement…</div>;
  if (error) return <div data-testid="error">Erreur : {error.message}</div>;
  return <div data-testid="data">{JSON.stringify(data)}</div>;
}

// ── Tests ──────────────────────────────────────────────────────────────────

describe('QueryProvider — intégration avec useQuery', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    queryClient.clear();
  });

  // ── Collection query ────────────────────────────────────────────────────
  describe("['collection'] — requête collection", () => {
    it('rend la liste des documents fournis par Firestore', async () => {
      vi.mocked(firestore.getDocs).mockResolvedValueOnce({
        docs: [
          { id: 'h1', data: () => ({ name: 'Thunder' }) },
          { id: 'h2', data: () => ({ name: 'Storm' }) },
        ],
      } as any);

      render(
        <QueryProvider>
          <CollectionList collectionName="horses" />
        </QueryProvider>
      );

      // Attendre que le chargement se termine et les données apparaissent
      await waitFor(() => {
        expect(screen.getByTestId('data')).toBeTruthy();
      });

      expect(screen.getByText('Thunder')).toBeTruthy();
      expect(screen.getByText('Storm')).toBeTruthy();
      expect(firestore.collection).toHaveBeenCalledWith(expect.anything(), 'horses');
    });

    it('affiche "Aucun résultat" quand la collection est vide', async () => {
      vi.mocked(firestore.getDocs).mockResolvedValueOnce({ docs: [] } as any);

      render(
        <QueryProvider>
          <CollectionList collectionName="members" />
        </QueryProvider>
      );

      await waitFor(() => {
        expect(screen.getByTestId('empty')).toBeTruthy();
      });
    });
  });

  // ── Document query ──────────────────────────────────────────────────────
  describe("['collection', 'docId'] — requête document", () => {
    it('rend les données du document', async () => {
      vi.mocked(firestore.getDoc).mockResolvedValueOnce({
        exists: () => true,
        id: 'lang123',
        data: () => ({ name: 'Français' }),
      } as any);

      render(
        <QueryProvider>
          <DocumentView collectionName="settings" docId="languages" />
        </QueryProvider>
      );

      await waitFor(() => {
        expect(screen.getByTestId('doc-id')).toHaveTextContent('lang123');
      });

      expect(screen.getByTestId('doc-name')).toHaveTextContent('Français');
      expect(firestore.doc).toHaveBeenCalledWith(expect.anything(), 'settings', 'languages');
    });

    it('affiche "Document introuvable" quand le doc nexiste pas', async () => {
      vi.mocked(firestore.getDoc).mockResolvedValueOnce({
        exists: () => false,
      } as any);

      render(
        <QueryProvider>
          <DocumentView collectionName="settings" docId="missing" />
        </QueryProvider>
      );

      await waitFor(() => {
        expect(screen.getByTestId('not-found')).toBeTruthy();
      });
    });
  });

  // ── Loading state ───────────────────────────────────────────────────────
  it("affiche un indicateur de chargement pendant le fetch", async () => {
    // Ne pas résoudre la promesse immédiatement
    vi.mocked(firestore.getDocs).mockReturnValueOnce(new Promise(() => {}));

    render(
      <QueryProvider>
        <CollectionList collectionName="horses-unique-loading-test" />
      </QueryProvider>
    );

    // Attendre que le composant soit monté et que React Query
    // soit dans l'état 'pending' (sur le tick suivant)
    await waitFor(() => {
      expect(screen.getByTestId('loading')).toBeTruthy();
    });
    expect(screen.getByText('Chargement…')).toBeTruthy();
  });

  // ── Error state ─────────────────────────────────────────────────────────
  it("affiche une erreur quand le queryKey est invalide", async () => {
    render(
      <QueryProvider>
        <InvalidQuery />
      </QueryProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('error')).toBeTruthy();
    });

    expect(screen.getByText(/Impossible de générer un queryFn/)).toBeTruthy();
  });
});
