import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, act } from '@testing-library/react';

// Mocks Firestore
const mockCollection = vi.fn((_db, name) => ({ type: 'collection', name }));
const mockQuery = vi.fn((...args) => ({ type: 'query', args }));
const mockWhere = vi.fn((field, op, val) => ({ type: 'where', field, op, val }));
const mockOrderBy = vi.fn((field, dir) => ({ type: 'orderBy', field, dir }));
const mockDoc = vi.fn((_db, col, id) => ({ type: 'doc', col, id }));

type SnapshotCallback = (snapshot: any) => void;
const snapshotListeners = new Map<string, SnapshotCallback>();

const mockOnSnapshot = vi.fn((target: any, onNext: SnapshotCallback) => {
  const key = target?.name || target?.type || 'unknown';
  snapshotListeners.set(key, onNext);
  return vi.fn(); // unsubscribe
});

vi.mock('firebase/firestore', () => ({
  collection: (...args: any[]) => mockCollection(args[0], args[1]),
  query: (...args: any[]) => mockQuery(...args),
  where: (...args: any[]) => mockWhere(args[0], args[1], args[2]),
  orderBy: (...args: any[]) => mockOrderBy(args[0], args[1]),
  doc: (...args: any[]) => mockDoc(args[0], args[1], args[2]),
  onSnapshot: (target: any, cb: any, errCb: any) => mockOnSnapshot(target, cb, errCb),
}));

vi.mock('../../lib/firebase', () => ({
  db: {},
  handleFirestoreError: vi.fn(),
}));

vi.mock('../lib/firebase', () => ({
  db: {},
  handleFirestoreError: vi.fn(),
}));

// Mock AuthContext
const mockAuthUser = { current: null as any };
const mockIsStaff = { current: false };

vi.mock('./AuthContext', () => ({
  useAuth: () => ({
    user: mockAuthUser.current,
    isStaff: mockIsStaff.current,
    isAdmin: false,
    member: null,
  }),
}));

vi.mock('../AuthContext', () => ({
  useAuth: () => ({
    user: mockAuthUser.current,
    isStaff: mockIsStaff.current,
    isAdmin: false,
    member: null,
  }),
}));

vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({
    user: mockAuthUser.current,
    isStaff: mockIsStaff.current,
    isAdmin: false,
    member: null,
  }),
}));

// Mock LoadingProvider
vi.mock('./data/LoadingProvider', () => ({
  useLoading: () => ({
    markLoaded: vi.fn(),
    reset: vi.fn(),
  }),
}));

vi.mock('./LoadingProvider', () => ({
  useLoading: () => ({
    markLoaded: vi.fn(),
    reset: vi.fn(),
  }),
}));

vi.mock('../data/LoadingProvider', () => ({
  useLoading: () => ({
    markLoaded: vi.fn(),
    reset: vi.fn(),
  }),
}));

import { PlanningProvider, usePlanningData } from './data/PlanningProvider';
import { DataProvider, useData } from './DataContext';

