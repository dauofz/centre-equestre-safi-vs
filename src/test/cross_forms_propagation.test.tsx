import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import { createInstance } from 'i18next';
import fs from 'fs';
import path from 'path';

// Mocks Firestore
const mockAddDoc = vi.fn();
const mockSetDoc = vi.fn();
const mockGetDoc = vi.fn();
const mockGetDocs = vi.fn();
const mockDeleteDoc = vi.fn();

vi.mock('firebase/firestore', async () => {
  const actual = await vi.importActual('firebase/firestore');
  return {
    ...actual,
    addDoc: (...args: any[]) => mockAddDoc(...args),
    setDoc: (...args: any[]) => mockSetDoc(...args),
    getDoc: (...args: any[]) => mockGetDoc(...args),
    getDocs: (...args: any[]) => mockGetDocs(...args),
    deleteDoc: (...args: any[]) => mockDeleteDoc(...args),
    serverTimestamp: () => ({ _methodName: 'serverTimestamp' }),
    runTransaction: vi.fn(async (_db: any, cb: any) => {
      const tx = {
        get: (...args: any[]) => mockGetDoc(...args),
        set: (ref: any, data: any, opts: any) => {
          if (data.createdAt) {
            mockAddDoc(ref, data);
          } else {
            mockSetDoc(ref, data, opts);
          }
        },
        update: (...args: any[]) => mockSetDoc(...args),
        delete: (...args: any[]) => mockDeleteDoc(...args),
      };
      return cb(tx);
    }),
    doc: (...args: any[]) => {
      if (args.length === 1 && args[0]?.name) {
        return { db: args[0].db, coll: args[0].name, id: 'new_doc_123', path: `${args[0].name}/new_doc_123` };
      }
      const [db, coll, id] = args;
      return { db, coll, id: id || 'new_doc_123', path: `${coll}/${id || 'new_doc_123'}` };
    },
    collection: (db: any, name: string) => ({ db, name }),
    query: (...args: any[]) => args,
    where: vi.fn(),
    orderBy: vi.fn(),
    limit: vi.fn(),
  };
});

vi.mock('../lib/firebase', () => ({
  db: { _type: 'firestore_mock' },
  handleFirestoreError: vi.fn(),
}));

// Mock useHorsesList
const sampleHorses = [
  { id: 'horse-001', name: 'Sultan de Safi', breed: 'Barbe-Arabe', ownerType: 'CES', status: 'Active' },
  { id: 'horse-002', name: 'Éclair Royal', breed: 'Pur Sang', ownerType: 'Private', ownerId: 'member-001', owner: 'Fatima Zahra', status: 'Active' },
  { id: 'horse-003', name: 'Gazelle du Rif', breed: 'Arabe', ownerType: 'Private', ownerId: 'member-002', owner: 'Yassine Mansouri', status: 'Active' },
];

vi.mock('../hooks/queries', () => ({
  useHorsesList: () => sampleHorses,
  useHorsesQuery: () => ({ data: sampleHorses, isLoading: false }),
}));

// Mock Notifications & Auth
vi.mock('../context/NotificationContext', () => ({
  useNotifications: () => ({
    showNotification: vi.fn(),
    showConfirm: vi.fn(),
  }),
  NotificationProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: { uid: 'member-001', email: 'fatima@ces-safi.ma' },
    member: { uid: 'member-001', displayName: 'Fatima Zahra', ownedHorses: ['horse-002'] },
    claims: { role: 'admin' },
  }),
}));

vi.mock('../context/DataContext', () => ({
  useData: () => ({
    galopLevels: [
      { id: 'g1', order: 1, label: 'Galop 1', shortLabel: 'G1', active: true },
      { id: 'g2', order: 2, label: 'Galop 2', shortLabel: 'G2', active: true },
    ],
    roles: [],
    transactions: [],
  }),
}));

// Chargement des locales
const frCommon = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../public/locales/fr/common.json'), 'utf8'));
const frHorses = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../public/locales/fr/horses.json'), 'utf8'));
const frMembers = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../public/locales/fr/members.json'), 'utf8'));
const frFinances = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../public/locales/fr/finances.json'), 'utf8'));

