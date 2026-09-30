import {
  Firestore,
  doc,
  collection,
  runTransaction,
  serverTimestamp,
  deleteField,
} from 'firebase/firestore';
import { LessonWriteInput } from '../../types/planning';

export interface LessonDoc {
  id: string;
  title: string;
  description?: string;
  sessionType?: string;
  discipline?: string;
  lessonType?: string;
  start?: any;
  end?: any;
  maxRiders?: number;
  levelRequired?: number;
  instructorId?: string;
  arenaId?: string;
  status: 'scheduled' | 'cancelled';
  cancellationReason?: string;
  riderIds: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
  [key: string]: any;
}

export class PlanningService {
  /**
   * Enregistrement canonique d'une séance (création ou mise à jour).
   * - Création (!lessonId) : force status: 'scheduled', riderIds: [], createdAt & updatedAt
   * - Mise à jour (lessonId) : refuse si déjà annulée, préserve riderIds & createdAt,
   *   rafraîchit updatedAt, assainit les champs legacy.
   *
   * Retourne l'identifiant du document.
   */
  static async saveLesson(
    db: Firestore,
    lessonId: string | null | undefined,
    input: LessonWriteInput
  ): Promise<string> {
    if (!input) {
      throw new Error('Données de séance obligatoires');
    }
    if (!input.title || !input.title.trim()) {
      throw new Error('Le titre de la séance est obligatoire');
    }
    if (!input.start || isNaN(new Date(input.start).getTime())) {
      throw new Error('Date de début invalide');
    }
    if (!input.end || isNaN(new Date(input.end).getTime())) {
      throw new Error('Date de fin invalide');
    }
    if (new Date(input.end).getTime() <= new Date(input.start).getTime()) {
      throw new Error("L'heure de fin doit être strictement postérieure à l'heure de début");
    }

    const legacyKeys = [
      'legacyField',
      'date',
      'time',
      'duration',
      'capacity',
      'minLevel',
      'lessonType',
      'legacyStatus',
      'oldInstructor',
      'instructorUid',
      'instructorName',
    ];

    if (!lessonId) {
      // --- CRÉATION ---
      const lessonRef = doc(collection(db, 'lessons'));
      const newId = lessonRef.id;

      const payload: Record<string, any> = {
        title: input.title.trim(),
        sessionType: input.sessionType,
        discipline: input.discipline,
        start: input.start,
        end: input.end,
        maxRiders: input.maxRiders,
        levelRequired: input.levelRequired,
        status: 'scheduled',
        riderIds: [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      if (input.description !== undefined && input.description.trim()) {
        payload.description = input.description.trim();
      }
      if (input.instructorId !== undefined && input.instructorId.trim()) {
        payload.instructorId = input.instructorId.trim();
      }
      if (input.arenaId !== undefined && input.arenaId.trim()) {
        payload.arenaId = input.arenaId.trim();
      }

      await runTransaction(db, async (transaction) => {
        transaction.set(lessonRef, payload);
      });

      return newId;
    }

    // --- MISE À JOUR ---
    await runTransaction(db, async (transaction) => {
      const lessonRef = doc(db, 'lessons', lessonId);
      const snap = await transaction.get(lessonRef);
      if (!snap.exists()) {
        throw new Error(`Séance [${lessonId}] introuvable.`);
      }

      const current = snap.data();
      if (current.status === 'cancelled') {
        throw new Error(`Impossible de modifier la séance [${lessonId}] : elle a été annulée.`);
      }

      const fieldDeletions: Record<string, any> = {};
      for (const k of legacyKeys) {
        if (k in current) {
          fieldDeletions[k] = deleteField();
        }
      }

      const updatePayload: Record<string, any> = {
        title: input.title.trim(),
        sessionType: input.sessionType,
        discipline: input.discipline,
        start: input.start,
        end: input.end,
        maxRiders: input.maxRiders,
        levelRequired: input.levelRequired,
        // Invariants stricts :
        riderIds: current.riderIds ?? [],
        createdAt: current.createdAt,
        status: current.status ?? 'scheduled',
        updatedAt: serverTimestamp(),
        ...fieldDeletions,
      };

      if (input.description !== undefined) {
        if (input.description.trim()) {
          updatePayload.description = input.description.trim();
        } else {
          updatePayload.description = deleteField();
        }
      } else if (current.description !== undefined) {
        updatePayload.description = current.description;
      }

      if (input.instructorId !== undefined) {
        if (input.instructorId.trim()) {
          updatePayload.instructorId = input.instructorId.trim();
        } else {
          updatePayload.instructorId = deleteField();
        }
      } else if (current.instructorId) {
        updatePayload.instructorId = current.instructorId;
      }

      if (input.arenaId !== undefined) {
        if (input.arenaId.trim()) {
          updatePayload.arenaId = input.arenaId.trim();
        } else {
          updatePayload.arenaId = deleteField();
        }
      } else if (current.arenaId) {
        updatePayload.arenaId = current.arenaId;
      }

      transaction.set(lessonRef, updatePayload, { merge: true });
    });

    return lessonId;
  }

  /**
   * Annulation d'une séance de planning (Staff / Admin).
   * Transactionnelle :
   * - Motif obligatoire d'au moins 3 caractères
   * - riderIds strictement inchangé
   * - createdAt strictement inchangé
   * - updatedAt rafraîchi
   * - Champs legacy supprimés / assainis
   */
  static async cancelLesson(
    db: Firestore,
    lessonId: string,
    reason: string
  ): Promise<void> {
    if (!reason || typeof reason !== 'string' || reason.trim().length < 3) {
      throw new Error("Le motif d'annulation doit comporter au moins 3 caractères.");
    }

    await runTransaction(db, async (transaction) => {
      const lessonRef = doc(db, 'lessons', lessonId);
      const snap = await transaction.get(lessonRef);
      if (!snap.exists()) {
        throw new Error(`Séance [${lessonId}] introuvable.`);
      }

      const current = snap.data();

      if (current.status === 'cancelled') {
        throw new Error(
          `Impossible d'annuler la séance [${lessonId}] : elle a déjà été annulée.`
        );
      }

      // Détection et suppression atomique des champs legacy
      const legacyKeys = [
        'legacyField',
        'date',
        'time',
        'duration',
        'capacity',
        'minLevel',
        'lessonType',
        'legacyStatus',
        'oldInstructor',
        'instructorUid',
        'instructorName',
      ];
      const fieldDeletions: Record<string, any> = {};
      for (const k of legacyKeys) {
        if (k in current) {
          fieldDeletions[k] = deleteField();
        }
      }

      transaction.update(lessonRef, {
        status: 'cancelled',
        cancellationReason: reason.trim(),
        updatedAt: serverTimestamp(),
        // riderIds inchangé
        riderIds: current.riderIds ?? [],
        // createdAt inchangé
        createdAt: current.createdAt,
        ...fieldDeletions,
      });
    });
  }

  /**
   * Mise à jour d'une séance de planning (Staff / Admin).
   * Transactionnelle :
   * - Refuse toute mise à jour si la séance est déjà au statut 'cancelled'
   * - riderIds strictement inchangé
   * - createdAt strictement inchangé
   * - updatedAt rafraîchi
   * - Champs legacy supprimés / absents
   */
  static async updateLesson(
    db: Firestore,
    lessonId: string,
    updates: Record<string, any>
  ): Promise<void> {
    await runTransaction(db, async (transaction) => {
      const lessonRef = doc(db, 'lessons', lessonId);
      const snap = await transaction.get(lessonRef);
      if (!snap.exists()) {
        throw new Error(`Séance [${lessonId}] introuvable.`);
      }

      const current = snap.data();
      if (current.status === 'cancelled') {
        throw new Error(`Impossible de modifier la séance [${lessonId}] : elle a été annulée.`);
      }

      // Nettoyage des champs legacy transmis ou existants
      const sanitizedUpdates = { ...updates };
      const legacyKeys = [
        'legacyField',
        'date',
        'time',
        'duration',
        'capacity',
        'minLevel',
        'lessonType',
        'legacyStatus',
        'oldInstructor',
        'instructorUid',
        'instructorName',
      ];
      const fieldDeletions: Record<string, any> = {};
      for (const k of legacyKeys) {
        delete sanitizedUpdates[k];
        if (k in current) {
          fieldDeletions[k] = deleteField();
        }
      }

      // Protection stricte contre le contournement du cycle de vie et l'injection de champs protégés
      const protectedKeys = [
        'status',
        'riderIds',
        'createdAt',
        'updatedAt',
        'cancellationReason',
        'id',
      ];
      for (const k of protectedKeys) {
        delete sanitizedUpdates[k];
      }

      const updatePayload: Record<string, any> = {
        ...sanitizedUpdates,
        // Invariants stricts garantis :
        status: current.status ?? 'scheduled',
        riderIds: current.riderIds ?? [],
        createdAt: current.createdAt,
        updatedAt: serverTimestamp(),
        ...fieldDeletions,
      };

      if (current.cancellationReason !== undefined) {
        updatePayload.cancellationReason = current.cancellationReason;
      }

      transaction.update(lessonRef, updatePayload);
    });
  }
}
