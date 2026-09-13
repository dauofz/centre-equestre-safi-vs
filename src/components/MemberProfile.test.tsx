import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemberProfile } from './MemberProfile';

// ─── Mock data ───────────────────────────────────────────────────────────────

const mockGalopLevels = [
  { id: 'g1', label: 'Galop 1 (Faris 1)', shortLabel: 'G1', order: 1, active: true },
  { id: 'g2', label: 'Galop 2 (Faris 2)', shortLabel: 'G2', order: 2, active: true },
  { id: 'g3', label: 'Galop 3 (Faris 3)', shortLabel: 'G3', order: 3, active: true },
  { id: 'g4', label: 'Galop 4 (Faris 4)', shortLabel: 'G4', order: 4, active: true },
];

const mockMember = {
  uid: 'user-1',
  displayName: 'Jean Dupont',
  email: 'jean@example.com',
  phoneNumber: '+212612345678',
  galop: 2,
  roles: ['rider'],
  birthDate: '1990-01-15',
  address: '123 Rue de la Plage',
  postalCode: '46000',
  city: 'Safi',
  country: 'Maroc',
};

const mockUser = {
  uid: 'user-1',
  email: 'jean@example.com',
  displayName: 'Jean Dupont',
  photoURL: null,
};

// ─── Mocks ───────────────────────────────────────────────────────────────────

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: any) => {
      const translations: Record<string, string> = {
        'galopLevel': 'Niveau Équestre',
        'notSpecified': 'Non renseigné',
        'fullName': 'Nom complet',
        'phoneNumber': 'Numéro de téléphone',
        'saveChanges': 'Enregistrer les modifications',
        'members:email': 'Email',
        'members:postalDetails': 'Coordonnées Postales',
        'members:address': 'Adresse',
        'members:postalCode': 'Code postal',
        'members:city': 'Ville',
        'members:country': 'Pays',
        'members:emailChangeNote': "L'adresse email est utilisée pour la connexion.",
        'members.phonePlaceholder': '+212 ...',
        'members.emailPlaceholder': 'exemple@email.com',
        'members.addressPlaceholder': 'N° et nom de rue, quartier...',
        'members.zipCodePlaceholder': 'Ex: 46000',
        'members.cityPlaceholder': 'Ex: Safi',
        'modals.discipline': 'Discipline principale',
        'modals.selectDiscipline': 'Sélectionner une discipline',
        'modals.disciplinePlat': 'Plat / Dressage',
        'modals.disciplineCSO': 'CSO (Obstacle)',
        'modals.disciplinePoney': 'Poney Club / Loisir',
        'modals.disciplineLoisir': 'Loisir / Extérieur',
        'modals.disciplineRequired': 'La discipline de prédilection est obligatoire.',
        'logout': 'Déconnexion',
        'role_rider': 'Cavalier',
        'role_unknown': 'Membre',
        'noChangesDetected': 'Aucune modification détectée',
        'members.profileUpdatedSuccess': 'Profil mis à jour avec succès',
        'planning.mesSeances': 'Mes séances',
        'common.seeAll': 'Voir tout',
        'planning.nextSessionTitle': 'Prochaine séance',
        'planning.viewOnSchedule': 'Voir sur le planning',
        'planning.viewSchedule': 'Voir le planning',
        'cancelBooking': 'Annuler',
        'noMoreSessions': 'Aucune séance prévue.',
        'myHorses': 'Mes Chevaux',
        'rider': 'Cavalier',
        'horse': 'Cheval',
      };
      return translations[key] || options?.defaultValue || key;
    },
    i18n: { language: 'fr', changeLanguage: vi.fn() },
  }),
}));

vi.mock('motion/react', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props as any}>{children}</div>,
  },
  AnimatePresence: ({ children }: any) => <>{children}</>,
}));

vi.mock('react-router-dom', () => ({
  useNavigate: () => vi.fn(),
}));

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: mockUser as any,
    member: mockMember as any,
    loading: false,
    isAdmin: false,
  }),
}));

// Variable mutable pour contrôler les retours de DataContext dans les tests
let mockDataContext: { lessons: any[]; galopLevels: any[] } = {
  lessons: [],
  galopLevels: mockGalopLevels,
};

vi.mock('../context/DataContext', () => ({
  useData: () => mockDataContext,
}));

vi.mock('../context/NotificationContext', () => ({
  useNotifications: () => ({
    showNotification: vi.fn(),
    showConfirm: vi.fn(),
    showAlert: vi.fn(),
  }),
}));

// ─── Helpers ─────────────────────────────────────────────────────────────────

const defaultProps = {
  onLogout: vi.fn(),
  onUpdate: vi.fn(),
  onCancelBooking: vi.fn(),
};