describe('PlanningProvider & DataContext Integration (P1A)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    snapshotListeners.clear();
    mockAuthUser.current = { uid: 'user_member_123', email: 'member@test.com' };
    mockIsStaff.current = false;
  });

  describe('1. PlanningProvider Integration Test', () => {
    it('écoute collection(lessons) sans orderBy("start"), normalise les données legacy et ordonne chronologiquement', async () => {
      let capturedLessons: any[] = [];

      const Consumer = () => {
        const { lessons } = usePlanningData();
        capturedLessons = lessons;
        return (
          <div>
            <div data-testid="count">{lessons.length}</div>
            {lessons.map(l => (
              <div key={l.id} data-testid={`lesson-${l.id}`}>
                {l.title} - {l.start.toISOString()}
              </div>
            ))}
          </div>
        );
      };

      render(
        <PlanningProvider>
          <Consumer />
        </PlanningProvider>
      );

      // Vérification 1 : Aucun appel à orderBy('start') pour la collection 'lessons'
      const orderByStartCalls = mockOrderBy.mock.calls.filter(call => call[0] === 'start');
      expect(orderByStartCalls).toHaveLength(0);

      // Vérification 2 : Écoute directe de la collection 'lessons'
      expect(mockCollection).toHaveBeenCalledWith(expect.anything(), 'lessons');

      // Trouver le listener onSnapshot enregistré pour 'lessons'
      const lessonListener = mockOnSnapshot.mock.calls.find(call => {
        const target = call[0];
        return target?.name === 'lessons' || (target?.args && target?.args[0]?.name === 'lessons');
      })?.[1];

      expect(lessonListener).toBeDefined();

      // Simuler l'arrivée d'une séance canonique de l'après-midi (15:00 UTC)
      // et d'une séance LEGACY du matin SANS champ 'start' (09:00 civil Casablanca = 08:00 UTC)
      const mockSnapshot = {
        docs: [
          {
            id: 'lesson_canonical_pm',
            data: () => ({
              title: 'Séance Après-Midi (Canonique)',
              start: new Date('2026-10-20T15:00:00.000Z'),
              end: new Date('2026-10-20T16:00:00.000Z'),
              sessionType: 'group',
              discipline: 'dressage',
              riderIds: []
            })
          },
          {
            id: 'lesson_legacy_am_no_start',
            data: () => ({
              // AUCUN CHAMP START ! Uniquement le format legacy date/time/duration
              title: 'Séance Matin (Legacy sans start)',
              date: '2026-10-20',
              time: '09:00',
              duration: 60,
              capacity: 6,
              minLevel: 2
            })
          }
        ]
      };

      // Déclencher le callback Firestore
      act(() => {
        lessonListener(mockSnapshot);
      });

      await waitFor(() => {
        expect(screen.getByTestId('count').textContent).toBe('2');
      });

      // Vérification 3 : Le provider expose la séance legacy avec un objet Date valide
      const legacyLesson = capturedLessons.find(l => l.id === 'lesson_legacy_am_no_start');
      expect(legacyLesson).toBeDefined();
      expect(legacyLesson?.title).toBe('Séance Matin (Legacy sans start)');
      expect(legacyLesson?.start).toBeInstanceOf(Date);
      expect(legacyLesson?.discipline).toBe('dressage');
      expect(legacyLesson?.maxRiders).toBe(6);

      // Vérification 4 : Ordre chronologique en mémoire garanti (séance du matin 08:00 UTC AVANT 15:00 UTC)
      expect(capturedLessons[0].id).toBe('lesson_legacy_am_no_start');
      expect(capturedLessons[1].id).toBe('lesson_canonical_pm');
      expect(capturedLessons[0].start.getTime()).toBeLessThan(capturedLessons[1].start.getTime());
    });
  });

  describe('2. DataContext bookingsQuery Integration Test', () => {
    it('vérifie l\'appel réel where("riderIds", "array-contains", user.uid) et expose fidèlement les séances réservées', async () => {
      const currentMemberUid = 'user_member_123';
      mockAuthUser.current = { uid: currentMemberUid };
      mockIsStaff.current = false;

      let capturedBookings: any[] = [];

      const BookingsConsumer = () => {
        const { bookings } = useData();
        capturedBookings = bookings;
        return <div data-testid="bookings-count">{bookings.length}</div>;
      };

      render(
        <DataProvider>
          <BookingsConsumer />
        </DataProvider>
      );

      // Vérification 1 : Appel réel à where('riderIds', 'array-contains', user.uid)
      const arrayContainsCall = mockWhere.mock.calls.find(
        call => call[0] === 'riderIds' && call[1] === 'array-contains' && call[2] === currentMemberUid
      );
      expect(arrayContainsCall).toBeDefined();
      expect(arrayContainsCall).toEqual(['riderIds', 'array-contains', currentMemberUid]);

      // Trouver le listener onSnapshot enregistré pour la requête bookings
      // (qui wrappe la requête query avec where('riderIds', 'array-contains', ...))
      const bookingsOnSnapshotCall = mockOnSnapshot.mock.calls.find(call => {
        const target = call[0];
        if (target?.type === 'query' && Array.isArray(target?.args)) {
          return target.args.some((arg: any) => arg?.field === 'riderIds' && arg?.op === 'array-contains');
        }
        return false;
      });

      expect(bookingsOnSnapshotCall).toBeDefined();
      const bookingsCallback = bookingsOnSnapshotCall![1];

      // Simuler le résultat renvoyé par Firestore pour cette requête :
      // 1 séance réservée par ce membre ('user_member_123')
      // et vérification qu'une séance d'un autre membre ('user_other_999') ne figure pas dans le snapshot renvoyé
      const snapshotFilteredByFirestore = {
        docs: [
          {
            id: 'lesson_booked_for_me',
            data: () => ({
              title: 'Séance CSO Adhérent',
              date: '2026-10-22',
              time: '14:00',
              duration: 60,
              riderIds: [currentMemberUid, 'another_rider_789'],
              sessionType: 'group',
              discipline: 'cso'
            })
          }
        ]
      };

      // Déclencher le callback Firestore
      act(() => {
        bookingsCallback(snapshotFilteredByFirestore);
      });

      await waitFor(() => {
        expect(screen.getByTestId('bookings-count').textContent).toBe('1');
      });

      // Vérification 2 : La séance où riderIds contient le membre est bien exposée
      expect(capturedBookings).toHaveLength(1);
      expect(capturedBookings[0].id).toBe('lesson_booked_for_me');
      expect(capturedBookings[0].riderIds).toContain(currentMemberUid);
      expect(capturedBookings[0].discipline).toBe('cso');

      // Vérification 3 : Une séance d'un autre membre sans currentMemberUid n'est pas exposée
      const hasOtherLesson = capturedBookings.some(b => !b.riderIds.includes(currentMemberUid));
      expect(hasOtherLesson).toBe(false);
    });
  });
});
