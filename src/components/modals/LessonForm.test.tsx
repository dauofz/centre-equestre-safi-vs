import React, { useState } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import { createInstance } from 'i18next';
import { LessonForm } from './LessonForm';
import { LessonModal } from './LessonModal';
import ManagementModals from '../ManagementModals';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NotificationProvider } from '../../context/NotificationContext';
import { PlanningService } from '../../services/planning/planningService';
import { casablancaCivilToUTC } from '../../services/planning/timezone';

const mockDeleteDoc = vi.fn();

vi.mock('firebase/firestore', () => ({
  doc: vi.fn((_db, coll, id) => ({ path: `${coll}/${id}`, id })),
  collection: vi.fn((_db, name) => `col-${name}`),
  setDoc: vi.fn(),
  addDoc: vi.fn(),
  deleteDoc: (...args: any[]) => mockDeleteDoc(...args),
  serverTimestamp: vi.fn(() => 'MOCK_TIMESTAMP'),
  getDocs: vi.fn().mockResolvedValue({ empty: true, docs: [] }),
  query: vi.fn(),
  orderBy: vi.fn(),
  limit: vi.fn(),
}));

vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({
    user: { uid: 'admin_1', email: 'admin@ces-safi.ma' },
    member: { uid: 'admin_1', roles: ['admin'] },
  }),
}));

vi.mock('../../services/planning/planningService', () => ({
  PlanningService: {
    saveLesson: vi.fn(),
    cancelLesson: vi.fn(),
  },
}));

vi.mock('../../lib/firebase', () => ({
  db: {},
  handleFirestoreError: vi.fn(),
}));

vi.mock('../../context/DataContext', () => ({
  useData: () => ({
    roles: [],
    membersList: [
      { uid: 'inst_youssef', displayName: 'Youssef El Amrani', roles: ['instructor'] },
      { uid: 'inst_karim', displayName: 'Karim Bennani', roles: ['instructor'] },
    ],
  }),
}));

const testI18n = createInstance();
testI18n.use(initReactI18next).init({
  lng: 'fr',
  fallbackLng: 'fr',
  resources: {
    fr: {
      planning: {
        'modals.title': 'Intitulé de la séance',
        'modals.lessonTitlePlaceholder': 'Ex : Cours Dressage - Débutant',
        'modals.lessonType': 'Type de séance',
        'modals.lessonTypeClub': 'Séance Club / Collective',
        'modals.lessonTypePrivate': 'Cours Particulier',
        'modals.lessonTypeEvent': 'Événement / Compétition',
        'modals.lessonTypeStage': 'Stage',
        'modals.discipline': 'Discipline équestre',
        'disciplines.dressage': 'Dressage',
        'disciplines.cso': "Saut d'obstacles (CSO)",
        'disciplines.cross': 'Cross-country',
        'disciplines.voltige': 'Voltige',
        'disciplines.baby_poney': 'Baby Poney',
        'disciplines.promenade': 'Balade / Promenade',
        'disciplines.theory': 'Théorie / Hippologie',
        'modals.date': 'Date prévue',
        'modals.startTime': 'Heure de début',
        'modals.duration': 'Durée (minutes)',
        'modals.instructor': 'Moniteur en charge',
        'modals.selectInstructor': 'Choisir un moniteur...',
        'modals.maxRiders': 'Capacité maximale',
        'modals.levelRequired': 'Niveau requis (Galop)',
        'modals.allLevels': 'Tous niveaux (Débutant inclus)',
        'modals.cancelLessonBtn': 'Annuler la séance',
        'modals.confirmCancelAction': "Confirmer l'annulation",
        'modals.cancelSuccess': 'Séance annulée avec succès.',
      },
      common: {
        save: 'Enregistrer',
        cancel: 'Abandonner',
        loading: 'Chargement...',
        modals: {
          save: 'Enregistrer',
          saving: 'Enregistrement...',
          success: 'Succès',
          addLesson: 'Nouvelle Séance',
          editLesson: 'Modifier la Séance',
          delete: 'Supprimer',
          cancel: 'Annuler',
        },
      },
    },
  },
  defaultNS: 'common',
  fallbackNS: ['planning', 'common'],
  interpolation: { escapeValue: false },
});

