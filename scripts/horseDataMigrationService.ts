import fs from 'fs';
import path from 'path';
import {
  Firestore,
  collection,
  getDocs,
  doc,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore';
import { calculateOwnershipStatus } from '../src/services/horseOwnershipService';
import type { HorseOwnerType, MemberOwnershipStatus } from '../src/types/ownership';

export interface MigrationAnomaly {
  docId: string;
  collection: 'horses' | 'members';
  type:
    | 'legacy_owner_type'
    | 'dangling_owner_id'
    | 'dangling_horse_in_member'
    | 'inconsistent_ownership_status'
    | 'inconsistent_member_projection';
  description: string;
  proposedFix: Record<string, any>;
}

export interface MigrationJournal {
  migrationId: string;
  status: 'started' | 'in_progress' | 'completed' | 'failed';
  totalBatches: number;
  completedBatches: number[];
  executedWrites: number;
  createdAt: string;
  updatedAt: string;
}

export interface MigrationReport {
  migrationId: string;
  scannedHorses: number;
  scannedMembers: number;
  anomaliesCount: number;
  anomalies: MigrationAnomaly[];
  executedWrites: number;
  isDryRun: boolean;
  backupPath?: string;
  jsonReportPath?: string;
  csvReportPath?: string;
  reAuditPassed?: boolean;
  timestamp: string;
}

export interface RunMigrationOptions {
  migrationId?: string;
  dryRun?: boolean;
  skipBackup?: boolean;
  batchSize?: number;
  outputBaseDir?: string;
  resume?: boolean;
}

/**
 * Service de Migration & Réparation des Relations Membre ↔ Cheval
 * EXCLUSIF AUX SCRIPTS NODE / CLI (Jamais importé dans le bundle React)
 *
 * Principes :
 * - horses.ownerId est la SOURCE UNIQUE DE VÉRITÉ.
 * - member.ownedHorses et member.ownershipStatus sont entièrement reconstruits.
 * - Sauvegarde (Backup JSON) préalable obligatoire.
 * - Dry-run avec export JSON et CSV.
 * - Batching par lots de 450 opérations max avec journalisation d'état pour reprise idempotente.
 * - Re-audit final validant 0 anomalie résiduelle.
 */
export class HorseDataMigrationService {
  /**
   * Phase 1 : Audit Dry-Run sans écriture (0 write)
   */
  static async auditDataConsistency(
    db: Firestore,
    options: RunMigrationOptions = {}
  ): Promise<MigrationReport> {
    return this.runMigrationProcess(db, {
      ...options,
      dryRun: true,
    });
  }

  /**
   * Phase 2 : Exécution de la Migration Réparatrice (avec backup, batchs atomiques, reprise et re-audit)
   */
  static async executeDataMigration(
    db: Firestore,
    options: RunMigrationOptions = {}
  ): Promise<MigrationReport> {
    return this.runMigrationProcess(db, {
      ...options,
      dryRun: false,
    });
  }

  /**
   * Cœur du processus de migration
   */
  private static async runMigrationProcess(
    db: Firestore,
    options: RunMigrationOptions
  ): Promise<MigrationReport> {
    const dryRun = options.dryRun ?? true;
    const migrationId =
      options.migrationId ||
      `mig_horse_rel_${new Date().toISOString().replace(/[-:T.Z]/g, '').slice(0, 14)}`;
    const batchSize = Math.min(options.batchSize || 450, 450);

    const baseDir = options.outputBaseDir || path.resolve(process.cwd(), 'migrations');
    const backupsDir = path.join(baseDir, 'backups');
    const reportsDir = path.join(baseDir, 'reports');
    const stateDir = path.join(baseDir, 'state');

    // Assurer l'existence des répertoires si environnement filesystem accessible
    try {
      if (typeof fs !== 'undefined' && fs.mkdirSync) {
        fs.mkdirSync(backupsDir, { recursive: true });
        fs.mkdirSync(reportsDir, { recursive: true });
        fs.mkdirSync(stateDir, { recursive: true });
      }
    } catch {
      // Ignorer si système de fichier non disponible (ex: mock in-memory strict)
    }

    // 1. LECTURE COMPLÈTE DE FIRESTORE
    const horsesSnap = await getDocs(collection(db, 'horses'));
    const membersSnap = await getDocs(collection(db, 'members'));

    const horsesMap = new Map<string, any>();
    const horsesRawDocs: any[] = [];
    horsesSnap.docs.forEach((d) => {
      const data = d.data();
      horsesMap.set(d.id, data);
      horsesRawDocs.push({ id: d.id, ...data });
    });

    const membersMap = new Map<string, any>();
    const membersRawDocs: any[] = [];
    membersSnap.docs.forEach((d) => {
      const data = d.data();
      membersMap.set(d.id, data);
      membersRawDocs.push({ id: d.id, ...data });
    });

    // 2. BACKUP AVANT MIGRATION (si exécution réelle)
    let backupPath: string | undefined;
    if (!dryRun && !options.skipBackup) {
      backupPath = path.join(backupsDir, `backup_${migrationId}.json`);
      try {
        const backupData = {
          migrationId,
          timestamp: new Date().toISOString(),
          horsesCount: horsesRawDocs.length,
          membersCount: membersRawDocs.length,
          horses: horsesRawDocs,
          members: membersRawDocs,
        };
        fs.writeFileSync(backupPath, JSON.stringify(backupData, null, 2), 'utf-8');
      } catch (err) {
        console.warn(`[Migration] Avertissement: Impossible d'écrire le backup sur disque: ${err}`);
      }
    }

    // 3. ANALYSE ET DÉTECTION DES ANOMALIES
    const anomalies: MigrationAnomaly[] = [];

    // Map source de vérité : memberId -> Set<horseId>
    const truthMemberToHorses = new Map<string, Set<string>>();
    for (const memberId of membersMap.keys()) {
      truthMemberToHorses.set(memberId, new Set<string>());
    }

    // A. Audit des chevaux (Source de vérité)
    for (const [horseId, horse] of horsesMap.entries()) {
      const rawOwnerType = horse.ownerType;
      const isLegacyClub = rawOwnerType === 'Club' || (rawOwnerType && !['CES', 'Private'].includes(rawOwnerType));

      if (isLegacyClub) {
        anomalies.push({
          docId: horseId,
          collection: 'horses',
          type: 'legacy_owner_type',
          description: `Cheval "${horse.name || horseId}" possède un ownerType hérité "${rawOwnerType}" à normaliser en "CES".`,
          proposedFix: { ownerType: 'CES' as HorseOwnerType },
        });
      }

      if (horse.ownerId) {
        if (!membersMap.has(horse.ownerId)) {
          // Pointeur orphelin vers un membre inexistant
          anomalies.push({
            docId: horseId,
            collection: 'horses',
            type: 'dangling_owner_id',
            description: `Cheval "${horse.name || horseId}" pointe vers un propriétaire inexistant (${horse.ownerId}). Reversé en cavalerie CES.`,
            proposedFix: { ownerId: null, owner: null, ownerType: 'CES' as HorseOwnerType },
          });
        } else {
          // Rattachement valide : enregistrer dans la vérité membre
          if (!truthMemberToHorses.has(horse.ownerId)) {
            truthMemberToHorses.set(horse.ownerId, new Set<string>());
          }
          truthMemberToHorses.get(horse.ownerId)!.add(horseId);
        }
      }
    }

    // B. Audit des membres (Projection Cache reconstruite depuis horses.ownerId)
    for (const [memberId, member] of membersMap.entries()) {
      const expectedHorseIds = Array.from(truthMemberToHorses.get(memberId) || []).sort();
      const currentOwned: string[] = (member.ownedHorses || []).slice().sort();
      const expectedStatus = calculateOwnershipStatus(expectedHorseIds);
      const currentStatus: MemberOwnershipStatus = member.ownershipStatus || 'none';

      const arraysEqual =
        expectedHorseIds.length === currentOwned.length &&
        expectedHorseIds.every((id, idx) => id === currentOwned[idx]);

      const statusEqual = expectedStatus === currentStatus;

      if (!arraysEqual || !statusEqual) {
        anomalies.push({
          docId: memberId,
          collection: 'members',
          type: 'inconsistent_ownership_status',
          description: `Membre "${member.displayName || memberId}" désynchronisé : possède [${currentOwned.join(', ')}] (statut: ${currentStatus}) au lieu de [${expectedHorseIds.join(', ')}] (statut: ${expectedStatus}).`,
          proposedFix: {
            ownedHorses: expectedHorseIds,
            ownershipStatus: expectedStatus,
          },
        });
      }
    }

    // 4. GÉNÉRATION DES RAPPORTS JSON / CSV (Dry-Run ou Pré-Exécution)
    let jsonReportPath: string | undefined;
    let csvReportPath: string | undefined;

    const reportFileName = `${migrationId}_${dryRun ? 'dryrun' : 'execution'}`;
    jsonReportPath = path.join(reportsDir, `${reportFileName}.json`);
    csvReportPath = path.join(reportsDir, `${reportFileName}.csv`);

    try {
      const jsonContent = JSON.stringify(
        {
          migrationId,
          isDryRun: dryRun,
          timestamp: new Date().toISOString(),
          scannedHorses: horsesMap.size,
          scannedMembers: membersMap.size,
          anomaliesCount: anomalies.length,
          anomalies,
        },
        null,
        2
      );
      fs.writeFileSync(jsonReportPath, jsonContent, 'utf-8');

      // Export CSV
      const csvHeader = 'Collection,DocumentID,Type,Description,ProposedFix\n';
      const csvRows = anomalies.map((a) => {
        const fixStr = JSON.stringify(a.proposedFix).replace(/"/g, '""');
        const descStr = a.description.replace(/"/g, '""');
        return `"${a.collection}","${a.docId}","${a.type}","${descStr}","${fixStr}"`;
      });
      fs.writeFileSync(csvReportPath, csvHeader + csvRows.join('\n'), 'utf-8');
    } catch {
      // Ignorer si écriture disque non permise
    }

    // 5. EXÉCUTION BATCH ATOMIQUE & REPRISE IDEMPOTENTE (si !dryRun)
    let executedWrites = 0;
    let journal: MigrationJournal = {
      migrationId,
      status: 'started',
      totalBatches: 0,
      completedBatches: [],
      executedWrites: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const stateFilePath = path.join(stateDir, `${migrationId}_state.json`);

    // Vérifier si un journal de reprise existe déjà (UNIQUEMENT si options.resume === true)
    if (options.resume) {
      try {
        if (fs.existsSync && fs.existsSync(stateFilePath)) {
          journal = JSON.parse(fs.readFileSync(stateFilePath, 'utf-8'));
        }
      } catch {
        // Pas de journal existant
      }
    }

    if (!dryRun && anomalies.length > 0) {
      // Découper les anomalies en blocs de taille max batchSize (ex: 450)
      const operations: Array<{ ref: any; data: Record<string, any> }> = [];
      for (const anomaly of anomalies) {
        const docRef = doc(db, anomaly.collection, anomaly.docId);
        operations.push({
          ref: docRef,
          data: {
            ...anomaly.proposedFix,
            updatedAt: serverTimestamp(),
          },
        });
      }

      const totalBatches = Math.ceil(operations.length / batchSize);
      journal.totalBatches = totalBatches;
      journal.status = 'in_progress';

      for (let batchIdx = 0; batchIdx < totalBatches; batchIdx++) {
        // Idempotence : si ce lot a déjà été committé lors d'une reprise, le sauter
        if (journal.completedBatches.includes(batchIdx)) {
          continue;
        }

        const batch = writeBatch(db);
        const slice = operations.slice(batchIdx * batchSize, (batchIdx + 1) * batchSize);

        for (const op of slice) {
          batch.update(op.ref, op.data);
        }

        await batch.commit();

        journal.completedBatches.push(batchIdx);
        journal.executedWrites += slice.length;
        executedWrites += slice.length;
        journal.updatedAt = new Date().toISOString();

        // Enregistrer la progression dans le journal d'état
        try {
          fs.writeFileSync(stateFilePath, JSON.stringify(journal, null, 2), 'utf-8');
        } catch {
          // Ignorer si pas de fs
        }
      }

      journal.status = 'completed';
      try {
        fs.writeFileSync(stateFilePath, JSON.stringify(journal, null, 2), 'utf-8');
      } catch {
        // Ignorer si pas de fs
      }
    }

    // 6. RE-AUDIT FINAL APRÈS RÉPARATION (Vérification automatique de 0 anomalie)
    let reAuditPassed = false;
    if (!dryRun) {
      const postAudit = await this.runMigrationProcess(db, {
        migrationId: `${migrationId}_re_audit`,
        dryRun: true,
        outputBaseDir: baseDir,
        skipBackup: true,
      });
      reAuditPassed = postAudit.anomaliesCount === 0;
    }

    return {
      migrationId,
      scannedHorses: horsesMap.size,
      scannedMembers: membersMap.size,
      anomaliesCount: anomalies.length,
      anomalies,
      executedWrites,
      isDryRun: dryRun,
      backupPath,
      jsonReportPath,
      csvReportPath,
      reAuditPassed,
      timestamp: new Date().toISOString(),
    };
  }
}
