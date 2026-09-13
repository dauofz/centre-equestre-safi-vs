import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { RolesModule } from './RolesModule';

// ─── Mocks ───────────────────────────────────────────────────────────────────

// Mock react-i18next
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, any> = {
        rolesModule: 'Gestion des Rôles',
        rolesAndPermissionsDesc: 'Gérez les autorisations des utilisateurs',
        createRole: 'Créer un rôle',
        confirmDelete: 'Confirmer la suppression ?',
        saveRole: 'Enregistrer le rôle',
        saving: 'Enregistrement...',
        cancel: 'Annuler',
        edit: 'Modifier',
        delete: 'Supprimer',
        modulesAccessed: 'Modules accessibles',
        roleName: 'Nom du rôle',
        roleNamePlaceholder: 'Ex: Superviseur',
        dashboardsAccessed: 'Tableaux de bord accessibles',
        admin: { enableAll: 'Tout activer' },
        rolesPermissionsWarning: 'Les permissions sont appliquées en temps réel',
        rolesPermissionsWarningDesc: 'Toute modification sera effective immédiatement après sauvegarde.',
        revenue: 'Revenus',
        activeMembers: 'Membres actifs',
        horseParc: 'Cavalerie',
        occupancyRate: 'Occupation',
        stockAlerts: 'Alertes stocks',
        prochainesSeances: 'Séances à venir',
        noModulesAssigned: 'Aucun module assigné',
      };
      const keys = key.split('.');
      let result: any = translations;
      for (const k of keys) {
        if (result && typeof result === 'object' && k in result) {
          result = result[k];
        } else {
          return key;
        }
      }
      return typeof result === 'string' ? result : key;
    },
    i18n: { language: 'fr', changeLanguage: vi.fn() },
  }),
}));

// Mock motion
vi.mock('motion/react', () => ({
  motion: {
    div: ({ children, ...props }: any) => {
      const { initial, animate, exit, ...clean } = props;
      return <div {...clean}>{children}</div>;
    },
  },
}));

// Mock Button (same pattern as RoleFormModal.test.tsx)
vi.mock('../ui/Button', () => ({
  Button: ({ children, onClick, disabled, type = 'button', variant, className }: any) => (
    <button type={type} onClick={onClick} disabled={disabled} data-variant={variant} className={className}>
      {children}
    </button>
  ),
}));

// Mock Firestore
const mockRolesData = [
  { id: 'admin', name: 'Administrateur', modules: ['dashboard', 'members'], dashboards: ['revenue'] },
  { id: 'instructor', name: 'Instructeur', modules: ['horses', 'planning'], dashboards: ['horses'] },
];

let mockOnSnapshotCallback: ((snap: any) => void) | null = null;
let mockOnSnapshotError: ((err: any) => void) | null = null;

vi.mock('firebase/firestore', () => ({
  getFirestore: vi.fn(() => ({})),
  collection: vi.fn(() => 'roles-collection'),
  doc: vi.fn((_db: any, _col: string, id?: string) => ({ id: id || 'new-id' })),
  onSnapshot: vi.fn((_colRef: any, next: any, error?: any) => {
    mockOnSnapshotCallback = next;
    mockOnSnapshotError = error || null;
    return vi.fn(); // unsubscribe
  }),
  setDoc: vi.fn().mockResolvedValue(undefined),
  deleteDoc: vi.fn().mockResolvedValue(undefined),
  serverTimestamp: vi.fn(() => ({ seconds: 1234567890, nanoseconds: 0 })),
}));

// Mock firebase error handler
vi.mock('../../lib/firebase', () => ({
  db: {},
  handleFirestoreError: vi.fn(),
}));

// Mock RoleCard to simplify — we rely on its own tests for detail
// We only need to verify it's rendered with correct props and buttons
vi.mock('./roles/RoleCard', () => ({
  RoleCard: ({ role, onEdit, onDelete }: any) => (
    <div data-testid={`role-card-${role.id}`}>
      <span data-testid="role-name">{role.name}</span>
      <span data-testid="role-modules">{role.modules.join(',')}</span>
      <button data-testid={`edit-${role.id}`} onClick={onEdit}>
        Modifier
      </button>
      <button data-testid={`delete-${role.id}`} onClick={onDelete}>
        Supprimer
      </button>
    </div>
  ),
}));

