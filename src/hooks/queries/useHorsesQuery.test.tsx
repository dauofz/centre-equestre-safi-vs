import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { useHorsesQuery, useHorsesList } from './useHorsesQuery';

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
import { QueryProvider, queryClient } from '../../context/QueryProvider';
import * as firestore from 'firebase/firestore';

// ── Types ──────────────────────────────────────────────────────────────────
interface Horse {
  id: string;
  name: string;
  breed: string;
  age?: number;
  status?: string;
}

// ── Test helpers ───────────────────────────────────────────────────────────

function renderWithProviders(ui: React.ReactElement) {
  return render(<QueryProvider>{ui}</QueryProvider>);
}

/**
 * Affiche le résultat de useHorsesQuery pour les tests.
 * - isPending → <div data-testid="loading">
 * - data présent → <div data-testid="horses-count">N</div> + <div>name</div> pour chaque cheval
 * - data vide → <div data-testid="empty">
 * - data null/undefined → <div data-testid="no-data">
 */
function HorsesConsumer() {
  const { data, isPending, error } = useHorsesQuery();

  if (isPending) return <div data-testid="loading">Chargement…</div>;
  if (error) return <div data-testid="error">{error.message}</div>;
  if (!data) return <div data-testid="no-data">Aucune donnée</div>;
  if (data.length === 0) return <div data-testid="empty">Aucun cheval</div>;

  return (
    <div data-testid="horses-list">
      <span data-testid="horses-count">{data.length}</span>
      {data.map((horse: Horse) => (
        <div key={horse.id} data-testid={`horse-${horse.id}`}>
          {horse.name} — {horse.breed}
        </div>
      ))}
    </div>
  );
}

/**
 * Utilise useHorsesList (le raccourci qui retourne Horse[] directement)
 * pour vérifier qu'il fonctionne correctement.
 */
function HorsesListConsumer() {
  const horses = useHorsesList();

  if (horses.length === 0) return <div data-testid="empty-list">Aucun cheval</div>;

  return (
    <div data-testid="horses-list">
      <span data-testid="horses-count">{horses.length}</span>
      {horses.map((horse: Horse) => (
        <div key={horse.id} data-testid={`horse-${horse.id}`}>
          {horse.name}
        </div>
      ))}
    </div>
  );
}

// ── Données de test ────────────────────────────────────────────────────────

const horsesMock: Horse[] = [
  { id: 'h1', name: 'Thunder', breed: 'Arabe', age: 8, status: 'active' },
  { id: 'h2', name: 'Storm', breed: 'Pur-sang', age: 5, status: 'active' },
  { id: 'h3', name: 'Shadow', breed: 'Frison', age: 12, status: 'retired' },
];

const horsesUpdatedMock: Horse[] = [
  { id: 'h1', name: 'Thunder', breed: 'Arabe', age: 8, status: 'active' },
  { id: 'h2', name: 'Storm', breed: 'Pur-sang', age: 5, status: 'injured' },  // statut changé
  { id: 'h3', name: 'Shadow', breed: 'Frison', age: 12, status: 'retired' },
  { id: 'h4', name: 'Lightning', breed: 'KWPN', age: 3, status: 'active' },   // nouveau cheval
];

// ── Tests ──────────────────────────────────────────────────────────────────

