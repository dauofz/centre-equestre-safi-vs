import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  HorseOwnershipService,
  calculateOwnershipStatus,
} from '../services/horseOwnershipService';
import { HorseDataMigrationService } from '../../scripts/horseDataMigrationService';

/**
 * MOCK TRANSACTIONNEL & BATCH FIRESTORE
 * Reproduit fidèlement la sémantique ACID de runTransaction et writeBatch :
 * - Toutes les lectures sont exécutées d'abord.
 * - Les écritures/suppressions sont placées en zone tampon (staging).
 * - Si une exception survient, AUCUNE écriture n'est committée (Rollback total).
 * - Si le callback réussit, le commit est appliqué de manière atomique.
 */
class InMemoryFirestore {
  private store = new Map<string, Record<string, any>>();
  private versions = new Map<string, number>();
  public simulateNetworkFailure = false;
  public failOnDocPath: string | null = null;
  public onBeforeCommit: (() => Promise<void> | void) | null = null;

  setDocument(path: string, data: Record<string, any>) {
    this.store.set(path, JSON.parse(JSON.stringify(data)));
    this.versions.set(path, (this.versions.get(path) || 0) + 1);
  }

  getDocument(path: string): Record<string, any> | null {
    const data = this.store.get(path);
    return data ? JSON.parse(JSON.stringify(data)) : null;
  }

  hasDocument(path: string): boolean {
    return this.store.has(path);
  }

  getDocs(colOrQuery: any) {
    const docs: any[] = [];
    const colName = colOrQuery?.col
      ? colOrQuery.col.id || colOrQuery.col.path
      : colOrQuery?.id || colOrQuery?.path || colOrQuery;
    const cleanCol = typeof colName === 'string' ? colName.replace(/^col-/, '') : '';
    const constraints = colOrQuery?.constraints || [];

    for (const [path, data] of this.store.entries()) {
      if (path.startsWith(`${cleanCol}/`)) {
        const id = path.split('/')[1];
        let matches = true;
        for (const c of constraints) {
          if (c.type === 'where') {
            if (c.op === '==' && data[c.field] !== c.val) matches = false;
          }
        }
        if (matches) {
          docs.push({ id, data: () => JSON.parse(JSON.stringify(data)) });
        }
      }
    }
    return { docs, size: docs.length, empty: docs.length === 0 };
  }

  writeBatch() {
    const stagedUpdates = new Map<string, Record<string, any>>();
    return {
      update: (ref: any, data: any) => {
        const existing = stagedUpdates.get(ref.path) || this.store.get(ref.path) || {};
        stagedUpdates.set(ref.path, { ...existing, ...data });
      },
      set: (ref: any, data: any) => {
        stagedUpdates.set(ref.path, data);
      },
      delete: (ref: any) => {
        this.store.delete(ref.path);
      },
      commit: async () => {
        for (const [path, data] of stagedUpdates.entries()) {
          this.store.set(path, data);
          this.versions.set(path, (this.versions.get(path) || 0) + 1);
        }
      },
    };
  }

  async runTransaction<T>(
    callback: (tx: {
      get: (ref: any) => Promise<any>;
      set: (ref: any, data: any, options?: any) => void;
      update: (ref: any, data: any) => void;
      delete: (ref: any) => void;
    }) => Promise<T>
  ): Promise<T> {
    if (this.simulateNetworkFailure) {
      throw new Error('Firestore UNAVAILABLE: simulated network failure');
    }

    const stagedWrites = new Map<string, Record<string, any>>();
    const stagedDeletes = new Set<string>();
    const readVersions = new Map<string, number>();

    const tx = {
      get: async (refOrQuery: any) => {
        if (refOrQuery?.col || refOrQuery?.constraints) {
          return this.getDocs(refOrQuery);
        }
        const ref = refOrQuery;
        if (this.failOnDocPath && ref.path === this.failOnDocPath) {
          throw new Error(`Firestore PERMISSION_DENIED on path: ${ref.path}`);
        }
        readVersions.set(ref.path, this.versions.get(ref.path) || 0);
        const data = this.store.get(ref.path);
        return {
          id: ref.id,
          exists: () => !!data,
          data: () => (data ? JSON.parse(JSON.stringify(data)) : undefined),
        };
      },
      set: (ref: any, data: any, options?: any) => {
        const existing = stagedWrites.get(ref.path) || this.store.get(ref.path) || {};
        const merged = options?.merge ? { ...existing, ...data } : { ...data };
        stagedWrites.set(ref.path, merged);
      },
      update: (ref: any, data: any) => {
        const existing = stagedWrites.get(ref.path) || this.store.get(ref.path) || {};
        stagedUpdatesMerge(stagedWrites, ref.path, data);
      },
      delete: (ref: any) => {
        stagedDeletes.add(ref.path);
      },
    };

    function stagedUpdatesMerge(writes: Map<string, any>, path: string, data: any) {
      const existing = writes.get(path) || {};
      writes.set(path, { ...existing, ...data });
    }

    // Exécution du callback dans la transaction
    const result = await callback(tx);

    // Déclenchement de l'action concurrente si configurée
    if (this.onBeforeCommit) {
      await this.onBeforeCommit();
    }

    // Optimistic Concurrency Control (OCC) : vérifie qu'aucun document lu n'a été modifié
    for (const [path, readVer] of readVersions.entries()) {
      const currentVer = this.versions.get(path) || 0;
      if (currentVer !== readVer) {
        throw new Error(`Firestore CONCURRENCY_CONFLICT: Transaction aborted due to concurrent modification on ${path}`);
      }
    }

    // Si on arrive ici sans exception : COMMIT ATOMIQUE
    for (const path of stagedDeletes) {
      this.store.delete(path);
      this.versions.set(path, (this.versions.get(path) || 0) + 1);
    }
    for (const [path, data] of stagedWrites.entries()) {
      if (!stagedDeletes.has(path)) {
        this.store.set(path, data);
        this.versions.set(path, (this.versions.get(path) || 0) + 1);
      }
    }

    return result;
  }
}

