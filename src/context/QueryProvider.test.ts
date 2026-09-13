import { describe, it, expect, vi, beforeEach } from 'vitest';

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
import { defaultQueryFn } from './QueryProvider';
import * as firestore from 'firebase/firestore';

describe('defaultQueryFn (QueryProvider)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── Collection query ──────────────────────────────────────────────────────
  describe("['collectionName'] — collection query", () => {
    it('should fetch all documents from a collection and attach IDs', async () => {
      const fakeDocs = [
        { id: 'horse1', data: () => ({ name: 'Thunder', breed: 'Arabe' }) },
        { id: 'horse2', data: () => ({ name: 'Storm', breed: 'Pur-sang' }) },
      ];

      vi.mocked(firestore.getDocs).mockResolvedValueOnce({
        docs: fakeDocs,
      } as any);

      const result = await defaultQueryFn({ queryKey: ['horses'] } as any);

      expect(firestore.collection).toHaveBeenCalledWith(expect.anything(), 'horses');
      expect(firestore.getDocs).toHaveBeenCalledTimes(1);
      expect(result).toEqual([
        { id: 'horse1', name: 'Thunder', breed: 'Arabe' },
        { id: 'horse2', name: 'Storm', breed: 'Pur-sang' },
      ]);
    });

    it('should return an empty array for an empty collection', async () => {
      vi.mocked(firestore.getDocs).mockResolvedValueOnce({ docs: [] } as any);

      const result = await defaultQueryFn({ queryKey: ['members'] } as any);

      expect(result).toEqual([]);
    });
  });

  // ── Document query ────────────────────────────────────────────────────────
  describe("['collectionName', 'docId'] — document query", () => {
    it('should fetch a single document by ID', async () => {
      vi.mocked(firestore.getDoc).mockResolvedValueOnce({
        exists: () => true,
        id: 'lang123',
        data: () => ({ fr: { panel: true }, en: { panel: false } }),
      } as any);

      const result = await defaultQueryFn({ queryKey: ['settings', 'languages'] } as any);

      expect(firestore.doc).toHaveBeenCalledWith(expect.anything(), 'settings', 'languages');
      expect(firestore.getDoc).toHaveBeenCalledTimes(1);
      expect(result).toEqual({
        id: 'lang123',
        fr: { panel: true },
        en: { panel: false },
      });
    });

    it('should return null when the document does not exist', async () => {
      vi.mocked(firestore.getDoc).mockResolvedValueOnce({
        exists: () => false,
      } as any);

      const result = await defaultQueryFn({ queryKey: ['settings', 'languages'] } as any);

      expect(result).toBeNull();
    });
  });

  // ── Invalid formats ───────────────────────────────────────────────────────
  describe('invalid queryKey formats', () => {
    it('should throw for 3+ segment keys', async () => {
      await expect(
        defaultQueryFn({ queryKey: ['horses', 'sub', 'detail'] } as any)
      ).rejects.toThrow(/Impossible de générer un queryFn/);
    });

    it('should throw for non-string first segment', async () => {
      await expect(
        defaultQueryFn({ queryKey: [123] } as any)
      ).rejects.toThrow(/Impossible de générer un queryFn/);
    });

    it('should throw for empty queryKey', async () => {
      await expect(
        defaultQueryFn({ queryKey: [] } as any)
      ).rejects.toThrow(/Impossible de générer un queryFn/);
    });

    it('should throw when second segment is not a string', async () => {
      await expect(
        defaultQueryFn({ queryKey: ['horses', 123] } as any)
      ).rejects.toThrow(/Impossible de générer un queryFn/);
    });
  });
});
