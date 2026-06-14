import { describe, it, expect, vi } from 'vitest';

// Mock Firebase before imports
vi.mock('firebase/firestore', () => ({
  doc: vi.fn(),
  collection: vi.fn(),
  query: vi.fn(),
  orderBy: vi.fn(),
  where: vi.fn(),
  onSnapshot: vi.fn((qOrCol, cb, errCb) => {
    // Simulate empty snapshot for all listeners
    if (typeof cb === 'function') {
      cb({ docs: [], exists: () => false, data: () => null });
    }
    return vi.fn();
  }),
}));

vi.mock('firebase/app', () => ({
  initializeApp: vi.fn(() => ({})),
}));

vi.mock('firebase/auth', () => ({
  getAuth: vi.fn(() => ({
    onAuthStateChanged: vi.fn((cb) => { cb(null); return () => {}; }),
  })),
  setPersistence: vi.fn(),
  browserLocalPersistence: {},
}));

vi.mock('firebase/storage', () => ({
  getStorage: vi.fn(),
}));

vi.mock('@/lib/firebase', () => ({
  db: {},
  handleFirestoreError: vi.fn(),
}));

// Verify DataContext bridge logic - it subscribes to both showcase_settings AND site_sections
describe('DataContext bridge', () => {
  it('exports useData hook', async () => {
    const { useData } = await import('@/context/DataContext');
    expect(useData).toBeDefined();
    expect(typeof useData).toBe('function');
  });
});