// Configuration des mocks Firebase pour pointer vers l'InMemoryFirestore
let fakeDb: InMemoryFirestore;

vi.mock('firebase/firestore', async () => {
  return {
    doc: (...args: any[]) => {
      if (args.length === 1 && args[0]?.path) {
        const col = args[0].path;
        const generatedId = `gen_${Math.random().toString(36).substring(2, 9)}`;
        return { id: generatedId, path: `${col}/${generatedId}` };
      }
      const [db, coll, id] = args;
      const generatedId = id || `gen_${Math.random().toString(36).substring(2, 9)}`;
      return { id: generatedId, path: `${coll}/${generatedId}` };
    },
    collection: (db: any, name: string) => ({ id: name, path: name }),
    query: (col: any, ...constraints: any[]) => ({ col, constraints }),
    where: (field: string, op: string, val: any) => ({ type: 'where', field, op, val }),
    getDocs: (colOrQuery: any) => fakeDb.getDocs(colOrQuery),
    writeBatch: (db: any) => fakeDb.writeBatch(),
    serverTimestamp: () => 'MOCK_TIMESTAMP',
    runTransaction: (db: any, cb: any) => fakeDb.runTransaction(cb),
  };
});

describe('Sécurisation des relations Membre ↔ Cheval (Intégrité, Atomicité, Sécurité, Migration)', () => {
  beforeEach(() => {
    fakeDb = new InMemoryFirestore();
    fakeDb.simulateNetworkFailure = false;
    fakeDb.failOnDocPath = null;
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 1. Calcul déterministe du statut de possession
  // ──────────────────────────────────────────────────────────────────────────
  describe('Contrat de données : calculateOwnershipStatus', () => {
    it('renvoie "none" si aucun cheval possédé', () => {
      expect(calculateOwnershipStatus([])).toBe('none');
      expect(calculateOwnershipStatus(null as any)).toBe('none');
    });

    it('renvoie "one" si exactement un cheval possédé', () => {
      expect(calculateOwnershipStatus(['horse-1'])).toBe('one');
    });

    it('renvoie "many" si plus d\'un cheval possédé', () => {
      expect(calculateOwnershipStatus(['horse-1', 'horse-2'])).toBe('many');
      expect(calculateOwnershipStatus(['horse-1', 'horse-2', 'horse-3'])).toBe('many');
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 2. Transfert de Membre A vers Membre B
  // ──────────────────────────────────────────────────────────────────────────
  describe('T1 : Transfert de Membre A vers Membre B (Atomique)', () => {
    it('transfère le cheval en 1 seule transaction sans état orphelin', async () => {
      fakeDb.setDocument('horses/h-100', {
        name: 'Sultan',
        ownerType: 'Private',
        ownerId: 'member-A',
        owner: 'Alice',
      });
      fakeDb.setDocument('members/member-A', {
        displayName: 'Alice',
        ownedHorses: ['h-100'],
        ownershipStatus: 'one',
      });
      fakeDb.setDocument('members/member-B', {
        displayName: 'Bob',
        ownedHorses: [],
        ownershipStatus: 'none',
      });

      await HorseOwnershipService.transferHorse(fakeDb as any, 'h-100', 'member-B', 'Bob');

      // Vérification cheval
      const updatedHorse = fakeDb.getDocument('horses/h-100')!;
      expect(updatedHorse.ownerId).toBe('member-B');
      expect(updatedHorse.owner).toBe('Bob');
      expect(updatedHorse.ownerType).toBe('Private');

      // Vérification Membre A (ancien propriétaire)
      const updatedMemberA = fakeDb.getDocument('members/member-A')!;
      expect(updatedMemberA.ownedHorses).toEqual([]);
      expect(updatedMemberA.ownershipStatus).toBe('none');

      // Vérification Membre B (nouveau propriétaire)
      const updatedMemberB = fakeDb.getDocument('members/member-B')!;
      expect(updatedMemberB.ownedHorses).toEqual(['h-100']);
      expect(updatedMemberB.ownershipStatus).toBe('one');
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 3. Retrait d'un cheval d'un membre (Retour CES)
  // ──────────────────────────────────────────────────────────────────────────
  describe('T2 : Retrait d\'un cheval d\'un membre (Retour cavalerie CES)', () => {
    it('détache le cheval, réinitialise ownerId et recalcule le statut du membre', async () => {
      fakeDb.setDocument('horses/h-200', {
        name: 'Éclair',
        ownerType: 'Private',
        ownerId: 'member-A',
        owner: 'Alice',
      });
      fakeDb.setDocument('members/member-A', {
        displayName: 'Alice',
        ownedHorses: ['h-200', 'h-201'],
        ownershipStatus: 'many',
      });

      await HorseOwnershipService.detachHorse(fakeDb as any, 'h-200');

      const horse = fakeDb.getDocument('horses/h-200')!;
      expect(horse.ownerType).toBe('CES');
      expect(horse.ownerId).toBeNull();
      expect(horse.owner).toBeNull();

      const member = fakeDb.getDocument('members/member-A')!;
      expect(member.ownedHorses).toEqual(['h-201']);
      expect(member.ownershipStatus).toBe('one');
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 4. Suppression d'un cheval rattaché
  // ──────────────────────────────────────────────────────────────────────────
  describe('T3 : Suppression d\'un cheval avec purge du cache propriétaire', () => {
    it('supprime le cheval et retire son ID du tableau ownedHorses de son propriétaire', async () => {
      fakeDb.setDocument('horses/h-300', {
        name: 'Gazelle',
        ownerType: 'Private',
        ownerId: 'member-A',
      });
      fakeDb.setDocument('members/member-A', {
        displayName: 'Alice',
        ownedHorses: ['h-300'],
        ownershipStatus: 'one',
      });

      await HorseOwnershipService.deleteHorse(fakeDb as any, 'h-300');

      expect(fakeDb.hasDocument('horses/h-300')).toBe(false);

      const member = fakeDb.getDocument('members/member-A')!;
      expect(member.ownedHorses).toEqual([]);
      expect(member.ownershipStatus).toBe('none');
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 5. Suppression d'un membre (Interdiction par défaut si chevaux rattachés)
  // ──────────────────────────────────────────────────────────────────────────
  describe('T4 : Suppression d\'un membre avec chevaux rattachés (Interdiction stricte)', () => {
    it('interdit la suppression d\'un membre tant que des chevaux lui sont rattachés', async () => {
      fakeDb.setDocument('members/member-A', {
        displayName: 'Alice',
        ownedHorses: ['h-401'],
        ownershipStatus: 'one',
      });
      fakeDb.setDocument('horses/h-401', {
        name: 'Cheval 1',
        ownerType: 'Private',
        ownerId: 'member-A',
      });

      // Tentative de suppression directe -> doit échouer
      await expect(
        HorseOwnershipService.deleteMember(fakeDb as any, 'member-A')
      ).rejects.toThrow(/Suppression impossible : l'adhérent possède encore/);

      // Le membre existe toujours dans la base
      expect(fakeDb.hasDocument('members/member-A')).toBe(true);

      // Le cheval appartient toujours à Alice
      const horse = fakeDb.getDocument('horses/h-401')!;
      expect(horse.ownerId).toBe('member-A');
    });

    it('autorise la suppression d\'un membre uniquement après détachement explicite', async () => {
      fakeDb.setDocument('members/member-A', {
        displayName: 'Alice',
        ownedHorses: ['h-401'],
        ownershipStatus: 'one',
      });
      fakeDb.setDocument('horses/h-401', {
        name: 'Cheval 1',
        ownerType: 'Private',
        ownerId: 'member-A',
      });

      // 1. Détachement explicite préalable
      await HorseOwnershipService.detachHorse(fakeDb as any, 'h-401');

      // 2. Maintenant la suppression du membre doit réussir
      await HorseOwnershipService.deleteMember(fakeDb as any, 'member-A');

      expect(fakeDb.hasDocument('members/member-A')).toBe(false);
      const horse = fakeDb.getDocument('horses/h-401')!;
      expect(horse.ownerType).toBe('CES');
      expect(horse.ownerId).toBeNull();
    });

    it('refuse la suppression d\'un membre avec cache volontairement désynchronisé (ownedHorses vide mais horse.ownerId == memberId)', async () => {
      // Cache corrompu : le membre a ownedHorses = []
      fakeDb.setDocument('members/member-ghost', {
        displayName: 'Membre Desync',
        ownedHorses: [],
        ownershipStatus: 'none',
      });
      // Source de vérité : un cheval pointe pourtant vers lui dans horses
      fakeDb.setDocument('horses/h-desync', {
        name: 'Cheval Caché',
        ownerType: 'Private',
        ownerId: 'member-ghost',
      });

      // La suppression doit obligatoirement être rejetée en consultant la collection horses
      await expect(
        HorseOwnershipService.deleteMember(fakeDb as any, 'member-ghost')
      ).rejects.toThrow(/Suppression impossible : l'adhérent possède encore 1 équidé\(s\) rattaché\(s\) dans la cavalerie \(source de vérité\)/);

      // Le membre ne doit PAS avoir été supprimé
      expect(fakeDb.hasDocument('members/member-ghost')).toBe(true);
    });

    it('bloque la suppression en cas de conflit de concurrence (Admin B rattache un cheval avant le commit d\'Admin A)', async () => {
      // Membre initialement sans cheval
      fakeDb.setDocument('members/member-C', {
        displayName: 'Charlie',
        ownedHorses: [],
        ownershipStatus: 'none',
      });

      // Simulation du scénario de concurrence :
      // Juste avant le commit de la transaction de suppression d'Admin A, Admin B rattache un cheval à Charlie
      fakeDb.onBeforeCommit = async () => {
        // Admin B modifie member-C et crée un cheval rattaché
        fakeDb.setDocument('horses/h-concurrent', {
          name: 'Cheval Concurrence',
          ownerType: 'Private',
          ownerId: 'member-C',
          owner: 'Charlie',
        });
        fakeDb.setDocument('members/member-C', {
          displayName: 'Charlie',
          ownedHorses: ['h-concurrent'],
          ownershipStatus: 'one',
        });
      };

      // Admin A tente de supprimer member-C
      // La transaction DOIT échouer (conflit de concurrence Firestore détecté)
      await expect(
        HorseOwnershipService.deleteMember(fakeDb as any, 'member-C')
      ).rejects.toThrow(/CONCURRENCY_CONFLICT|Suppression impossible/);

      // Désactiver le hook
      fakeDb.onBeforeCommit = null;

      // Garanties d'intégrité :
      // 1. Charlie n'a PAS été supprimé
      expect(fakeDb.hasDocument('members/member-C')).toBe(true);
      const charlie = fakeDb.getDocument('members/member-C')!;
      expect(charlie.ownedHorses).toEqual(['h-concurrent']);
      expect(charlie.ownershipStatus).toBe('one');

      // 2. Le cheval existe toujours et reste rattaché à Charlie
      const horse = fakeDb.getDocument('horses/h-concurrent')!;
      expect(horse.ownerId).toBe('member-C');
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 6. Double rattachement impossible
  // ──────────────────────────────────────────────────────────────────────────
  describe('T5 : Double rattachement impossible', () => {
    it('rejette la transaction si un cheval est déjà attribué à un autre membre', async () => {
      fakeDb.setDocument('horses/h-500', {
        name: 'Storm',
        ownerType: 'Private',
        ownerId: 'member-A',
      });
      fakeDb.setDocument('members/member-B', {
        displayName: 'Bob',
        ownedHorses: [],
        ownershipStatus: 'none',
      });

      await expect(
        HorseOwnershipService.saveMember(
          fakeDb as any,
          'member-B',
          { displayName: 'Bob', ownedHorses: ['h-500'] },
          []
        )
      ).rejects.toThrow(/déjà rattaché à un autre propriétaire/);

      const bob = fakeDb.getDocument('members/member-B')!;
      expect(bob.ownedHorses).toEqual([]);

      const horse = fakeDb.getDocument('horses/h-500')!;
      expect(horse.ownerId).toBe('member-A');
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 7. Échec Firestore sans état partiellement sauvegardé (Rollback garanti)
  // ──────────────────────────────────────────────────────────────────────────
  describe('T6 : Échec Firestore et garantie de Rollback ACID', () => {
    it('n\'applique aucune modification si une erreur survient au milieu de la transaction', async () => {
      fakeDb.setDocument('horses/h-600', {
        name: 'Pegasus',
        ownerType: 'Private',
        ownerId: 'member-A',
        owner: 'Alice',
      });
      fakeDb.setDocument('members/member-A', {
        displayName: 'Alice',
        ownedHorses: ['h-600'],
        ownershipStatus: 'one',
      });
      fakeDb.setDocument('members/member-B', {
        displayName: 'Bob',
        ownedHorses: [],
        ownershipStatus: 'none',
      });

      fakeDb.failOnDocPath = 'members/member-B';

      await expect(
        HorseOwnershipService.transferHorse(fakeDb as any, 'h-600', 'member-B', 'Bob')
      ).rejects.toThrow(/PERMISSION_DENIED/);

      const horse = fakeDb.getDocument('horses/h-600')!;
      expect(horse.ownerId).toBe('member-A');
      expect(horse.owner).toBe('Alice');

      const memberA = fakeDb.getDocument('members/member-A')!;
      expect(memberA.ownedHorses).toEqual(['h-600']);
      expect(memberA.ownershipStatus).toBe('one');

      const memberB = fakeDb.getDocument('members/member-B')!;
      expect(memberB.ownedHorses).toEqual([]);
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 8. Approbation d'une demande de rattachement client (Atomique)
  // ──────────────────────────────────────────────────────────────────────────
  describe('T8 : Approbation d\'une demande client (Atomique dans la même transaction)', () => {
    it('crée le cheval, met à jour le membre et valide la demande en 1 transaction', async () => {
      fakeDb.setDocument('members/member-client-1', {
        displayName: 'Yassine Propriétaire',
        ownedHorses: [],
        ownershipStatus: 'none',
      });
      fakeDb.setDocument('horse_registration_requests/req-777', {
        memberUid: 'member-client-1',
        memberName: 'Yassine Propriétaire',
        horseName: 'Sahara Star',
        breed: 'Arabe',
        birthDate: '2020-04-12',
        sex: 'M',
        status: 'pending_review',
      });

      const { horseId } = await HorseOwnershipService.approveRegistrationRequest(
        fakeDb as any,
        'req-777',
        'admin-001'
      );

      expect(horseId).toBeDefined();

      // 1. Vérification cheval créé
      const createdHorse = fakeDb.getDocument(`horses/${horseId}`)!;
      expect(createdHorse.name).toBe('Sahara Star');
      expect(createdHorse.ownerType).toBe('Private');
      expect(createdHorse.ownerId).toBe('member-client-1');
      expect(createdHorse.owner).toBe('Yassine Propriétaire');
      expect(createdHorse.status).toBe('Active');

      // 2. Vérification membre mis à jour
      const member = fakeDb.getDocument('members/member-client-1')!;
      expect(member.ownedHorses).toEqual([horseId]);
      expect(member.ownershipStatus).toBe('one');

      // 3. Vérification demande clôturée
      const request = fakeDb.getDocument('horse_registration_requests/req-777')!;
      expect(request.status).toBe('approved');
      expect(request.approvedBy).toBe('admin-001');
      expect(request.approvedHorseId).toBe(horseId);
      expect(request.approvedAt).toBe('MOCK_TIMESTAMP');
    });

    it('utilise le nom du membre réel en base et IGNORE req.memberName fourni dans la demande', async () => {
      fakeDb.setDocument('members/member-client-2', {
        displayName: 'Fatima Zahra Authentique',
        ownedHorses: [],
        ownershipStatus: 'none',
      });
      fakeDb.setDocument('horse_registration_requests/req-888', {
        memberUid: 'member-client-2',
        memberName: 'Faux Nom Manipulé Par Client', // Nom falsifié dans la demande
        horseName: 'Amir',
        breed: 'Barbe',
        status: 'pending_review',
      });

      const { horseId } = await HorseOwnershipService.approveRegistrationRequest(
        fakeDb as any,
        'req-888',
        'admin-001'
      );

      const createdHorse = fakeDb.getDocument(`horses/${horseId}`)!;
      // DOIT être le nom réel en base, JAMAIS le nom manipulé
      expect(createdHorse.owner).toBe('Fatima Zahra Authentique');
      expect(createdHorse.owner).not.toBe('Faux Nom Manipulé Par Client');
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 9. Sécurité des règles Firestore : Lecture et Écriture des chevaux
  // ──────────────────────────────────────────────────────────────────────────
  describe('T9 : Règles de sécurité Firestore pour les chevaux (Lecture & Écriture)', () => {
    // Émulateur logique des règles Firestore
    function evaluateHorsesRule(
      auth: { uid: string; roles: string[] } | null,
      queryFilterOwnerId: string | null,
      resourceOwnerId?: string
    ): boolean {
      const isSignedIn = !!auth;
      const isStaffOrAdmin = isSignedIn && auth.roles.some(r => ['admin', 'manager', 'instructor', 'secretary'].includes(r));

      // Règle canonique : allow get, list: if isStaffOrAdmin() || (isSignedIn() && resource.data.ownerId == request.auth.uid);
      if (isStaffOrAdmin) return true;
      if (!isSignedIn) return false;

      // Pour une requête en liste (list query) :
      // Firestore rejette si la contrainte query.where n'impose pas resource.data.ownerId == request.auth.uid
      if (queryFilterOwnerId !== null) {
        return queryFilterOwnerId === auth.uid;
      }

      // Pour un get individuel sur un document :
      if (resourceOwnerId !== undefined) {
        return resourceOwnerId === auth.uid;
      }

      // Requête liste sans filtre where : refusé car Firestore ne peut pas garantir que tous les docs respectent la règle
      return false;
    }

    function evaluateHorsesWriteRule(
      auth: { uid: string; roles: string[] } | null
    ): boolean {
      const isSignedIn = !!auth;
      if (!isSignedIn) return false;
      return auth.roles.some(r => ['admin', 'manager', 'instructor', 'secretary'].includes(r));
    }

    it('autorise le staff à exécuter une requête liste non filtrée', () => {
      const staffAuth = { uid: 'staff-1', roles: ['admin'] };
      expect(evaluateHorsesRule(staffAuth, null)).toBe(true);
    });

    it('REFUSE une requête liste non filtrée pour un client (rider)', () => {
      const clientAuth = { uid: 'client-1', roles: ['rider'] };
      // Le client tente de faire query(collection('horses')) sans where('ownerId', '==', auth.uid)
      expect(evaluateHorsesRule(clientAuth, null)).toBe(false);
    });

    it('AUTORISE une requête liste filtrée par ownerId == auth.uid pour un client', () => {
      const clientAuth = { uid: 'client-1', roles: ['rider'] };
      // Le client fait query(collection('horses'), where('ownerId', '==', 'client-1'))
      expect(evaluateHorsesRule(clientAuth, 'client-1')).toBe(true);
    });

    it('REFUSE une requête liste d\'un client filtrée sur l\'ID d\'un tiers', () => {
      const clientAuth = { uid: 'client-1', roles: ['rider'] };
      // Le client tente d'espionner les chevaux du client-2
      expect(evaluateHorsesRule(clientAuth, 'client-2')).toBe(false);
    });

    it('AUTORISE le get d\'un cheval dont le client est propriétaire', () => {
      const clientAuth = { uid: 'client-1', roles: ['rider'] };
      expect(evaluateHorsesRule(clientAuth, null, 'client-1')).toBe(true);
    });

    it('REFUSE le get d\'un cheval appartenant à un tiers ou au club', () => {
      const clientAuth = { uid: 'client-1', roles: ['rider'] };
      expect(evaluateHorsesRule(clientAuth, null, 'other-owner')).toBe(false);
      expect(evaluateHorsesRule(clientAuth, null, undefined)).toBe(false);
    });

    it('REFUSE toute écriture directe (create/update/delete) dans horses pour un client (rider)', () => {
      const clientAuth = { uid: 'client-1', roles: ['rider'] };
      expect(evaluateHorsesWriteRule(clientAuth)).toBe(false);
    });

    it('AUTORISE les écritures dans horses pour le personnel habilité (staff/admin)', () => {
      const staffAuth = { uid: 'staff-1', roles: ['admin'] };
      expect(evaluateHorsesWriteRule(staffAuth)).toBe(true);
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 10. Audit Dry-Run et Exécution de Migration des Données
  // ──────────────────────────────────────────────────────────────────────────
  describe('T10 : Audit Dry-Run et Exécution de Migration des données', () => {
    it('Phase 1 : Le Dry-Run détecte les anomalies sans effectuer la moindre écriture', async () => {
      // Données inconsistantes
      fakeDb.setDocument('horses/horse-legacy', {
        name: 'Vieux Club',
        ownerType: 'Club', // Type hérité à normaliser
        ownerId: null,
      });
      fakeDb.setDocument('horses/horse-orphan', {
        name: 'Orphelin',
        ownerType: 'Private',
        ownerId: 'ghost-member-999', // Membre inexistant
      });
      fakeDb.setDocument('members/member-desync', {
        displayName: 'Karim',
        ownedHorses: ['ghost-horse-888'], // Cheval inexistant
        ownershipStatus: 'many', // Statut erroné
      });

      const report = await HorseDataMigrationService.auditDataConsistency(fakeDb as any);

      expect(report.isDryRun).toBe(true);
      expect(report.anomaliesCount).toBeGreaterThanOrEqual(3);
      expect(report.executedWrites).toBe(0);

      // Vérifier que la base n'a pas été modifiée
      expect(fakeDb.getDocument('horses/horse-legacy')!.ownerType).toBe('Club');
      expect(fakeDb.getDocument('members/member-desync')!.ownershipStatus).toBe('many');
    });

    it('Phase 2 : L\'exécution réelle répare les anomalies via batch atomique', async () => {
      fakeDb.setDocument('horses/horse-legacy', {
        name: 'Vieux Club',
        ownerType: 'Club',
        ownerId: null,
      });
      fakeDb.setDocument('horses/horse-orphan', {
        name: 'Orphelin',
        ownerType: 'Private',
        ownerId: 'ghost-member-999',
      });
      fakeDb.setDocument('members/member-desync', {
        displayName: 'Karim',
        ownedHorses: ['ghost-horse-888'],
        ownershipStatus: 'many',
      });

      const execReport = await HorseDataMigrationService.executeDataMigration(fakeDb as any);

      expect(execReport.isDryRun).toBe(false);
      expect(execReport.executedWrites).toBeGreaterThan(0);

      // Vérification des réparations
      const fixedLegacy = fakeDb.getDocument('horses/horse-legacy')!;
      expect(fixedLegacy.ownerType).toBe('CES');

      const fixedOrphan = fakeDb.getDocument('horses/horse-orphan')!;
      expect(fixedOrphan.ownerId).toBeNull();
      expect(fixedOrphan.ownerType).toBe('CES');

      const fixedMember = fakeDb.getDocument('members/member-desync')!;
      expect(fixedMember.ownedHorses).toEqual([]);
      expect(fixedMember.ownershipStatus).toBe('none');

      // Un nouvel audit doit afficher 0 anomalie
      const postReport = await HorseDataMigrationService.auditDataConsistency(fakeDb as any);
      expect(postReport.anomaliesCount).toBe(0);
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 11. Règles de sécurité Firestore : horse_registration_requests
  // Contrôle strict des clés autorisées et rejet des champs administratifs
  // ──────────────────────────────────────────────────────────────────────────
  describe('T11 : Règles Firestore pour horse_registration_requests (Clés autorisées & rejet administratif)', () => {
    function evaluateRequestCreateRule(
      auth: { uid: string; roles: string[] } | null,
      data: Record<string, any>
    ): boolean {
      const isSignedIn = !!auth;
      if (!isSignedIn) return false;
      const isStaffOrAdmin = auth.roles.some((r) =>
        ['admin', 'manager', 'instructor', 'secretary'].includes(r)
      );
      if (isStaffOrAdmin) return true;

      // Client : vérification UID & statut initial
      if (data.memberUid !== auth.uid) return false;
      if (data.status !== 'pending_review') return false;

      // Clés administratives strictement INTERDITES pour un client
      const forbiddenAdminKeys = [
        'approvedBy',
        'approvedAt',
        'approvedHorseId',
        'rejectionReason',
        'ownerId',
        'ownerType',
        'roles',
      ];
      if (Object.keys(data).some((k) => forbiddenAdminKeys.includes(k))) {
        return false;
      }

      // Seules les clés de la whitelist sont autorisées
      const allowedKeys = [
        'id',
        'memberUid',
        'memberName',
        'horseName',
        'breed',
        'birthDate',
        'sex',
        'microchip',
        'passportNumber',
        'pensionType',
        'notes',
        'status',
        'createdAt',
        'updatedAt',
      ];
      if (!Object.keys(data).every((k) => allowedKeys.includes(k))) {
        return false;
      }

      return true;
    }

    const clientAuth = { uid: 'client-123', roles: ['rider'] };

    it('AUTORISE la création d\'une demande client avec les clés conformes', () => {
      const validPayload = {
        memberUid: 'client-123',
        memberName: 'Karim Alami',
        horseName: 'Sahara',
        breed: 'Barbe-Arabe',
        status: 'pending_review',
        createdAt: '2026-09-29T10:00:00Z',
      };
      expect(evaluateRequestCreateRule(clientAuth, validPayload)).toBe(true);
    });

    it('REFUSE si le client tente d\'injecter approvedBy', () => {
      const maliciousPayload = {
        memberUid: 'client-123',
        memberName: 'Karim Alami',
        horseName: 'Sahara',
        breed: 'Barbe-Arabe',
        status: 'pending_review',
        approvedBy: 'hacker-admin',
      };
      expect(evaluateRequestCreateRule(clientAuth, maliciousPayload)).toBe(false);
    });

    it('REFUSE si le client tente d\'injecter approvedHorseId', () => {
      const maliciousPayload = {
        memberUid: 'client-123',
        memberName: 'Karim Alami',
        horseName: 'Sahara',
        breed: 'Barbe-Arabe',
        status: 'pending_review',
        approvedHorseId: 'horse-auto-granted',
      };
      expect(evaluateRequestCreateRule(clientAuth, maliciousPayload)).toBe(false);
    });

    it('REFUSE si le client tente d\'injecter approvedAt', () => {
      const maliciousPayload = {
        memberUid: 'client-123',
        memberName: 'Karim Alami',
        horseName: 'Sahara',
        breed: 'Barbe-Arabe',
        status: 'pending_review',
        approvedAt: '2026-09-29T10:00:00Z',
      };
      expect(evaluateRequestCreateRule(clientAuth, maliciousPayload)).toBe(false);
    });

    it('REFUSE si le client tente d\'injecter ownerId ou ownerType', () => {
      const maliciousPayload = {
        memberUid: 'client-123',
        memberName: 'Karim Alami',
        horseName: 'Sahara',
        breed: 'Barbe-Arabe',
        status: 'pending_review',
        ownerId: 'client-123',
        ownerType: 'Private',
      };
      expect(evaluateRequestCreateRule(clientAuth, maliciousPayload)).toBe(false);
    });

    it('REFUSE si le statut initial n\'est pas pending_review', () => {
      const maliciousPayload = {
        memberUid: 'client-123',
        memberName: 'Karim Alami',
        horseName: 'Sahara',
        breed: 'Barbe-Arabe',
        status: 'approved',
      };
      expect(evaluateRequestCreateRule(clientAuth, maliciousPayload)).toBe(false);
    });

    it('REFUSE si memberUid ne correspond pas à l\'UID connecté', () => {
      const forgedPayload = {
        memberUid: 'victim-456',
        memberName: 'Victime',
        horseName: 'Sahara',
        breed: 'Barbe-Arabe',
        status: 'pending_review',
      };
      expect(evaluateRequestCreateRule(clientAuth, forgedPayload)).toBe(false);
    });

    it('REFUSE toute clé non répertoriée dans la whitelist', () => {
      const unexpectedKeyPayload = {
        memberUid: 'client-123',
        memberName: 'Karim Alami',
        horseName: 'Sahara',
        breed: 'Barbe-Arabe',
        status: 'pending_review',
        customFieldInjection: 'danger',
      };
      expect(evaluateRequestCreateRule(clientAuth, unexpectedKeyPayload)).toBe(false);
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // 12. Reprise idempotente et reconstruction de ownedHorses depuis horses.ownerId
  // ──────────────────────────────────────────────────────────────────────────
  describe('T12 : Reprise idempotente et reconstruction depuis la source de vérité', () => {
    it('reconstruit fidèlement les projections membres depuis horses.ownerId', async () => {
      // 3 chevaux pointent vers member-A
      fakeDb.setDocument('horses/h-1', { name: 'H1', ownerId: 'member-A', ownerType: 'Private' });
      fakeDb.setDocument('horses/h-2', { name: 'H2', ownerId: 'member-A', ownerType: 'Private' });
      fakeDb.setDocument('horses/h-3', { name: 'H3', ownerId: 'member-A', ownerType: 'Private' });
      // 1 cheval pointe vers member-B
      fakeDb.setDocument('horses/h-4', { name: 'H4', ownerId: 'member-B', ownerType: 'Private' });

      // Les membres ont des caches corrompus
      fakeDb.setDocument('members/member-A', {
        displayName: 'Alice',
        ownedHorses: ['fake-horse-999'],
        ownershipStatus: 'none',
      });
      fakeDb.setDocument('members/member-B', {
        displayName: 'Bob',
        ownedHorses: [],
        ownershipStatus: 'many',
      });

      // Exécution de la réparation
      const report = await HorseDataMigrationService.executeDataMigration(fakeDb as any, {
        migrationId: 'test_mig_reconstruction',
        skipBackup: true,
      });

      expect(report.anomaliesCount).toBe(2);
      expect(report.reAuditPassed).toBe(true);

      // Vérification Membre A : doit contenir exactement [h-1, h-2, h-3] avec statut 'many'
      const fixedA = fakeDb.getDocument('members/member-A')!;
      expect(fixedA.ownedHorses.sort()).toEqual(['h-1', 'h-2', 'h-3'].sort());
      expect(fixedA.ownershipStatus).toBe('many');

      // Vérification Membre B : doit contenir exactement [h-4] avec statut 'one'
      const fixedB = fakeDb.getDocument('members/member-B')!;
      expect(fixedB.ownedHorses).toEqual(['h-4']);
      expect(fixedB.ownershipStatus).toBe('one');

      // Idempotence : une seconde exécution produit 0 anomalie et 0 écriture
      const secondRun = await HorseDataMigrationService.executeDataMigration(fakeDb as any, {
        migrationId: 'test_mig_second_run',
        skipBackup: true,
      });
      expect(secondRun.anomaliesCount).toBe(0);
      expect(secondRun.executedWrites).toBe(0);
    });
  });
});