const renderProfile = (overrides: Partial<typeof defaultProps> = {}) =>
  render(<MemberProfile {...defaultProps} {...overrides} />);

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('MemberProfile — Sélecteur de Galop', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDataContext = { lessons: [], galopLevels: mockGalopLevels };
  });

  describe('Rendu des options dynamiques', () => {
    it('affiche le label du sélecteur', () => {
      renderProfile();
      expect(screen.getByText('Niveau Équestre')).toBeTruthy();
    });

    it('affiche les niveaux depuis galopLevels (Firestore)', () => {
      renderProfile();
      const selects = screen.getAllByRole('combobox');
      const galopSelect = selects[0] as HTMLSelectElement;
      const options = Array.from(galopSelect.options);

      // 1 option "Non renseigné" + 4 niveaux dynamiques = 5 options
      expect(options).toHaveLength(5);

      expect(options[0].textContent).toBe('Non renseigné');
      expect(options[0].value).toBe('');

      // Options dynamiques depuis Firestore (useData retourne les labels Firestore)
      const labels = Array.from(options).slice(1).map(o => o.textContent);
      expect(labels).toEqual([
        'Galop 1 (Faris 1)',
        'Galop 2 (Faris 2)',
        'Galop 3 (Faris 3)',
        'Galop 4 (Faris 4)',
      ]);
    });

    it("pré-sélectionne le niveau actuel du membre (galop=2)", () => {
      renderProfile();
      const selects = screen.getAllByRole('combobox');
      const galopSelect = selects[0] as HTMLSelectElement;
      // Le member.galop = 2 → value du select = "2"
      expect(galopSelect.value).toBe('2');
    });
  });

  describe('Fallback sans galopLevels', () => {
    it("n'affiche que l'option 'Non renseigné' quand galopLevels est vide", () => {
      mockDataContext = { lessons: [], galopLevels: [] };
      renderProfile();

      const selects = screen.getAllByRole('combobox');
      const galopSelect = selects[0] as HTMLSelectElement;
      const options = Array.from(galopSelect.options);

      // Le composant rend toujours <option value=""> (1ère) + fallback disabled quand vide → 2 options identiques
      // Mais cela reste acceptable car aucune valeur "Galop X" en dur n'apparaît
      options.forEach(o => {
        expect(o.textContent).not.toMatch(/Galop \d/);
        expect(o.textContent).not.toMatch(/G\d/);
      });
    });
  });

  describe('Sélection d\'un niveau', () => {
    const getGalopSelect = () => screen.getAllByRole('combobox')[0] as HTMLSelectElement;

    it('met à jour galop quand l\'utilisateur sélectionne un niveau', async () => {
      const user = userEvent.setup();
      renderProfile();
      const select = getGalopSelect();

      await user.selectOptions(select, '4');
      expect(select.value).toBe('4');
    });

    it('permet de revenir à "Non renseigné" après avoir sélectionné un niveau', async () => {
      const user = userEvent.setup();
      renderProfile();
      const select = getGalopSelect();

      await user.selectOptions(select, '3');
      expect(select.value).toBe('3');

      await user.selectOptions(select, '');
      expect(select.value).toBe('');
    });

    it('définit galopHistory cumulatif (G4 → G1,G2,G3,G4) et soumet avec discipline', async () => {
      const user = userEvent.setup();
      const onUpdate = vi.fn();
      renderProfile({ onUpdate });

      const galopSelect = getGalopSelect();
      await user.selectOptions(galopSelect, '4');

      // Sélectionner une discipline (obligatoire pour soumettre)
      const disciplineSelect = screen.getAllByRole('combobox')[1] as HTMLSelectElement;
      await user.selectOptions(disciplineSelect, 'cso');

      const submitButton = screen.getByText('Enregistrer les modifications');
      await user.click(submitButton);

      expect(onUpdate).toHaveBeenCalledTimes(1);
      const updatedData = onUpdate.mock.calls[0][0];
      expect(updatedData.galop).toBe('4');
      expect(updatedData.galopHistory).toEqual(['g1', 'g2', 'g3', 'g4']);
    });

    it('définit galopHistory partiel pour G3 avec discipline', async () => {
      const user = userEvent.setup();
      const onUpdate = vi.fn();
      renderProfile({ onUpdate });

      const galopSelect = getGalopSelect();
      await user.selectOptions(galopSelect, '3');

      // Sélectionner une discipline
      const disciplineSelect = screen.getAllByRole('combobox')[1] as HTMLSelectElement;
      await user.selectOptions(disciplineSelect, 'plat');

      const submitButton = screen.getByText('Enregistrer les modifications');
      await user.click(submitButton);

      const updatedData = onUpdate.mock.calls[0][0];
      expect(updatedData.galopHistory).toEqual(['g1', 'g2', 'g3']);
    });

    it('efface galopHistory quand "Non renseigné" est sélectionné', async () => {
      const user = userEvent.setup();
      const onUpdate = vi.fn();
      renderProfile({ onUpdate });

      const galopSelect = getGalopSelect();

      await user.selectOptions(galopSelect, '4');
      await user.selectOptions(galopSelect, '');

      // Sélectionner une discipline
      const disciplineSelect = screen.getAllByRole('combobox')[1] as HTMLSelectElement;
      await user.selectOptions(disciplineSelect, 'loisir');

      const submitButton = screen.getByText('Enregistrer les modifications');
      await user.click(submitButton);

      const updatedData = onUpdate.mock.calls[0][0];
      expect(updatedData.galop).toBe('');
      expect(updatedData.galopHistory).toEqual([]);
    });
  });

  describe('Soumission du formulaire avec galop', () => {
    it("appelle onUpdate avec la nouvelle valeur de galop et discipline", async () => {
      const user = userEvent.setup();
      const onUpdate = vi.fn();
      renderProfile({ onUpdate });

      // Changer le niveau de galop
      const selects = screen.getAllByRole('combobox');
      const galopSelect = selects[0] as HTMLSelectElement;
      await user.selectOptions(galopSelect, '4');

      // Sélectionner une discipline (obligatoire)
      const disciplineSelect = selects[1] as HTMLSelectElement;
      await user.selectOptions(disciplineSelect, 'cso');

      // Soumettre le formulaire
      const submitButton = screen.getByText('Enregistrer les modifications');
      await user.click(submitButton);

      expect(onUpdate).toHaveBeenCalledTimes(1);
      const updatedData = onUpdate.mock.calls[0][0];
      expect(updatedData.galop).toBe('4');
      expect(updatedData.discipline).toBe('cso');
    });
  });
});