// Mock RoleFormModal — we test opening/closing/getting data
vi.mock('./roles/RoleFormModal', () => ({
  RoleFormModal: ({ editingRole, onSave, onChange, onClose, saving }: any) => (
    <div data-testid="role-form-modal">
      <span data-testid="modal-mode">{editingRole?.id ? 'edit' : 'create'}</span>
      <span data-testid="modal-name">{editingRole?.name || ''}</span>
      <input
        data-testid="modal-name-input"
        value={editingRole?.name || ''}
        onChange={(e) => onChange({ ...editingRole, name: e.target.value })}
        placeholder="Ex: Superviseur"
      />
      <button data-testid="modal-save" onClick={(e) => onSave(e)} disabled={saving}>
        {saving ? 'Enregistrement...' : 'Enregistrer le rôle'}
      </button>
      <button data-testid="modal-close" onClick={onClose}>
        Annuler
      </button>
    </div>
  ),
}));

// ─── Helpers ─────────────────────────────────────────────────────────────────

const mockSidebarItems = [
  { id: 'dashboard', label: 'Dashboard', icon: 'DashboardIcon' as any },
  { id: 'members', label: 'Membres', icon: 'MembersIcon' as any },
  { id: 'horses', label: 'Chevaux', icon: 'HorsesIcon' as any },
  { id: 'planning', label: 'Planning', icon: 'PlanningIcon' as any },
];

const simulateFirestoreLoad = () => {
  if (mockOnSnapshotCallback) {
    mockOnSnapshotCallback({
      docs: mockRolesData.map((r) => ({
        id: r.id,
        data: () => ({
          name: r.name,
          modules: r.modules,
          dashboards: r.dashboards,
        }),
      })),
    });
  }
};

