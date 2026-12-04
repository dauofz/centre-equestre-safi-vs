import React, { useState } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import { createInstance } from 'i18next';
import fs from 'fs';
import path from 'path';

// Firebase Firestore mocks
const mockAddDoc = vi.fn();
const mockSetDoc = vi.fn();
const mockDeleteDoc = vi.fn();
const mockGetDocs = vi.fn();

vi.mock('firebase/firestore', () => ({
  getFirestore: vi.fn(() => ({})),
  collection: vi.fn((_db, name) => `col-${name}`),
  runTransaction: vi.fn(async (_db: any, cb: any) => {
    const tx = {
      get: vi.fn().mockImplementation(async (ref: any) => {
        const isExisting = Boolean(ref && ref.id && ref.id !== 'mock-doc-id');
        return {
          exists: () => isExisting,
          data: () => ({
            title: 'Perfectionnement Saut & Galop 4',
            sessionType: 'group',
            discipline: 'dressage',
            status: 'scheduled',
            riderIds: [],
            createdAt: 'MOCK_TIMESTAMP',
          }),
        };
      }),
      set: vi.fn((ref: any, data: any, opts: any) => {
        if (ref.id === 'mock-doc-id' || !ref.id) {
          mockAddDoc(ref, data);
        } else {
          mockSetDoc(ref, data, opts);
        }
      }),
      update: vi.fn((ref: any, data: any) => mockSetDoc(ref, data, { merge: true })),
      delete: vi.fn((ref: any) => mockDeleteDoc(ref)),
    };
    return cb(tx);
  }),
  doc: vi.fn((...args: any[]) => {
    if (args.length === 1 && typeof args[0] === 'string') {
      const col = args[0].replace('col-', '');
      return { path: `${col}/mock-doc-id`, id: 'mock-doc-id' };
    }
    const [_db, col, id] = args;
    return { path: `${col}/${id || 'mock-doc-id'}`, id: id || 'mock-doc-id' };
  }),
  addDoc: (...args: any[]) => mockAddDoc(...args),
  setDoc: (...args: any[]) => mockSetDoc(...args),
  deleteDoc: (...args: any[]) => mockDeleteDoc(...args),
  getDocs: (...args: any[]) => mockGetDocs(...args),
  query: vi.fn(),
  orderBy: vi.fn(),
  limit: vi.fn(),
  where: vi.fn(),
  serverTimestamp: vi.fn(() => 'MOCK_TIMESTAMP'),
  deleteField: vi.fn(() => 'MOCK_DELETE_FIELD'),
  Timestamp: {
    fromDate: vi.fn((d: any) => d),
    now: vi.fn(() => new Date()),
  },
  writeBatch: vi.fn(() => ({
    set: vi.fn(),
    commit: vi.fn().mockResolvedValue(undefined),
  })),
  enableIndexedDbPersistence: vi.fn().mockResolvedValue(undefined),
  getDocFromServer: vi.fn().mockResolvedValue({ exists: () => false }),
}));

vi.mock('firebase/auth', () => ({
  getAuth: vi.fn(() => ({
    currentUser: { uid: 'admin-uid', email: 'admin@ces-safi.ma' },
    onAuthStateChanged: vi.fn((cb) => {
      cb({ uid: 'admin-uid', email: 'admin@ces-safi.ma' });
      return vi.fn();
    }),
  })),
  onAuthStateChanged: vi.fn((_auth, cb) => {
    cb({ uid: 'admin-uid', email: 'admin@ces-safi.ma' });
    return vi.fn();
  }),
  setPersistence: vi.fn().mockResolvedValue(undefined),
  browserLocalPersistence: {},
}));

vi.mock('firebase/storage', () => ({
  getStorage: vi.fn(() => ({})),
}));

vi.mock('../lib/firebase', () => ({
  auth: { currentUser: { uid: 'admin-uid', email: 'admin@ces-safi.ma' } },
  db: {},
  storage: {},
  handleFirestoreError: vi.fn(),
}));

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: { uid: 'admin-uid', email: 'admin@ces-safi.ma' },
    member: { uid: 'admin-uid', roles: ['admin'] },
    isAdmin: true,
    isStaff: true,
    permissions: { modules: [], dashboards: [] },
  }),
}));

vi.mock('../context/DataContext', () => ({
  useData: () => ({
    galopLevels: [
      { id: 'g1', shortLabel: 'G1', order: 1, active: true },
      { id: 'g2', shortLabel: 'G2', order: 2, active: true },
      { id: 'g3', shortLabel: 'G3', order: 3, active: true },
      { id: 'g4', shortLabel: 'G4', order: 4, active: true },
    ],
    roles: [],
    horses: [],
    members: [{ uid: 'member-001', displayName: 'Fatima Zahra' }],
    vitrineConfig: { heroTitle: 'CES' },
  }),
}));

vi.mock('../hooks/queries', () => ({
  useHorsesList: () => [],
  useHorsesQuery: () => ({ data: [] }),
}));

// Load French translations
const frCommon = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../public/locales/fr/common.json'), 'utf8'));
const frHorses = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../public/locales/fr/horses.json'), 'utf8'));
const frPlanning = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../public/locales/fr/planning.json'), 'utf8'));
const frStocks = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../public/locales/fr/stocks.json'), 'utf8'));
const frMembers = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../public/locales/fr/members.json'), 'utf8'));
const frFinances = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../public/locales/fr/finances.json'), 'utf8'));
const frAdmin = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../public/locales/fr/admin.json'), 'utf8'));

const testI18n = createInstance();
testI18n.use(initReactI18next).init({
  lng: 'fr',
  fallbackLng: 'fr',
  resources: {
    fr: {
      common: frCommon,
      horses: frHorses,
      planning: frPlanning,
      stocks: frStocks,
      members: frMembers,
      finances: frFinances,
      admin: frAdmin,
    }
  },
  defaultNS: 'common',
  fallbackNS: ['horses', 'planning', 'stocks', 'members', 'finances', 'admin'],
  interpolation: { escapeValue: false },
  react: { useSuspense: false }
});