const mockInstructors = [
  { uid: 'inst_youssef', displayName: 'Youssef El Amrani', roles: ['instructor'] },
  { uid: 'inst_karim', displayName: 'Karim Bennani', roles: ['instructor'] },
];

describe('LessonForm et LessonModal - Tests unitaires UI & lifecycle P1C', () => {

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('1. Rendu initial et modification des champs dans LessonForm', () => {
    const TestComponent = () => {
      const [formData, setFormData] = useState<any>({
        title: '',
        type: 'group',
        discipline: 'dressage',
        date: '',
        time: '',
        duration: 60,
        capacity: 8,
        minLevel: 0,
      });

      return (
        <I18nextProvider i18n={testI18n}>
          <LessonForm formData={formData} setFormData={setFormData} instructors={mockInstructors} />
        </I18nextProvider>
      );
    };

    render(<TestComponent />);

    const titleInput = screen.getByPlaceholderText(/Cours Dressage/i);
    expect(titleInput).toBeInTheDocument();
    fireEvent.change(titleInput, { target: { value: 'Cours Initiation Saut' } });
    expect(titleInput).toHaveValue('Cours Initiation Saut');

    const durationInput = screen.getByPlaceholderText('60');
    fireEvent.change(durationInput, { target: { value: '90' } });
    expect(durationInput).toHaveValue(90);

    const capacityInput = screen.getByPlaceholderText('8');
    fireEvent.change(capacityInput, { target: { value: '6' } });
    expect(capacityInput).toHaveValue(6);
  });

  it('2. Réhydratation correcte d’une séance existante en heure civile Casablanca', () => {
    const startUtc = casablancaCivilToUTC('2026-10-20', '16:00');
    const endUtc = new Date(startUtc.getTime() + 75 * 60 * 1000);

    const existingLesson = {
      id: 'lesson_cso_55',
      title: 'Perfectionnement CSO',
      sessionType: 'group',
      discipline: 'cso',
      start: startUtc,
      end: endUtc,
      maxRiders: 5,
      levelRequired: 3,
      instructorId: 'inst_youssef',
    };

    render(
      <I18nextProvider i18n={testI18n}>
        <NotificationProvider>
          <LessonModal isOpen={true} onClose={vi.fn()} data={existingLesson} />
        </NotificationProvider>
      </I18nextProvider>
    );

    expect(screen.getByDisplayValue('Perfectionnement CSO')).toBeInTheDocument();
    expect(screen.getByDisplayValue('2026-10-20')).toBeInTheDocument();
    expect(screen.getByDisplayValue('16:00')).toBeInTheDocument();
    expect(screen.getByDisplayValue('75')).toBeInTheDocument();
    expect(screen.getByDisplayValue('5')).toBeInTheDocument();
  });

  it('3. Soumission de création appelle PlanningService.saveLesson avec payload canonique', async () => {
    (PlanningService.saveLesson as any).mockResolvedValue('lesson_created_123');

    const onClose = vi.fn();
    render(
      <I18nextProvider i18n={testI18n}>
        <NotificationProvider>
          <LessonModal isOpen={true} onClose={onClose} />
        </NotificationProvider>
      </I18nextProvider>
    );

    const titleInput = screen.getByPlaceholderText(/Cours Dressage/i);
    fireEvent.change(titleInput, { target: { value: 'Stage Vacances Toussaint' } });

    const dateInput = document.querySelector('input[type="date"]') as HTMLInputElement;
    fireEvent.change(dateInput, { target: { value: '2026-10-25' } });

    const timeInput = document.querySelector('input[type="time"]') as HTMLInputElement;
    fireEvent.change(timeInput, { target: { value: '10:00' } });

    const durationInput = screen.getByPlaceholderText('60');
    fireEvent.change(durationInput, { target: { value: '120' } });

    const saveBtn = screen.getByRole('button', { name: /enregistrer/i });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(PlanningService.saveLesson).toHaveBeenCalledTimes(1);
    });

    const [calledDb, calledId, calledInput] = (PlanningService.saveLesson as any).mock.calls[0];
    expect(calledId).toBeUndefined();
    expect(calledInput.title).toBe('Stage Vacances Toussaint');
    expect(calledInput.sessionType).toBe('group');
    expect(calledInput.discipline).toBe('dressage');
    expect(calledInput.start instanceof Date).toBe(true);
    expect(calledInput.end instanceof Date).toBe(true);
    expect(calledInput.end.getTime() - calledInput.start.getTime()).toBe(120 * 60 * 1000);
    expect(calledInput.status).toBeUndefined();
    expect(calledInput.riderIds).toBeUndefined();
  });

  it('4. Annulation d’une séance : exige un motif ≥ 3 caractères, refuse si trop court et appelle cancelLesson si valide', async () => {
    (PlanningService.cancelLesson as any).mockResolvedValue(undefined);

    const startUtc = casablancaCivilToUTC('2026-10-20', '14:00');
    const existingLesson = {
      id: 'lesson_cancel_test',
      title: 'Séance à annuler',
      sessionType: 'group',
      discipline: 'cso',
      start: startUtc,
      end: new Date(startUtc.getTime() + 60 * 60 * 1000),
      maxRiders: 6,
      levelRequired: 2,
    };

    render(
      <I18nextProvider i18n={testI18n}>
        <NotificationProvider>
          <LessonModal isOpen={true} onClose={vi.fn()} data={existingLesson} />
        </NotificationProvider>
      </I18nextProvider>
    );

    // 1. Bouton Annuler la séance présent
    const cancelBtn = screen.getByRole('button', { name: /annuler la séance/i });
    expect(cancelBtn).toBeInTheDocument();
    fireEvent.click(cancelBtn);

    // 2. Zone de motif d'annulation apparue
    const confirmCancelBtn = screen.getByRole('button', { name: /confirmer l'annulation/i });
    expect(confirmCancelBtn).toBeDisabled(); // Motif vide

    // 3. Motif trop court (< 3 caractères)
    const reasonInput = screen.getByPlaceholderText(/Météo défavorable/i);
    fireEvent.change(reasonInput, { target: { value: 'no' } });
    expect(confirmCancelBtn).toBeDisabled();
    expect(PlanningService.cancelLesson).not.toHaveBeenCalled();

    // 4. Motif valide (≥ 3 caractères)
    fireEvent.change(reasonInput, { target: { value: 'Météo orageuse sur Safi' } });
    expect(confirmCancelBtn).not.toBeDisabled();
    fireEvent.click(confirmCancelBtn);

    await waitFor(() => {
      expect(PlanningService.cancelLesson).toHaveBeenCalledTimes(1);
    });

    const [dbArg, idArg, reasonArg] = (PlanningService.cancelLesson as any).mock.calls[0];
    expect(idArg).toBe('lesson_cancel_test');
    expect(reasonArg).toBe('Météo orageuse sur Safi');
  });

  it('5. Annulation d’une séance depuis ManagementModals : exige un motif ≥ 3 caractères, transmet le motif exact et n’appelle aucun deleteDoc', async () => {
    (PlanningService.cancelLesson as any).mockResolvedValue(undefined);

    const queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
          queryFn: async ({ queryKey }) => {
            if (queryKey[0] === 'horses' || queryKey[0] === 'members') {
              return [];
            }
            return [];
          },
        },
      },
    });
    queryClient.setQueryData(['horses'], []);
    queryClient.setQueryData(['members'], []);

    const existingLesson = {
      id: 'lesson_cancel_mgmt',
      title: 'Séance Obstacle à Annuler',
      sessionType: 'group',
      discipline: 'cso',
      start: casablancaCivilToUTC('2026-10-22', '11:00'),
      end: new Date(casablancaCivilToUTC('2026-10-22', '11:00').getTime() + 60 * 60 * 1000),
      maxRiders: 6,
      levelRequired: 3,
    };

    render(
      <QueryClientProvider client={queryClient}>
        <I18nextProvider i18n={testI18n}>
          <NotificationProvider>
            <ManagementModals type="lesson" isOpen={true} onClose={vi.fn()} data={existingLesson} />
          </NotificationProvider>
        </I18nextProvider>
      </QueryClientProvider>
    );

    // 1. Bouton Supprimer de la modale cliqué
    const deleteBtn = screen.getByRole('button', { name: /supprimer/i });
    expect(deleteBtn).toBeInTheDocument();
    fireEvent.click(deleteBtn);

    // Vérifier l'absence formelle de deleteDoc
    expect(mockDeleteDoc).not.toHaveBeenCalled();

    // 2. Boîte de confirmation avec saisie du motif apparue
    const reasonInput = screen.getByPlaceholderText(/Météo défavorable/i);
    expect(reasonInput).toBeInTheDocument();

    const confirmCancelBtn = screen.getByRole('button', { name: /confirmer l'annulation/i });
    expect(confirmCancelBtn).toBeDisabled();

    // 3. Saisie motif trop court (< 3 caractères)
    fireEvent.change(reasonInput, { target: { value: 'ab' } });
    expect(confirmCancelBtn).toBeDisabled();
    expect(PlanningService.cancelLesson).not.toHaveBeenCalled();

    // 4. Saisie motif valide (≥ 3 caractères)
    const exactReason = 'Piste impraticable suite aux fortes intempéries à Safi';
    fireEvent.change(reasonInput, { target: { value: exactReason } });
    expect(confirmCancelBtn).not.toBeDisabled();
    fireEvent.click(confirmCancelBtn);

    await waitFor(() => {
      expect(PlanningService.cancelLesson).toHaveBeenCalledTimes(1);
    });

    const [dbArg, idArg, reasonArg] = (PlanningService.cancelLesson as any).mock.calls[0];
    expect(idArg).toBe('lesson_cancel_mgmt');
    expect(reasonArg).toBe(exactReason);

    // 5. Preuve formelle : deleteDoc n'a JAMAIS été appelé
    expect(mockDeleteDoc).not.toHaveBeenCalled();
  });

  it('6. Étanchéité de l’état de formulaire : aucun statut, riderIds ou confirmed n’est propagé ni transmis par les formulaires', async () => {
    (PlanningService.saveLesson as any).mockResolvedValue('lesson_updated_strict');

    const rawLessonFromFirestore = {
      id: 'lesson_strict_isolation',
      title: 'Séance Dressage Compétition',
      sessionType: 'group',
      discipline: 'dressage',
      start: casablancaCivilToUTC('2026-10-25', '14:00'),
      end: new Date(casablancaCivilToUTC('2026-10-25', '14:00').getTime() + 60 * 60 * 1000),
      maxRiders: 8,
      levelRequired: 4,
      // Champs Firestore qui ne doivent JAMAIS fuiter dans le formulaire ni être retransmis
      status: 'scheduled',
      riderIds: ['cavalier_1', 'cavalier_2'],
      cancellationReason: 'Non annulé',
      createdAt: { seconds: 123456 },
      updatedAt: { seconds: 789012 },
      instructorName: 'Nom Instructor Legacy',
      lessonType: 'Dressage',
      legacyField: 'legacy_data',
    };

    render(
      <I18nextProvider i18n={testI18n}>
        <NotificationProvider>
          <LessonModal isOpen={true} onClose={vi.fn()} data={rawLessonFromFirestore} />
        </NotificationProvider>
      </I18nextProvider>
    );

    // Modifier le titre pour autoriser l'enregistrement
    const titleInput = screen.getByDisplayValue('Séance Dressage Compétition');
    fireEvent.change(titleInput, { target: { value: 'Séance Dressage Compétition - Groupe A' } });

    const saveBtn = screen.getByRole('button', { name: /enregistrer/i });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(PlanningService.saveLesson).toHaveBeenCalledTimes(1);
    });

    const [dbArg, idArg, payload] = (PlanningService.saveLesson as any).mock.calls[0];
    expect(idArg).toBe('lesson_strict_isolation');

    // Vérification formelle du payload transmis
    expect(payload.title).toBe('Séance Dressage Compétition - Groupe A');
    expect(payload.status).toBeUndefined();
    expect(payload.riderIds).toBeUndefined();
    expect(payload.cancellationReason).toBeUndefined();
    expect(payload.createdAt).toBeUndefined();
    expect(payload.updatedAt).toBeUndefined();
    expect(payload.lessonType).toBeUndefined();
    expect(payload.instructorName).toBeUndefined();
    expect(payload.legacyField).toBeUndefined();
    expect((payload as any).confirmed).toBeUndefined();
  });
});
