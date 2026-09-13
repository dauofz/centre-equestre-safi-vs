import { describe, it, expect, vi } from 'vitest';
import { getPaginatedData } from './dataService';
import * as firestore from 'firebase/firestore';

// Mock Firebase
vi.mock('firebase/firestore', () => ({
  collection: vi.fn(),
  query: vi.fn(),
  orderBy: vi.fn(),
  limit: vi.fn(),
  startAfter: vi.fn(),
  getDocs: vi.fn(),
  doc: vi.fn(),
  writeBatch: vi.fn(),
  serverTimestamp: vi.fn(),
  getFirestore: vi.fn(),
  enableIndexedDbPersistence: vi.fn(() => Promise.resolve()),
  getDocFromServer: vi.fn(),
  Timestamp: {
    fromDate: vi.fn()
  }
}));

vi.mock('firebase/app', () => ({
  initializeApp: vi.fn(() => ({})),
}));

vi.mock('firebase/auth', () => ({
  getAuth: vi.fn(() => ({
    onAuthStateChanged: vi.fn((cb) => {
      // simulate no user signed in initially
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

describe('dataService.ts', () => {
  describe('getPaginatedData', () => {
    it('should return items and hasMore true when snapshot length equals pageSize', async () => {
      const mockDocs = Array(10).fill({ id: '1', data: () => ({ name: 'Test' }) });
      vi.mocked(firestore.getDocs).mockResolvedValueOnce({
        docs: mockDocs
      } as any);

      const result = await getPaginatedData('test', 10);
      
      expect(result.items).toHaveLength(10);
      expect(result.hasMore).toBe(true);
      expect(result.lastDoc).not.toBeNull();
    });

    it('should return hasMore false when snapshot length is less than pageSize', async () => {
      const mockDocs = Array(5).fill({ id: '1', data: () => ({ name: 'Test' }) });
      vi.mocked(firestore.getDocs).mockResolvedValueOnce({
        docs: mockDocs
      } as any);

      const result = await getPaginatedData('test', 10);
      
      expect(result.items).toHaveLength(5);
      expect(result.hasMore).toBe(false);
    });
  });
});