const testI18n = createInstance();
testI18n.use(initReactI18next).init({
  lng: 'fr',
  fallbackLng: 'fr',
  resources: {
    fr: {
      common: frCommon,
      horses: frHorses,
      members: frMembers,
      finances: frFinances,
    }
  },
  defaultNS: 'common',
  fallbackNS: ['horses', 'members', 'finances'],
  interpolation: { escapeValue: false },
  react: { useSuspense: false }
});

import ManagementModals from '../components/ManagementModals';
import { MemberHorses } from '../components/member/MemberHorses';

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
        queryFn: async ({ queryKey }) => {
          if (queryKey[0] === 'horses') return sampleHorses;
          if (queryKey[0] === 'members') return [
            { uid: 'member-001', displayName: 'Fatima Zahra', ownedHorses: ['horse-002'] },
            { uid: 'member-002', displayName: 'Yassine Mansouri', ownedHorses: ['horse-003'] },
          ];
          return [];
        },
      },
    },
  });

  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={testI18n}>
        {children}
      </I18nextProvider>
    </QueryClientProvider>
  );
};

describe('Cross-Forms Data Propagation Tests (Cheval <-> Client <-> Transactions)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAddDoc.mockResolvedValue({ id: 'new_doc_123' });
    mockSetDoc.mockResolvedValue(undefined);
    mockGetDoc.mockResolvedValue({
      exists: () => true,
      data: () => ({ ownedHorses: [] }),
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TEST 1 : Création d'un cheval privé avec attribution propriétaire -> Synchronisation
  // ──────────────────────────────────────────────────────────────────────────
  it('1. Création d’un cheval privé avec propriétaire sélectionné: propage ownerId et synchronise le membre', async () => {
    const Wrapper = createWrapper();
    const onClose = vi.fn();

    render(
      <Wrapper>
        <ManagementModals type="horse" isOpen={true} onClose={onClose} />
      </Wrapper>
    );

    // Remplir le nom et la race
    const nameInput = await screen.findByPlaceholderText(/Jumper de l'Olympe/i);
    fireEvent.change(nameInput, { target: { value: 'Prince des Dunes' } });

    const breedSelect = screen.getByDisplayValue(/Sélectionner une race/i);
    fireEvent.change(breedSelect, { target: { value: 'Arabe-Barbe' } });

    // Passer le type de propriété à "Propriétaire Privé"
    const ownerTypeSelect = screen.getByDisplayValue(/Centre Équestre \(Club\)/i);
    fireEvent.change(ownerTypeSelect, { target: { value: 'Private' } });

    // Le champ de sélection d'adhérent propriétaire doit s'afficher !
    const ownerSelect = await screen.findByDisplayValue(/Sélectionner un propriétaire/i);
    expect(ownerSelect).toBeInTheDocument();

    // Sélectionner Fatima Zahra (member-001)
    fireEvent.change(ownerSelect, { target: { value: 'member-001' } });

    // Valider
    const saveButton = screen.getByRole('button', { name: /enregistrer/i });
    expect(saveButton).not.toBeDisabled();
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(mockAddDoc).toHaveBeenCalledTimes(1);
    });

    // 1) Vérifier les données enregistrées sur le cheval
    const horsePayload = mockAddDoc.mock.calls[0][1];
    expect(horsePayload.name).toBe('Prince des Dunes');
    expect(horsePayload.ownerType).toBe('Private');
    expect(horsePayload.ownerId).toBe('member-001');
    expect(horsePayload.owner).toBe('Fatima Zahra');

    // 2) Vérifier la propagation automatique sur le document du membre dans Firestore
    await waitFor(() => {
      expect(mockSetDoc).toHaveBeenCalled();
    });

    const memberUpdateCall = mockSetDoc.mock.calls.find(c => c[0].path === 'members/member-001');
    expect(memberUpdateCall).toBeDefined();
    expect(memberUpdateCall![1].ownedHorses).toContain('new_doc_123');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TEST 2 : Le compte client (MemberHorses) affiche immédiatement les chevaux possédés
  // ──────────────────────────────────────────────────────────────────────────
  it('2. Compte client: la vue des chevaux du client affiche les chevaux dont ownerId === member.uid ou présents dans ownedHorses', async () => {
    const Wrapper = createWrapper();

    render(
      <Wrapper>
        <MemberHorses />
      </Wrapper>
    );

    // Fatima Zahra (member-001) possède horse-002 ('Éclair Royal')
    const horseTitle = await screen.findByText('Éclair Royal');
    expect(horseTitle).toBeInTheDocument();

    // Les chevaux du club ou d'autres membres ne sont pas dans sa cavalerie personnelle
    expect(screen.queryByText('Sultan de Safi')).not.toBeInTheDocument();
    expect(screen.queryByText('Gazelle du Rif')).not.toBeInTheDocument();
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TEST 3 : Fiche client avec chevaux existants: affichage des badges et retrait dynamique
  // ──────────────────────────────────────────────────────────────────────────
  it('3. Formulaire Membre: affiche les badges des chevaux possédés avec bouton de retrait', async () => {
    const Wrapper = createWrapper();
    const onClose = vi.fn();

    const memberData = {
      uid: 'member-001',
      displayName: 'Fatima Zahra',
      birthDate: '1995-03-12',
      phone: '+212 661 112233',
      address: '10 Bd Al Massira',
      zipCode: '46000',
      city: 'Safi',
      country: 'Maroc',
      discipline: 'cso',
      galop: 2,
      ownershipStatus: 'one',
      ownedHorses: ['horse-002'],
    };

    render(
      <Wrapper>
        <ManagementModals type="member" isOpen={true} onClose={onClose} data={memberData} />
      </Wrapper>
    );

    // Le badge du cheval possédé doit s'afficher distinctement
    const horseBadge = await screen.findByText('Éclair Royal');
    expect(horseBadge).toBeInTheDocument();

    // Le bouton de création et rattachement d'un nouvel équidé est accessible
    const addHorseBtn = screen.getByRole('button', { name: /Ajouter un Cheval|Créer et rattacher/i });
    expect(addHorseBtn).toBeInTheDocument();

    // Retrait du cheval via le bouton X
    const removeBtn = screen.getByTitle('Retirer ce cheval');
    fireEvent.click(removeBtn);

    // Le cheval est retiré de la liste
    expect(screen.queryByText('Éclair Royal')).not.toBeInTheDocument();
  });

  // ──────────────────────────────────────────────────────────────────────────
  // TEST 4 : Transaction / Facturation: Les chevaux du client sélectionné sont mis en valeur
  // ──────────────────────────────────────────────────────────────────────────
  it('4. Formulaire Transaction: Sélectionner un adhérent met en avant ses chevaux en tête de liste pour une pension', async () => {
    const Wrapper = createWrapper();
    const onClose = vi.fn();

    render(
      <Wrapper>
        <ManagementModals type="transaction" isOpen={true} onClose={onClose} />
      </Wrapper>
    );

    // Attendre le chargement asynchrone du formulaire
    const titleInput = await screen.findByPlaceholderText(/Pension Février/i);
    expect(titleInput).toBeInTheDocument();

    // Type Facture
    const invoiceBtn = screen.getByRole('button', { name: /Facture/i });
    fireEvent.click(invoiceBtn);

    // Sélectionner la catégorie Pension
    const allSelects = document.querySelectorAll('select');
    const catSelect = Array.from(allSelects).find(s => s.innerHTML.includes('pension'));
    if (catSelect) {
      fireEvent.change(catSelect, { target: { value: 'pension' } });
    }

    // Sélectionner Fatima Zahra (member-001)
    const memSelect = Array.from(document.querySelectorAll('select')).find(s => s.innerHTML.includes('member-001'));
    if (memSelect) {
      fireEvent.change(memSelect, { target: { value: 'member-001' } });
    }

    // Le sélecteur de cheval doit maintenant comporter l'optgroup des chevaux de l'adhérent
    await waitFor(() => {
      const optGroup = document.querySelector('optgroup[label*="adhérent"]');
      expect(optGroup).toBeInTheDocument();
    });

    expect(screen.getByText(/★ Éclair Royal/i)).toBeInTheDocument();
  });
});