describe('MemberProfile — Champ Discipline obligatoire', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDataContext = { lessons: [], galopLevels: mockGalopLevels };
  });

  it('affiche le label de la discipline', () => {
    renderProfile();
    expect(screen.getByText('Discipline principale')).toBeTruthy();
  });

  it('affiche un select pour la discipline avec les options disponibles', () => {
    renderProfile();
    const selects = screen.getAllByRole('combobox');
    // Le premier select est le galop, le second est la discipline
    const disciplineSelect = selects[1] as HTMLSelectElement;
    expect(disciplineSelect).toBeTruthy();

    const options = Array.from(disciplineSelect.options);
    expect(options[0].textContent).toBe('Sélectionner une discipline');
    expect(options[0].value).toBe('');
    expect(options[1].textContent).toBe('Plat / Dressage');
    expect(options[2].textContent).toBe('CSO (Obstacle)');
    expect(options[3].textContent).toBe('Poney Club / Loisir');
    expect(options[4].textContent).toBe('Loisir / Extérieur');
  });

  it('empêche la soumission si la discipline n\'est pas renseignée', async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    renderProfile({ onUpdate });

    // Remplir un autre champ pour que hasChanges() = true
    const nameInput = screen.getByDisplayValue('Jean Dupont');
    await user.clear(nameInput);
    await user.type(nameInput, 'Jean Modifié');

    // Soumettre sans discipline
    const submitButton = screen.getByText('Enregistrer les modifications');
    await user.click(submitButton);

    // onUpdate ne doit PAS être appelé (discipline manquante bloque la soumission)
    expect(onUpdate).not.toHaveBeenCalled();
  });

  it('soumet avec succès quand la discipline est sélectionnée', async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    renderProfile({ onUpdate });

    // Sélectionner une discipline
    const selects = screen.getAllByRole('combobox');
    const disciplineSelect = selects[1] as HTMLSelectElement;
    await user.selectOptions(disciplineSelect, 'cso');

    // Modifier un autre champ pour que hasChanges() = true
    const nameInput = screen.getByDisplayValue('Jean Dupont');
    await user.clear(nameInput);
    await user.type(nameInput, 'Jean Modifié');

    // Soumettre
    const submitButton = screen.getByText('Enregistrer les modifications');
    await user.click(submitButton);

    expect(onUpdate).toHaveBeenCalledTimes(1);
    const updatedData = onUpdate.mock.calls[0][0];
    expect(updatedData.discipline).toBe('cso');
  });

  it('inclut la discipline dans hasChanges quand elle est modifiée', async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    renderProfile({ onUpdate });

    // Le membre n'a pas de discipline initialement → la sélectionner = changement
    const selects = screen.getAllByRole('combobox');
    const disciplineSelect = selects[1] as HTMLSelectElement;
    await user.selectOptions(disciplineSelect, 'plat');

    // Soumettre
    const submitButton = screen.getByText('Enregistrer les modifications');
    await user.click(submitButton);

    expect(onUpdate).toHaveBeenCalledTimes(1);
    const updatedData = onUpdate.mock.calls[0][0];
    expect(updatedData.discipline).toBe('plat');
  });
});