describe('useHorsesQuery — intégration avec QueryProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    queryClient.clear();
  });

  // ── Initial state ──────────────────────────────────────────────────────
  describe('État initial', () => {
    it('retourne [] sans appeler Firestore (enabled: false + initialData: [])', async () => {
      renderWithProviders(<HorsesConsumer />);

      // Le composant ne doit PAS être en chargement (initialData fournit les données)
      expect(screen.queryByTestId('loading')).toBeNull();

      // Les données initiales sont []
      expect(screen.getByTestId('empty')).toBeTruthy();
      expect(screen.getByText('Aucun cheval')).toBeTruthy();

      // Firestore ne doit PAS avoir été appelé
      expect(firestore.getDocs).not.toHaveBeenCalled();
      expect(firestore.getDoc).not.toHaveBeenCalled();
    });

    it("n'affiche pas l'état loading (isPending est false grâce à initialData)", () => {
      renderWithProviders(<HorsesConsumer />);

      // isPending est false car initialData: [] rend la requête immédiatement "success"
      expect(screen.queryByTestId('loading')).toBeNull();
      expect(screen.getByTestId('empty')).toBeTruthy();
    });
  });

  // ── Cache pré-rempli ───────────────────────────────────────────────────
  describe('Cache React Query pré-rempli', () => {
    it('affiche les chevaux pré-remplis dans le cache avant le rendu', () => {
      // Pré-remplir le cache AVANT de rendre le composant
      queryClient.setQueryData(['horses'], horsesMock);

      renderWithProviders(<HorsesConsumer />);

      // Les données doivent être visibles immédiatement
      expect(screen.getByTestId('horses-count').textContent).toBe('3');
      expect(screen.getByText('Thunder — Arabe')).toBeTruthy();
      expect(screen.getByText('Storm — Pur-sang')).toBeTruthy();
      expect(screen.getByText('Shadow — Frison')).toBeTruthy();

      // Firestore ne doit pas avoir été appelé
      expect(firestore.getDocs).not.toHaveBeenCalled();
    });

    it('met à jour le rendu quand le cache est modifié après le rendu initial', async () => {
      renderWithProviders(<HorsesConsumer />);

      // Vérifier l'état initial (cache vide → empty)
      expect(screen.getByTestId('empty')).toBeTruthy();

      // Simuler HorsesSyncProvider qui remplit le cache
      queryClient.setQueryData(['horses'], horsesMock);

      // Le composant doit se mettre à jour
      await waitFor(() => {
        expect(screen.getByTestId('horses-count').textContent).toBe('3');
      });

      expect(screen.getByText('Thunder — Arabe')).toBeTruthy();
      expect(firestore.getDocs).not.toHaveBeenCalled();
    });

    it("reflète les mises à jour du cache (ajout / modification d'un cheval)", async () => {
      queryClient.setQueryData(['horses'], horsesMock);

      renderWithProviders(<HorsesConsumer />);

      // Vérifier l'état initial
      await waitFor(() => {
        expect(screen.getByTestId('horses-count').textContent).toBe('3');
      });

      // Simuler une mise à jour du cache (comme ferait HorsesSyncProvider sur onSnapshot)
      queryClient.setQueryData(['horses'], horsesUpdatedMock);

      // Le composant doit refléter les changements
      await waitFor(() => {
        expect(screen.getByTestId('horses-count').textContent).toBe('4');
      });

      // Lightning (nouveau cheval) doit apparaître
      expect(screen.getByText('Lightning — KWPN')).toBeTruthy();

      // Storm est toujours là (statut changé)
      expect(screen.getByText('Storm — Pur-sang')).toBeTruthy();
    });
  });

  // ── useHorsesList ──────────────────────────────────────────────────────
  describe('useHorsesList (raccourci)', () => {
    it("retourne [] quand le cache est vide (data est undefined ou [])", () => {
      renderWithProviders(<HorsesListConsumer />);

      // useHorsesList fait data ?? [], donc avec cache vide → []
      expect(screen.getByTestId('empty-list')).toBeTruthy();
    });

    it('retourne les chevaux du cache quand il est pré-rempli', async () => {
      queryClient.setQueryData(['horses'], horsesMock);

      renderWithProviders(<HorsesListConsumer />);

      // Les chevaux doivent être visibles
      await waitFor(() => {
        expect(screen.getByTestId('horses-count').textContent).toBe('3');
      });

      expect(screen.getByText('Thunder')).toBeTruthy();
      expect(screen.getByText('Storm')).toBeTruthy();
      expect(screen.getByText('Shadow')).toBeTruthy();
    });
  });
});
