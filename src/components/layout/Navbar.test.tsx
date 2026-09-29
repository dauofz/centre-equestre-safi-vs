import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Navbar } from './Navbar';

// Mock dependencies
const mockUser = { current: null as any };
const mockMember = { current: null as any };
const mockIsAdmin = { current: false };
const mockIsStaff = { current: false };

vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({
    user: mockUser.current,
    member: mockMember.current,
    isAdmin: mockIsAdmin.current,
    isStaff: mockIsStaff.current,
    logout: vi.fn(),
  }),
}));

vi.mock('../../context/DataContext', () => ({
  useData: () => ({
    vitrineConfig: { acronym: 'CES', heroTitle: 'Centre Équestre de Safi' },
    horses: [],
    riders: [],
    lessons: [],
  }),
}));

vi.mock('../../hooks/useAvailableLanguages', () => ({
  useAvailableLanguages: () => ({
    panelLangs: [{ code: 'fr', label: 'FR' }],
    vitrineLangs: [{ code: 'fr', label: 'FR' }],
  }),
}));

vi.mock('firebase/firestore', () => ({
  collection: vi.fn(),
  query: vi.fn(),
  limit: vi.fn(),
  onSnapshot: vi.fn(() => () => {}),
  getFirestore: vi.fn(),
  enableIndexedDbPersistence: vi.fn(() => Promise.resolve()),
  doc: vi.fn(),
  getDocFromServer: vi.fn(() => Promise.resolve({ exists: () => true })),
}));

vi.mock('../../firebase', () => ({
  db: {},
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        home: "L'EXPÉRIENCE",
        'horses.title': 'CHEVAUX',
        planningModule: 'PLANNING & SÉANCES',
        management: 'GESTION',
        'dashboard.title': 'TABLEAU DE BORD',
        login: "S'IDENTIFIER",
        logout: 'DÉCONNEXION',
        appName: 'Centre Équestre de Safi',
      };
      return translations[key] || key;
    },
    i18n: {
      language: 'fr',
      changeLanguage: vi.fn(),
    },
  }),
}));

describe('Navbar Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUser.current = null;
    mockMember.current = null;
    mockIsAdmin.current = false;
    mockIsStaff.current = false;
  });

  it('renders correctly when disconnected without reference errors', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Navbar onLoginClick={vi.fn()} />
      </MemoryRouter>
    );

    // L'EXPÉRIENCE is visible
    expect(screen.getAllByText("L'EXPÉRIENCE").length).toBeGreaterThan(0);
    // Login button is visible
    expect(screen.getByText("S'IDENTIFIER")).toBeInTheDocument();
    // No Admin button
    expect(screen.queryByText('ADMIN')).not.toBeInTheDocument();
  });

  it('renders correctly when connected as admin without reference errors', () => {
    mockUser.current = { email: 'dauofz@gmail.com', uid: 'admin-123' };
    mockIsAdmin.current = true;

    render(
      <MemoryRouter initialEntries={['/']}>
        <Navbar onLoginClick={vi.fn()} />
      </MemoryRouter>
    );

    // L'EXPÉRIENCE is present even when connected!
    expect(screen.getAllByText("L'EXPÉRIENCE").length).toBeGreaterThan(0);
    // GESTION is present for admin
    expect(screen.getAllByText("GESTION").length).toBeGreaterThan(0);
    // GESTION is placed to the right of PLANNING & SÉANCES
    const planningIndex = screen.getAllByRole('link').findIndex(link => link.textContent?.includes('PLANNING & SÉANCES'));
    const gestionIndex = screen.getAllByRole('link').findIndex(link => link.textContent?.includes('GESTION'));
    expect(gestionIndex).toBeGreaterThan(planningIndex);
    // No duplicate standalone "ADMIN" text button
    expect(screen.queryByText('ADMIN')).not.toBeInTheDocument();
  });

  it('renders correctly when connected as regular member', () => {
    mockUser.current = { email: 'client@example.com', uid: 'user-123' };
    mockMember.current = { roles: ['rider'] };

    render(
      <MemoryRouter initialEntries={['/']}>
        <Navbar onLoginClick={vi.fn()} />
      </MemoryRouter>
    );

    // L'EXPÉRIENCE is present
    expect(screen.getAllByText("L'EXPÉRIENCE").length).toBeGreaterThan(0);
    // Member sees TABLEAU DE BORD
    expect(screen.getAllByText("TABLEAU DE BORD").length).toBeGreaterThan(0);
    // Member does not see GESTION or ADMIN
    expect(screen.queryByText('GESTION')).not.toBeInTheDocument();
    expect(screen.queryByText('ADMIN')).not.toBeInTheDocument();
  });
});