const renderModule = () => {
  return render(<RolesModule sidebarItems={mockSidebarItems} />);
};

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('RolesModule — integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('confirm', vi.fn());
    mockOnSnapshotCallback = null;
    mockOnSnapshotError = null;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe('Loading state', () => {
    it('shows a loading spinner initially', () => {
      renderModule();
      expect(document.querySelector('.animate-spin')).toBeTruthy();
    });

    it('hides loading spinner after Firestore data arrives', async () => {
      renderModule();
      simulateFirestoreLoad();
      await waitFor(() => {
        expect(document.querySelector('.animate-spin')).toBeNull();
      });
    });
  });

  describe('Roles list', () => {
    it('renders roles from Firestore after loading', async () => {
      renderModule();
      simulateFirestoreLoad();

      await waitFor(() => {
        expect(screen.getByTestId('role-card-admin')).toBeTruthy();
        expect(screen.getByTestId('role-card-instructor')).toBeTruthy();
      });
    });

    it('displays role names in RoleCards', async () => {
      renderModule();
      simulateFirestoreLoad();

      await waitFor(() => {
        expect(screen.getByText('Administrateur')).toBeTruthy();
        expect(screen.getByText('Instructeur')).toBeTruthy();
      });
    });

    it('displays module access in RoleCards', async () => {
      renderModule();
      simulateFirestoreLoad();

      await waitFor(() => {
        const moduleEls = screen.getAllByTestId('role-modules');
        expect(moduleEls).toHaveLength(2);
        expect(moduleEls[0].textContent).toContain('dashboard');
        expect(moduleEls[0].textContent).toContain('members');
        expect(moduleEls[1].textContent).toContain('horses');
      });
    });

    it('shows section title and description', async () => {
      renderModule();
      simulateFirestoreLoad();

      await waitFor(() => {
        expect(screen.getByText('Gestion des Rôles')).toBeTruthy();
        expect(screen.getByText('Gérez les autorisations des utilisateurs')).toBeTruthy();
      });
    });

    it('shows create button', async () => {
      renderModule();
      simulateFirestoreLoad();

      await waitFor(() => {
        expect(screen.getByText('Créer un rôle')).toBeTruthy();
      });
    });
  });

  describe('Create role flow', () => {
    it('opens create modal when clicking create button', async () => {
      renderModule();
      simulateFirestoreLoad();

      await waitFor(() => {
        fireEvent.click(screen.getByText('Créer un rôle'));
      });

      expect(screen.getByTestId('role-form-modal')).toBeTruthy();
      expect(screen.getByTestId('modal-mode').textContent).toBe('create');
    });

    it('closes modal when clicking cancel', async () => {
      renderModule();
      simulateFirestoreLoad();

      await waitFor(() => {
        fireEvent.click(screen.getByText('Créer un rôle'));
      });

      fireEvent.click(screen.getByTestId('modal-close'));
      expect(screen.queryByTestId('role-form-modal')).toBeNull();
    });
  });

  describe('Edit role flow', () => {
    it('opens edit modal when clicking edit on a RoleCard', async () => {
      renderModule();
      simulateFirestoreLoad();

      await waitFor(() => {
        expect(screen.getByTestId('edit-admin')).toBeTruthy();
      });

      fireEvent.click(screen.getByTestId('edit-admin'));

      expect(screen.getByTestId('role-form-modal')).toBeTruthy();
      expect(screen.getByTestId('modal-mode').textContent).toBe('edit');
      // Should show the role name in the modal
      expect(screen.getByTestId('modal-name').textContent).toBe('Administrateur');
    });

    it('pre-fills the modal with existing role data on edit', async () => {
      renderModule();
      simulateFirestoreLoad();

      await waitFor(() => {
        fireEvent.click(screen.getByTestId('edit-admin'));
      });

      const nameInput = screen.getByTestId('modal-name-input') as HTMLInputElement;
      expect(nameInput.value).toBe('Administrateur');
    });
  });

  describe('Save role flow', () => {
    it('calls setDoc with correct data on save for new role', async () => {
      const { setDoc } = await import('firebase/firestore');
      renderModule();
      simulateFirestoreLoad();

      await waitFor(() => {
        fireEvent.click(screen.getByText('Créer un rôle'));
      });

      // Type a name and save
      const nameInput = screen.getByTestId('modal-name-input');
      fireEvent.change(nameInput, { target: { value: 'Superviseur' } });

      fireEvent.click(screen.getByTestId('modal-save'));

      await waitFor(() => {
        expect(setDoc).toHaveBeenCalledWith(
          expect.anything(),
          expect.objectContaining({ name: 'Superviseur' })
        );
      });
    });

    it('closes modal after successful save', async () => {
      const { setDoc } = await import('firebase/firestore');
      (setDoc as ReturnType<typeof vi.fn>).mockResolvedValueOnce(undefined);

      renderModule();
      simulateFirestoreLoad();

      await waitFor(() => {
        fireEvent.click(screen.getByText('Créer un rôle'));
      });

      const nameInput = screen.getByTestId('modal-name-input');
      fireEvent.change(nameInput, { target: { value: 'Superviseur' } });

      fireEvent.click(screen.getByTestId('modal-save'));

      await waitFor(() => {
        expect(screen.queryByTestId('role-form-modal')).toBeNull();
      });
    });
  });

  describe('Delete role flow', () => {
    it('calls deleteDoc after confirming delete', async () => {
      vi.stubGlobal('confirm', vi.fn(() => true));
      const { deleteDoc } = await import('firebase/firestore');

      renderModule();
      simulateFirestoreLoad();

      await waitFor(() => {
        expect(screen.getByTestId('delete-admin')).toBeTruthy();
      });

      fireEvent.click(screen.getByTestId('delete-admin'));

      expect(window.confirm).toHaveBeenCalledWith('Confirmer la suppression ?');
      await waitFor(() => {
        expect(deleteDoc).toHaveBeenCalled();
      });
    });

    it('does not call deleteDoc if user cancels confirm', async () => {
      vi.stubGlobal('confirm', vi.fn(() => false));
      const { deleteDoc } = await import('firebase/firestore');

      renderModule();
      simulateFirestoreLoad();

      await waitFor(() => {
        fireEvent.click(screen.getByTestId('delete-admin'));
      });

      expect(window.confirm).toHaveBeenCalled();
      expect(deleteDoc).not.toHaveBeenCalled();
    });
  });

  describe('Error handling', () => {
    it('handles Firestore errors gracefully', async () => {
      const { handleFirestoreError } = await import('../../lib/firebase');
      renderModule();

      if (mockOnSnapshotError) {
        mockOnSnapshotError(new Error('Permission denied'));
      }

      await waitFor(() => {
        expect(document.querySelector('.animate-spin')).toBeNull();
      });
      expect(handleFirestoreError).toHaveBeenCalled();
    });
  });
});