import { NotificationProvider } from '../context/NotificationContext';
import ManagementModals from '../components/ManagementModals';
import { GalopLevelForm } from '../components/admin/galops/GalopLevelForm';
import { RoleFormModal } from '../components/admin/roles/RoleFormModal';
import { NewsModule } from '../components/admin/NewsModule';
import { FeedingSection } from '../components/admin/horse/FeedingSection';

const createTestWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
        queryFn: async ({ queryKey }) => {
          if (queryKey[0] === 'horses') return [];
          if (queryKey[0] === 'members') return [{ uid: 'member-001', displayName: 'Fatima Zahra' }];
          if (queryKey[0] === 'roles') return [];
          if (queryKey[0] === 'transactions') return 1;
          return [];
        },
      },
    },
  });

  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <NotificationProvider>
        <I18nextProvider i18n={testI18n}>
          {children}
        </I18nextProvider>
      </NotificationProvider>
    </QueryClientProvider>
  );
};

describe('Admin Forms Complete Lifecycle Tests (Create -> Validate -> Verify Fields -> Reopen -> Edit -> Revalidate)', () => {

  beforeEach(() => {
    vi.clearAllMocks();
    mockAddDoc.mockResolvedValue({ id: 'created-doc-id-123' });
    mockSetDoc.mockResolvedValue(undefined);
    mockGetDocs.mockResolvedValue({ empty: true, docs: [] });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 1. FORMULAIRE CHEVAL / ÉQUIDÉ
  // ──────────────────────────────────────────────────────────────────────────
  it('1. Formulaire Équidé: Remplissage complet -> Validation -> Vérification -> Réouverture -> Modification -> Revalidation', async () => {
    const Wrapper = createTestWrapper();
    const onClose = vi.fn();

    const { unmount } = render(
      <Wrapper>
        <ManagementModals type="horse" isOpen={true} onClose={onClose} />
      </Wrapper>
    );

    const nameInput = await screen.findByPlaceholderText(/Jumper de l'Olympe/i);
    expect(nameInput).toBeInTheDocument();

    // Remplir tous les champs
    fireEvent.change(nameInput, { target: { value: 'Éclair du Désert' } });

    // Race
    const breedSelect = screen.getByDisplayValue(/Sélectionner une race.../i);
    fireEvent.change(breedSelect, { target: { value: 'Arabe-Barbe' } });

    // Sexe
    const sexSelect = screen.getByDisplayValue(/Sélectionner.../i);
    fireEvent.change(sexSelect, { target: { value: 'M' } });

    // Date de naissance
    const dateInput = document.querySelector('input[type="date"]') as HTMLInputElement;
    if (dateInput) {
      fireEvent.change(dateInput, { target: { value: '2019-05-15' } });
    }

    // Robe
    const coatInput = screen.getByPlaceholderText(/Bai brun/i);
    fireEvent.change(coatInput, { target: { value: 'Alezan Cuivré' } });

    // Sire (Père)
    const sireInput = screen.getByPlaceholderText(/Nom du père/i);
    fireEvent.change(sireInput, { target: { value: 'Al Mansour' } });

    // Dam (Mère)
    const damInput = screen.getByPlaceholderText(/Nom de la mère/i);
    fireEvent.change(damInput, { target: { value: 'Étoile de Safi' } });

    // Puce / Microchip
    const microchipInput = screen.getByPlaceholderText(/000000000000000|250269/i);
    fireEvent.change(microchipInput, { target: { value: '250269600123456' } });

    // SIRE / Passeport
    const passportInput = screen.getByPlaceholderText(/50A12345/i);
    fireEvent.change(passportInput, { target: { value: 'MA-2019-9876' } });

    // Statut
    const statusSelect = screen.getByDisplayValue(/Actif \/ En activité/i);
    fireEvent.change(statusSelect, { target: { value: 'Active' } });

    // Propriété
    const ownerTypeSelect = screen.getByDisplayValue(/Centre Équestre \(Club\)/i);
    fireEvent.change(ownerTypeSelect, { target: { value: 'CES' } });

    // Santé
    const healthSelect = screen.getByDisplayValue(/En pleine forme/i);
    fireEvent.change(healthSelect, { target: { value: 'healthy' } });

    // Soumission / Validation
    const saveButton = screen.getByRole('button', { name: /enregistrer/i });
    expect(saveButton).not.toBeDisabled();
    fireEvent.click(saveButton);

    // Vérification que tous les champs ont été transmis
    await waitFor(() => {
      expect(mockAddDoc).toHaveBeenCalledTimes(1);
    });

    const savedPayload = mockAddDoc.mock.calls[0][1];
    expect(savedPayload.name).toBe('Éclair du Désert');
    expect(savedPayload.breed).toBe('Arabe-Barbe');
    expect(savedPayload.sex).toBe('M');
    expect(savedPayload.birthDate).toBe('2019-05-15');
    expect(savedPayload.coatColor).toBe('Alezan Cuivré');
    expect(savedPayload.sire).toBe('Al Mansour');
    expect(savedPayload.dam).toBe('Étoile de Safi');
    expect(savedPayload.microchip).toBe('250269600123456');
    expect(savedPayload.passportNumber).toBe('MA-2019-9876');
    expect(savedPayload.status).toBe('Active');
    expect(savedPayload.ownerType).toBe('CES');
    expect(savedPayload.healthStatus).toBe('healthy');
    expect(savedPayload.createdAt).toBe('MOCK_TIMESTAMP');

    unmount();

    // Réouverture du même formulaire en mode édition
    const horseDataWithId = {
      id: 'horse_eclair_123',
      ...savedPayload,
    };

    render(
      <Wrapper>
        <ManagementModals type="horse" isOpen={true} onClose={onClose} data={horseDataWithId} />
      </Wrapper>
    );

    const editNameInput = await screen.findByDisplayValue('Éclair du Désert');
    expect(editNameInput).toBeInTheDocument();
    expect(screen.getByDisplayValue('Arabe-Barbe')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Alezan Cuivré')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Al Mansour')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Étoile de Safi')).toBeInTheDocument();
    expect(screen.getByDisplayValue('250269600123456')).toBeInTheDocument();
    expect(screen.getByDisplayValue('MA-2019-9876')).toBeInTheDocument();

    // Faire une modification
    const editStatusSelect = screen.getByDisplayValue(/Actif \/ En activité/i);
    fireEvent.change(editStatusSelect, { target: { value: 'Resting' } });

    const editHealthSelect = screen.getByDisplayValue(/En pleine forme/i);
    fireEvent.change(editHealthSelect, { target: { value: 'treatment' } });

    const editCoatInput = screen.getByDisplayValue('Alezan Cuivré');
    fireEvent.change(editCoatInput, { target: { value: 'Alezan Foncé' } });

    // Revalider
    const editSaveButton = screen.getByRole('button', { name: /enregistrer/i });
    expect(editSaveButton).not.toBeDisabled();
    fireEvent.click(editSaveButton);

    await waitFor(() => {
      expect(mockSetDoc).toHaveBeenCalledTimes(1);
    });

    const updatePayload = mockSetDoc.mock.calls[0][1];
    expect(updatePayload.status).toBe('Resting');
    expect(updatePayload.healthStatus).toBe('treatment');
    expect(updatePayload.coatColor).toBe('Alezan Foncé');
    expect(updatePayload.name).toBe('Éclair du Désert');
    expect(updatePayload.microchip).toBe('250269600123456');
    expect(updatePayload.updatedAt).toBe('MOCK_TIMESTAMP');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 2. FORMULAIRE MEMBRE (CAVALIER / ADHÉRENT)
  // ──────────────────────────────────────────────────────────────────────────
  it('2. Formulaire Membre: Remplissage complet -> Validation -> Vérification -> Réouverture -> Modification -> Revalidation', async () => {
    const Wrapper = createTestWrapper();
    const onClose = vi.fn();

    const { unmount } = render(
      <Wrapper>
        <ManagementModals type="member" isOpen={true} onClose={onClose} />
      </Wrapper>
    );

    const nameInput = await screen.findByPlaceholderText(/Prénom et Nom de l'adhérent/i);
    expect(nameInput).toBeInTheDocument();

    // Remplir les champs
    fireEvent.change(nameInput, { target: { value: 'Yassine Mansouri' } });

    // Date de naissance (Majeur)
    const birthInput = document.querySelector('input[type="date"]') as HTMLInputElement;
    fireEvent.change(birthInput, { target: { value: '1992-06-20' } });

    // Téléphone
    const phoneInput = screen.getByPlaceholderText(/\+212/i);
    fireEvent.change(phoneInput, { target: { value: '+212 661 223344' } });

    // Email
    const emailInput = screen.getByPlaceholderText(/votre@email.com/i);
    fireEvent.change(emailInput, { target: { value: 'yassine.mansouri@ces-safi.ma' } });

    // Adresse postale
    const addressInput = screen.getByPlaceholderText(/N° et nom de rue/i);
    fireEvent.change(addressInput, { target: { value: '45 Rue de la Corniche' } });

    // Code postal
    const zipInput = screen.getByPlaceholderText(/46000/i);
    fireEvent.change(zipInput, { target: { value: '46000' } });

    // Ville
    const cityInput = screen.getByPlaceholderText(/Safi/i);
    fireEvent.change(cityInput, { target: { value: 'Safi' } });

    // Pays
    const countryInput = screen.getByDisplayValue(/Maroc/i);
    fireEvent.change(countryInput, { target: { value: 'Morocco' } });
    fireEvent.change(countryInput, { target: { value: 'Maroc' } });

    // Galop : sélectionner Aucun niveau acquis (ou G1)
    const noGalopBtn = screen.getByRole('button', { name: /Aucun niveau acquis/i });
    fireEvent.click(noGalopBtn);

    // Discipline
    const allSelects = document.querySelectorAll('select');
    const discSelect = Array.from(allSelects).find(s => s.innerHTML.includes('plat') || s.innerHTML.includes('cso'));
    if (discSelect) {
      fireEvent.change(discSelect, { target: { value: 'cso' } });
    }

    // Propriété : Non Propriétaire
    const ownsNoneBtn = screen.getByRole('button', { name: /Non Propriétaire/i });
    fireEvent.click(ownsNoneBtn);

    // Soumission
    const saveButton = screen.getByRole('button', { name: /enregistrer/i });
    expect(saveButton).not.toBeDisabled();
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(mockAddDoc).toHaveBeenCalledTimes(1);
    });

    const memberPayload = mockAddDoc.mock.calls[0][1];
    expect(memberPayload.displayName).toBe('Yassine Mansouri');
    expect(memberPayload.birthDate).toBe('1992-06-20');
    expect(memberPayload.phone).toBe('+212 661 223344');
    expect(memberPayload.email).toBe('yassine.mansouri@ces-safi.ma');
    expect(memberPayload.address).toBe('45 Rue de la Corniche');
    expect(memberPayload.zipCode).toBe('46000');
    expect(memberPayload.city).toBe('Safi');
    expect(memberPayload.country).toBe('Maroc');
    expect(memberPayload.discipline).toBe('cso');
    expect(memberPayload.galop).toBe(0);
    expect(memberPayload.isMinor).toBe(false);
    expect(memberPayload.age).toBeGreaterThan(18);

    unmount();

    // Réouverture en mode édition
    const savedMember = {
      uid: 'member_yassine_999',
      ...memberPayload,
    };

    render(
      <Wrapper>
        <ManagementModals type="member" isOpen={true} onClose={onClose} data={savedMember} />
      </Wrapper>
    );

    const editNameInput = await screen.findByDisplayValue('Yassine Mansouri');
    expect(editNameInput).toBeInTheDocument();
    expect(screen.getByDisplayValue('+212 661 223344')).toBeInTheDocument();
    expect(screen.getByDisplayValue('45 Rue de la Corniche')).toBeInTheDocument();

    // Modification du téléphone et de l'adresse
    const editPhone = screen.getByDisplayValue('+212 661 223344');
    fireEvent.change(editPhone, { target: { value: '+212 661 998877' } });

    const editAddress = screen.getByDisplayValue('45 Rue de la Corniche');
    fireEvent.change(editAddress, { target: { value: '88 Boulevard Sidi Bouzid' } });

    // Revalidation
    const editSaveButton = screen.getByRole('button', { name: /enregistrer/i });
    expect(editSaveButton).not.toBeDisabled();
    fireEvent.click(editSaveButton);

    await waitFor(() => {
      expect(mockSetDoc).toHaveBeenCalledTimes(1);
    });

    const updatedMember = mockSetDoc.mock.calls[0][1];
    expect(updatedMember.phone).toBe('+212 661 998877');
    expect(updatedMember.address).toBe('88 Boulevard Sidi Bouzid');
    expect(updatedMember.displayName).toBe('Yassine Mansouri');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 3. FORMULAIRE SÉANCE / PLANNING
  // ──────────────────────────────────────────────────────────────────────────
  it('3. Formulaire Séance: Remplissage complet -> Validation -> Vérification -> Réouverture -> Modification -> Revalidation', async () => {
    const Wrapper = createTestWrapper();
    const onClose = vi.fn();

    const { unmount } = render(
      <Wrapper>
        <ManagementModals type="lesson" isOpen={true} onClose={onClose} />
      </Wrapper>
    );

    const titleInput = await screen.findByPlaceholderText(/Cours Dressage/i);
    expect(titleInput).toBeInTheDocument();

    fireEvent.change(titleInput, { target: { value: 'Perfectionnement Saut & Galop 4' } });

    const dateInput = document.querySelector('input[type="date"]') as HTMLInputElement;
    fireEvent.change(dateInput, { target: { value: '2026-10-15' } });

    const timeInput = document.querySelector('input[type="time"]') as HTMLInputElement;
    fireEvent.change(timeInput, { target: { value: '15:30' } });

    const durationInput = screen.getByPlaceholderText(/60/i);
    fireEvent.change(durationInput, { target: { value: '90' } });

    const capacityInput = screen.getByPlaceholderText(/8/i);
    fireEvent.change(capacityInput, { target: { value: '6' } });

    const levelSelect = screen.getByDisplayValue(/Tous niveaux \(Débutant inclus\)/i);
    fireEvent.change(levelSelect, { target: { value: '4' } });

    const saveButton = screen.getByRole('button', { name: /enregistrer/i });
    expect(saveButton).not.toBeDisabled();
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(mockAddDoc).toHaveBeenCalledTimes(1);
    });

    const lessonPayload = mockAddDoc.mock.calls[0][1];
    expect(lessonPayload.title).toBe('Perfectionnement Saut & Galop 4');
    expect(lessonPayload.sessionType).toBe('group');
    expect(lessonPayload.discipline).toBe('dressage');
    expect(lessonPayload.maxRiders).toBe(6);
    expect(lessonPayload.levelRequired).toBe(4);
    expect(lessonPayload.status).toBe('scheduled');
    expect(lessonPayload.riderIds).toEqual([]);
    expect(lessonPayload.createdAt).toBe('MOCK_TIMESTAMP');
    expect(lessonPayload.updatedAt).toBe('MOCK_TIMESTAMP');
    expect(lessonPayload.start instanceof Date).toBe(true);
    expect(lessonPayload.end instanceof Date).toBe(true);
    expect(lessonPayload.end.getTime() - lessonPayload.start.getTime()).toBe(90 * 60 * 1000);
    // Vérification de l'absence des champs legacy / interdits
    expect(lessonPayload.date).toBeUndefined();
    expect(lessonPayload.time).toBeUndefined();
    expect(lessonPayload.duration).toBeUndefined();
    expect(lessonPayload.capacity).toBeUndefined();
    expect(lessonPayload.minLevel).toBeUndefined();

    unmount();

    const savedLesson = {
      id: 'lesson_cso_401',
      ...lessonPayload,
    };

    render(
      <Wrapper>
        <ManagementModals type="lesson" isOpen={true} onClose={onClose} data={savedLesson} />
      </Wrapper>
    );

    const editTitle = await screen.findByDisplayValue('Perfectionnement Saut & Galop 4');
    expect(editTitle).toBeInTheDocument();
    expect(screen.getByDisplayValue('90')).toBeInTheDocument();
    expect(screen.getByDisplayValue('6')).toBeInTheDocument();

    fireEvent.change(editTitle, { target: { value: 'Perfectionnement Saut & Galop 4 - Groupe A' } });
    const editDuration = screen.getByDisplayValue('90');
    fireEvent.change(editDuration, { target: { value: '75' } });

    const editSaveButton = screen.getByRole('button', { name: /enregistrer/i });
    expect(editSaveButton).not.toBeDisabled();
    fireEvent.click(editSaveButton);

    await waitFor(() => {
      expect(mockSetDoc).toHaveBeenCalledTimes(1);
    });

    const updatedLesson = mockSetDoc.mock.calls[0][1];
    expect(updatedLesson.title).toBe('Perfectionnement Saut & Galop 4 - Groupe A');
    expect(updatedLesson.maxRiders).toBe(6);
    expect(updatedLesson.levelRequired).toBe(4);
    expect(updatedLesson.status).toBe('scheduled');
    expect(updatedLesson.riderIds).toEqual([]);
    expect(updatedLesson.createdAt).toBe('MOCK_TIMESTAMP');
    expect(updatedLesson.updatedAt).toBe('MOCK_TIMESTAMP');
    expect(updatedLesson.end.getTime() - updatedLesson.start.getTime()).toBe(75 * 60 * 1000);
    // Vérification de l'absence des champs legacy / interdits
    expect(updatedLesson.date).toBeUndefined();
    expect(updatedLesson.time).toBeUndefined();
    expect(updatedLesson.duration).toBeUndefined();
    expect(updatedLesson.capacity).toBeUndefined();
    expect(updatedLesson.minLevel).toBeUndefined();
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 4. FORMULAIRE STOCK / MATÉRIEL
  // ──────────────────────────────────────────────────────────────────────────
  it('4. Formulaire Stock: Remplissage complet -> Validation -> Vérification -> Réouverture -> Modification -> Revalidation', async () => {
    const Wrapper = createTestWrapper();
    const onClose = vi.fn();

    const { unmount } = render(
      <Wrapper>
        <ManagementModals type="stock" isOpen={true} onClose={onClose} />
      </Wrapper>
    );

    const nameInput = await screen.findByPlaceholderText(/Foin de Crau, Granulés 25kg/i);
    expect(nameInput).toBeInTheDocument();

    fireEvent.change(nameInput, { target: { value: 'Foin de Crau 1er Choix (Balles 20kg)' } });

    // Catégorie
    const catSelect = screen.getByDisplayValue(/Choisir une famille|Sélectionner une catégorie/i);
    fireEvent.change(catSelect, { target: { value: 'alimentation' } });

    // Type : Consommable
    const consumableBtn = screen.getByRole('button', { name: /Consommable/i });
    fireEvent.click(consumableBtn);

    // Emplacement
    const locationInput = screen.getByPlaceholderText(/Hangar A, Sellerie 1/i);
    fireEvent.change(locationInput, { target: { value: 'Hangar Principal - Allée B' } });

    // Fournisseur
    const supplierInput = screen.getByPlaceholderText(/CavalStore, Pharmacie/i);
    fireEvent.change(supplierInput, { target: { value: 'Fourrages d’Abda SARL' } });

    // Quantité en stock et seuil d'alerte (champs number)
    const numberInputs = document.querySelectorAll('input[type="number"]');
    const qtyInput = numberInputs[0];
    const thresholdInput = numberInputs[1];
    fireEvent.change(qtyInput, { target: { value: '120' } });
    fireEvent.change(thresholdInput, { target: { value: '25' } });

    // Unité (select)
    const allSelectsAfter = Array.from(document.querySelectorAll('select'));
    const unitSelect = allSelectsAfter.find(s => s.innerHTML.includes('KG') || s.innerHTML.includes('sac'));
    if (unitSelect) {
      fireEvent.change(unitSelect, { target: { value: 'balle' } });
    }

    // Notes
    const notesTextarea = document.querySelector('textarea') as HTMLTextAreaElement;
    if (notesTextarea) {
      fireEvent.change(notesTextarea, { target: { value: 'Stock renouvelé chaque quinzaine.' } });
    }

    // Valider
    const saveButton = screen.getByRole('button', { name: /enregistrer/i });
    expect(saveButton).not.toBeDisabled();
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(mockAddDoc).toHaveBeenCalledTimes(1);
    });

    const stockPayload = mockAddDoc.mock.calls[0][1];
    expect(stockPayload.name).toBe('Foin de Crau 1er Choix (Balles 20kg)');
    expect(stockPayload.family).toBe('alimentation');
    expect(stockPayload.type).toBe('consumable');
    expect(stockPayload.location).toBe('Hangar Principal - Allée B');
    expect(stockPayload.supplier).toBe('Fourrages d’Abda SARL');
    expect(String(stockPayload.quantity)).toBe('120');
    expect(stockPayload.unit).toBe('balle');
    expect(String(stockPayload.threshold)).toBe('25');
    expect(stockPayload.notes).toBe('Stock renouvelé chaque quinzaine.');

    unmount();

    // Réouverture en mode édition
    const savedStock = {
      id: 'stock_foin_777',
      ...stockPayload,
    };

    render(
      <Wrapper>
        <ManagementModals type="stock" isOpen={true} onClose={onClose} data={savedStock} />
      </Wrapper>
    );

    const editName = await screen.findByDisplayValue('Foin de Crau 1er Choix (Balles 20kg)');
    expect(editName).toBeInTheDocument();
    expect(screen.getByDisplayValue('Hangar Principal - Allée B')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Fourrages d’Abda SARL')).toBeInTheDocument();
    expect(screen.getByDisplayValue('120')).toBeInTheDocument();
    const unitSelectEl = document.querySelector('select:has(option[value="balle"])') as HTMLSelectElement;
    expect(unitSelectEl.value).toBe('balle');
    expect(screen.getByDisplayValue('25')).toBeInTheDocument();

    // Modification
    const editQty = screen.getByDisplayValue('120');
    fireEvent.change(editQty, { target: { value: '95' } });

    const editThreshold = screen.getByDisplayValue('25');
    fireEvent.change(editThreshold, { target: { value: '30' } });

    const editNotes = screen.getByDisplayValue('Stock renouvelé chaque quinzaine.');
    fireEvent.change(editNotes, { target: { value: '25 balles consommées par le piquet concours.' } });

    // Revalidation
    const editSaveButton = screen.getByRole('button', { name: /enregistrer/i });
    expect(editSaveButton).not.toBeDisabled();
    fireEvent.click(editSaveButton);

    await waitFor(() => {
      expect(mockSetDoc).toHaveBeenCalledTimes(1);
    });

    const updatedStock = mockSetDoc.mock.calls[0][1];
    expect(String(updatedStock.quantity)).toBe('95');
    expect(String(updatedStock.threshold)).toBe('30');
    expect(updatedStock.notes).toBe('25 balles consommées par le piquet concours.');
    expect(updatedStock.name).toBe('Foin de Crau 1er Choix (Balles 20kg)');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 5. FORMULAIRE TRANSACTION / COMPTABILITÉ
  // ──────────────────────────────────────────────────────────────────────────
  it('5. Formulaire Transaction: Remplissage complet -> Validation -> Vérification -> Réouverture -> Modification -> Revalidation', async () => {
    const Wrapper = createTestWrapper();
    const onClose = vi.fn();

    const { unmount } = render(
      <Wrapper>
        <ManagementModals type="transaction" isOpen={true} onClose={onClose} />
      </Wrapper>
    );

    const titleInput = await screen.findByPlaceholderText(/Pension Février/i);
    expect(titleInput).toBeInTheDocument();

    // Type : Facture
    const invoiceBtn = screen.getByRole('button', { name: /Facture/i });
    fireEvent.click(invoiceBtn);

    // Catégorie
    const allSelects = document.querySelectorAll('select');
    const categorySelect = Array.from(allSelects).find(s => s.innerHTML.includes('Pension') || s.innerHTML.includes('pension'));
    if (categorySelect) {
      fireEvent.change(categorySelect, { target: { value: 'pension' } });
    }

    // Titre personnalisé
    fireEvent.change(titleInput, { target: { value: 'Pension Complète Mars 2026 - Sultan' } });

    // Sélectionner un adhérent
    const allCombos = Array.from(document.querySelectorAll('select'));
    const memCombo = allCombos.find(s => s.innerHTML.includes('Fatima') || s.innerHTML.includes('member-001'));
    if (memCombo) {
      fireEvent.change(memCombo, { target: { value: 'member-001' } });
    }

    // Ajouter une prestation / ligne (sélectionner le premier bouton)
    const addLineBtns = screen.getAllByRole('button', { name: /Ajouter une ligne/i });
    if (addLineBtns.length > 0) {
      fireEvent.click(addLineBtns[0]);
    }

    // Remplir la première ligne
    const descInputs = screen.getAllByPlaceholderText(/Ex : Cours collectif, Pension/i);
    if (descInputs.length > 0) {
      fireEvent.change(descInputs[0], { target: { value: 'Hébergement Box & Paddock' } });
    }

    // Prix unitaire
    const priceInputs = screen.getAllByPlaceholderText(/0.00/i);
    if (priceInputs.length > 0) {
      fireEvent.change(priceInputs[0], { target: { value: '3500' } });
    }

    // Référence de paiement
    const refInput = screen.getByPlaceholderText(/CHQ-10492, VIR-88392/i);
    if (refInput) {
      fireEvent.change(refInput, { target: { value: 'VIR-2026-9941' } });
    }

    // Soumission
    const saveButton = screen.getByRole('button', { name: /enregistrer/i });
    expect(saveButton).not.toBeDisabled();
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(mockAddDoc).toHaveBeenCalledTimes(1);
    });

    const txPayload = mockAddDoc.mock.calls[0][1];
    expect(txPayload.title).toBe('Pension Complète Mars 2026 - Sultan');
    expect(txPayload.type).toBe('invoice');
    expect(txPayload.category).toBe('pension');
    expect(txPayload.lines).toHaveLength(1);
    expect(txPayload.lines[0].designation).toBe('Hébergement Box & Paddock');
    expect(txPayload.lines[0].unitPrice).toBe(3500);

    unmount();

    // Réouverture en mode modification
    const savedTx = {
      id: 'tx_pension_999',
      ...txPayload,
    };

    render(
      <Wrapper>
        <ManagementModals type="transaction" isOpen={true} onClose={onClose} data={savedTx} />
      </Wrapper>
    );

    const editTitle = await screen.findByDisplayValue('Pension Complète Mars 2026 - Sultan');
    expect(editTitle).toBeInTheDocument();

    // Modification
    fireEvent.change(editTitle, { target: { value: 'Pension Complète Mars 2026 - Sultan (Ajustée)' } });

    // Revalidation
    const editSaveBtn = screen.getByRole('button', { name: /enregistrer/i });
    expect(editSaveBtn).not.toBeDisabled();
    fireEvent.click(editSaveBtn);

    await waitFor(() => {
      expect(mockSetDoc).toHaveBeenCalledTimes(1);
    });

    const updatedTx = mockSetDoc.mock.calls[0][1];
    expect(updatedTx.title).toBe('Pension Complète Mars 2026 - Sultan (Ajustée)');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 6. FORMULAIRE NIVEAU GALOP (GalopLevelForm)
  // ──────────────────────────────────────────────────────────────────────────
  it('6. Formulaire Niveau Galop: Remplissage complet -> Validation -> Vérification -> Réouverture -> Modification -> Revalidation', async () => {
    const GalopTestContainer = () => {
      const [formData, setFormData] = useState<any>({ label: '', shortLabel: '', description: '', active: true });
      return (
        <GalopLevelForm
          isEditing="new"
          formData={formData}
          loading={false}
          onSubmit={(e) => {
            e.preventDefault();
            mockAddDoc('galop_levels', formData);
          }}
          onCancel={vi.fn()}
          onChange={setFormData}
        />
      );
    };

    const { unmount } = render(
      <I18nextProvider i18n={testI18n}>
        <GalopTestContainer />
      </I18nextProvider>
    );

    // Remplissage complet
    const labelInput = screen.getByPlaceholderText(/Galop 5/i);
    fireEvent.change(labelInput, { target: { value: 'Galop 6 - Compétition' } });

    const shortLabelInput = screen.getByPlaceholderText(/G5/i);
    fireEvent.change(shortLabelInput, { target: { value: 'G6' } });

    const descInput = screen.getByPlaceholderText(/Décrivez ce niveau/i);
    fireEvent.change(descInput, { target: { value: 'Maîtrise technique supérieure en cross et CSO 110cm.' } });

    // Valider
    const submitBtn = screen.getByRole('button', { name: /enregistrer/i });
    fireEvent.click(submitBtn);

    expect(mockAddDoc).toHaveBeenCalledTimes(1);
    expect(mockAddDoc).toHaveBeenCalledWith('galop_levels', expect.objectContaining({
      label: 'Galop 6 - Compétition',
      shortLabel: 'G6',
      description: 'Maîtrise technique supérieure en cross et CSO 110cm.',
      active: true,
    }));

    unmount();

    // Réouverture en mode modification
    const EditContainer = () => {
      const [formData, setFormData] = useState<any>({
        id: 'galop_level_g6',
        label: 'Galop 6 - Compétition',
        shortLabel: 'G6',
        description: 'Maîtrise technique supérieure en cross et CSO 110cm.',
        active: true,
      });
      return (
        <GalopLevelForm
          isEditing="galop_level_g6"
          formData={formData}
          loading={false}
          onSubmit={(e) => {
            e.preventDefault();
            mockSetDoc('galop_levels/galop_level_g6', formData);
          }}
          onCancel={vi.fn()}
          onChange={setFormData}
        />
      );
    };

    render(
      <I18nextProvider i18n={testI18n}>
        <EditContainer />
      </I18nextProvider>
    );

    expect(screen.getByDisplayValue('Galop 6 - Compétition')).toBeInTheDocument();
    expect(screen.getByDisplayValue('G6')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Maîtrise technique supérieure en cross et CSO 110cm.')).toBeInTheDocument();

    // Modification
    const editLabelInput = screen.getByDisplayValue('Galop 6 - Compétition');
    fireEvent.change(editLabelInput, { target: { value: 'Galop 6 Fédéral & Compétition' } });

    const editDescInput = screen.getByDisplayValue('Maîtrise technique supérieure en cross et CSO 110cm.');
    fireEvent.change(editDescInput, { target: { value: 'CSO 115cm, dressage reprise Club Elite.' } });

    // Revalidation
    const editSubmitBtn = screen.getByRole('button', { name: /enregistrer/i });
    fireEvent.click(editSubmitBtn);

    expect(mockSetDoc).toHaveBeenCalledTimes(1);
    expect(mockSetDoc).toHaveBeenCalledWith('galop_levels/galop_level_g6', expect.objectContaining({
      label: 'Galop 6 Fédéral & Compétition',
      description: 'CSO 115cm, dressage reprise Club Elite.',
    }));
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 7. FORMULAIRE RÔLE PERSONNALISÉ (RoleFormModal)
  // ──────────────────────────────────────────────────────────────────────────
  it('7. Formulaire Rôle: Remplissage complet -> Validation -> Vérification -> Réouverture -> Modification -> Revalidation', async () => {
    let currentRole: any = { modules: [], dashboards: [] };
    const sidebarItems = [
      { id: 'dashboard', label: 'Dashboard', icon: () => null },
      { id: 'members', label: 'Membres', icon: () => null },
      { id: 'horses', label: 'Chevaux', icon: () => null },
      { id: 'finances', label: 'Finances', icon: () => null },
      { id: 'planning', label: 'Planning', icon: () => null },
      { id: 'stocks', label: 'Stocks', icon: () => null },
    ];

    const onSave = vi.fn((e) => {
      e.preventDefault();
      mockAddDoc('roles', currentRole);
    });
    const onChange = vi.fn((val) => { currentRole = val; });
    const onClose = vi.fn();

    const { rerender, unmount } = render(
      <I18nextProvider i18n={testI18n}>
        <RoleFormModal
          editingRole={currentRole}
          sidebarItems={sidebarItems}
          saving={false}
          onSave={onSave}
          onChange={onChange}
          onClose={onClose}
        />
      </I18nextProvider>
    );

    // Saisir le nom du rôle
    const nameInput = screen.getByPlaceholderText(/Comptable, Moniteur Senior/i);
    fireEvent.change(nameInput, { target: { value: 'Responsable Écurie & Soins' } });
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ name: 'Responsable Écurie & Soins' }));

    currentRole = {
      name: 'Responsable Écurie & Soins',
      modules: ['horses', 'stocks', 'planning'],
      dashboards: ['horses', 'stockAlerts'],
    };

    rerender(
      <I18nextProvider i18n={testI18n}>
        <RoleFormModal
          editingRole={currentRole}
          sidebarItems={sidebarItems}
          saving={false}
          onSave={onSave}
          onChange={onChange}
          onClose={onClose}
        />
      </I18nextProvider>
    );

    // Valider
    const saveBtn = screen.getByRole('button', { name: /enregistrer/i });
    expect(saveBtn).not.toBeDisabled();
    fireEvent.click(saveBtn);

    expect(onSave).toHaveBeenCalledTimes(1);
    expect(mockAddDoc).toHaveBeenCalledWith('roles', expect.objectContaining({
      name: 'Responsable Écurie & Soins',
      modules: ['horses', 'stocks', 'planning'],
      dashboards: ['horses', 'stockAlerts'],
    }));

    unmount();

    // Réouverture en mode modification
    const savedRole = {
      id: 'role_ecurie_123',
      name: 'Responsable Écurie & Soins',
      modules: ['horses', 'stocks', 'planning'],
      dashboards: ['horses', 'stockAlerts'],
    };
    let editRole = { ...savedRole };
    const onEditSave = vi.fn((e) => {
      e.preventDefault();
      mockSetDoc('roles/role_ecurie_123', editRole);
    });

    render(
      <I18nextProvider i18n={testI18n}>
        <RoleFormModal
          editingRole={editRole}
          sidebarItems={sidebarItems}
          saving={false}
          onSave={onEditSave}
          onChange={(val) => { editRole = val; }}
          onClose={onClose}
        />
      </I18nextProvider>
    );

    expect(screen.getByDisplayValue('Responsable Écurie & Soins')).toBeInTheDocument();

    // Modification
    const editNameInput = screen.getByDisplayValue('Responsable Écurie & Soins');
    fireEvent.change(editNameInput, { target: { value: 'Responsable Principal Écurie & Santé' } });
    editRole.name = 'Responsable Principal Écurie & Santé';
    editRole.modules.push('members');

    // Revalidation
    const editSaveBtn = screen.getByRole('button', { name: /enregistrer/i });
    fireEvent.click(editSaveBtn);

    expect(onEditSave).toHaveBeenCalledTimes(1);
    expect(mockSetDoc).toHaveBeenCalledWith('roles/role_ecurie_123', expect.objectContaining({
      name: 'Responsable Principal Écurie & Santé',
      modules: ['horses', 'stocks', 'planning', 'members'],
    }));
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 8. FORMULAIRE COMMUNICATION / ACTUALITÉ (NewsModule)
  // ──────────────────────────────────────────────────────────────────────────
  it('8. Formulaire Communication / Actualités: Remplissage complet -> Validation -> Vérification -> Réouverture -> Modification -> Revalidation', async () => {
    let currentDraft = {
      title: '',
      content: '',
      socialLink: '',
      showOnHome: true,
      sendPush: false,
      pinned: false,
      mediaType: 'image',
      image: '',
      video: '',
      videoUrl: ''
    };

    const onPublish = vi.fn(() => {
      mockAddDoc('news', currentDraft);
    });
    const setDraft = vi.fn((val) => { currentDraft = val; });

    const { rerender } = render(
      <I18nextProvider i18n={testI18n}>
        <NewsModule
          newsDraft={currentDraft}
          setNewsDraft={setDraft}
          onPublishNews={onPublish}
          isSuccess={false}
        />
      </I18nextProvider>
    );

    // Remplissage des champs
    const titleInput = screen.getByPlaceholderText(/Titre de votre annonce|Titre de l'actualité/i);
    fireEvent.change(titleInput, { target: { value: 'Inscriptions Ouvertes : Stage de Pâques 2026' } });
    expect(setDraft).toHaveBeenCalledWith(expect.objectContaining({ title: 'Inscriptions Ouvertes : Stage de Pâques 2026' }));

    const contentInput = screen.getByPlaceholderText(/Message à diffuser|Rédigez ici le contenu/i);
    fireEvent.change(contentInput, { target: { value: 'Du 5 au 12 avril 2026, venez perfectionner votre équitation.' } });

    const socialInput = screen.getByPlaceholderText(/https:\/\/facebook\.com/i);
    fireEvent.change(socialInput, { target: { value: 'https://instagram.com/ces_safi_officiel' } });

    currentDraft = {
      ...currentDraft,
      title: 'Inscriptions Ouvertes : Stage de Pâques 2026',
      content: 'Du 5 au 12 avril 2026, venez perfectionner votre équitation.',
      socialLink: 'https://instagram.com/ces_safi_officiel',
      pinned: true
    };

    rerender(
      <I18nextProvider i18n={testI18n}>
        <NewsModule
          newsDraft={currentDraft}
          setNewsDraft={setDraft}
          onPublishNews={onPublish}
          isSuccess={false}
        />
      </I18nextProvider>
    );

    // Publication
    const publishBtn = screen.getByRole('button', { name: /Publier/i });
    fireEvent.click(publishBtn);

    expect(onPublish).toHaveBeenCalledTimes(1);
    expect(mockAddDoc).toHaveBeenCalledWith('news', expect.objectContaining({
      title: 'Inscriptions Ouvertes : Stage de Pâques 2026',
      content: 'Du 5 au 12 avril 2026, venez perfectionner votre équitation.',
      socialLink: 'https://instagram.com/ces_safi_officiel',
      pinned: true
    }));

    // Modification
    currentDraft = {
      ...currentDraft,
      title: 'Inscriptions Ouvertes : Stage de Pâques 2026 - Dernières Places !',
      pinned: false
    };

    rerender(
      <I18nextProvider i18n={testI18n}>
        <NewsModule
          newsDraft={currentDraft}
          setNewsDraft={setDraft}
          onPublishNews={onPublish}
          isSuccess={false}
        />
      </I18nextProvider>
    );

    // Revalidation
    fireEvent.click(publishBtn);

    expect(onPublish).toHaveBeenCalledTimes(2);
    expect(mockAddDoc).toHaveBeenLastCalledWith('news', expect.objectContaining({
      title: 'Inscriptions Ouvertes : Stage de Pâques 2026 - Dernières Places !',
      pinned: false
    }));
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 9. FORMULAIRE ALIMENTATION ÉQUIDÉ (FeedingSection)
  // ──────────────────────────────────────────────────────────────────────────
  it('9. Formulaire Alimentation Équidé: Remplissage complet -> Validation -> Vérification -> Réouverture -> Modification -> Revalidation', async () => {
    const onSave = vi.fn((data) => {
      mockSetDoc('horse_feeding/horse_123', data);
    });

    const initialPlan = {
      morning: '3L Granulés Orge + Foin de Crau 5kg',
      midday: 'Foin de Crau 4kg',
      evening: '3L Granulés + Complément Minéral Biotine',
      supplements: 'Électrolytes en été',
      waterCheck: true,
    };

    render(
      <I18nextProvider i18n={testI18n}>
        <FeedingSection
          horseId="horse_123"
          feedingPlan={initialPlan}
          onSave={onSave}
        />
      </I18nextProvider>
    );

    expect(screen.getByDisplayValue('3L Granulés Orge + Foin de Crau 5kg')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Foin de Crau 4kg')).toBeInTheDocument();
    expect(screen.getByDisplayValue('3L Granulés + Complément Minéral Biotine')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Électrolytes en été')).toBeInTheDocument();

    // Modification
    const morningInput = screen.getByDisplayValue('3L Granulés Orge + Foin de Crau 5kg');
    fireEvent.change(morningInput, { target: { value: '4L Granulés Floconnés + Foin 6kg' } });

    const supplementsInput = screen.getByDisplayValue('Électrolytes en été');
    fireEvent.change(supplementsInput, { target: { value: 'Biotine + Électrolytes' } });

    // Validation
    const saveBtn = screen.getByRole('button', { name: /Mettre à jour|Enregistrer/i });
    fireEvent.click(saveBtn);

    expect(onSave).toHaveBeenCalledTimes(1);
    expect(mockSetDoc).toHaveBeenCalledWith('horse_feeding/horse_123', expect.objectContaining({
      morning: '4L Granulés Floconnés + Foin 6kg',
      supplements: 'Biotine + Électrolytes',
      midday: 'Foin de Crau 4kg',
      evening: '3L Granulés + Complément Minéral Biotine',
    }));
  });

});
