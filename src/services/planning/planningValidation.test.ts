import { describe, it, expect } from 'vitest';
import {
  validateLessonWriteInput,
  sanitizeLessonWriteInput,
  validateCancellationReason,
} from './planningValidation';
import { LessonWriteInput } from '../../types/planning';

describe('planningValidation (P1B Pure Functions)', () => {
  const validBaseInput: LessonWriteInput = {
    title: 'Cours CSO Débutant',
    description: 'Initiation aux barres au sol',
    sessionType: 'group',
    discipline: 'cso',
    start: new Date('2026-10-25T10:00:00.000Z'),
    end: new Date('2026-10-25T11:00:00.000Z'),
    maxRiders: 6,
    levelRequired: 1,
    instructorId: 'inst_123',
    arenaId: 'carriere_honneur',
  };

  describe('1. validateLessonWriteInput', () => {
    it('valide et nettoie une entrée valide', () => {
      const input = {
        ...validBaseInput,
        title: '   Séance Dressage Perfectionnement   ',
        description: '   Travail sur les transitions   ',
        instructorId: '  inst_456  ',
        arenaId: '  manege_couvert  ',
      };

      const result = validateLessonWriteInput(input);
      expect(result.title).toBe('Séance Dressage Perfectionnement');
      expect(result.description).toBe('Travail sur les transitions');
      expect(result.instructorId).toBe('inst_456');
      expect(result.arenaId).toBe('manege_couvert');
      expect(result.maxRiders).toBe(6);
      expect(result.levelRequired).toBe(1);
    });

    it('rejette les entrées non-objets ou null', () => {
      expect(() => validateLessonWriteInput(null)).toThrow('Données de séance invalides');
      expect(() => validateLessonWriteInput(undefined)).toThrow('Données de séance invalides');
      expect(() => validateLessonWriteInput([])).toThrow('Données de séance invalides');
      expect(() => validateLessonWriteInput('string')).toThrow('Données de séance invalides');
      expect(() => validateLessonWriteInput(123)).toThrow('Données de séance invalides');
    });

    it('valide la longueur du titre', () => {
      expect(() =>
        validateLessonWriteInput({ ...validBaseInput, title: ' ' })
      ).toThrow('Le titre est obligatoire et doit comporter au moins 2 caractères.');

      expect(() =>
        validateLessonWriteInput({ ...validBaseInput, title: 'A' })
      ).toThrow('Le titre est obligatoire et doit comporter au moins 2 caractères.');

      expect(() =>
        validateLessonWriteInput({ ...validBaseInput, title: 'a'.repeat(101) })
      ).toThrow('Le titre ne peut pas dépasser 100 caractères.');
    });

    it('valide le type de session', () => {
      expect(() =>
        validateLessonWriteInput({ ...validBaseInput, sessionType: 'invalid_type' })
      ).toThrow('Type de session invalide');
    });

    it('valide la discipline', () => {
      expect(() =>
        validateLessonWriteInput({ ...validBaseInput, discipline: 'polo' })
      ).toThrow('Discipline invalide');
    });

    it('valide que start et end sont des Date valides', () => {
      expect(() =>
        validateLessonWriteInput({ ...validBaseInput, start: '2026-10-25' })
      ).toThrow('start) doit être un objet Date valide');

      expect(() =>
        validateLessonWriteInput({ ...validBaseInput, start: new Date('invalid') })
      ).toThrow('start) doit être un objet Date valide');

      expect(() =>
        validateLessonWriteInput({ ...validBaseInput, end: null })
      ).toThrow('end) doit être un objet Date valide');
    });

    it('rejette si end <= start', () => {
      expect(() =>
        validateLessonWriteInput({
          ...validBaseInput,
          start: new Date('2026-10-25T10:00:00Z'),
          end: new Date('2026-10-25T10:00:00Z'),
        })
      ).toThrow('La date/heure de fin doit être strictement postérieure');

      expect(() =>
        validateLessonWriteInput({
          ...validBaseInput,
          start: new Date('2026-10-25T11:00:00Z'),
          end: new Date('2026-10-25T10:00:00Z'),
        })
      ).toThrow('La date/heure de fin doit être strictement postérieure');
    });

    it('valide la durée minimale (15 min) et maximale (8 heures)', () => {
      expect(() =>
        validateLessonWriteInput({
          ...validBaseInput,
          start: new Date('2026-10-25T10:00:00Z'),
          end: new Date('2026-10-25T10:10:00Z'), // 10 minutes
        })
      ).toThrow('durée d\'une séance doit être d\'au moins 15 minutes.');

      expect(() =>
        validateLessonWriteInput({
          ...validBaseInput,
          start: new Date('2026-10-25T08:00:00Z'),
          end: new Date('2026-10-25T17:00:00Z'), // 9 heures
        })
      ).toThrow('ne peut pas dépasser 8 heures');
    });

    it('valide la capacité maxRiders (entier positif, max 50)', () => {
      expect(() =>
        validateLessonWriteInput({ ...validBaseInput, maxRiders: 0 })
      ).toThrow('doit être un entier strictement positif');

      expect(() =>
        validateLessonWriteInput({ ...validBaseInput, maxRiders: -2 })
      ).toThrow('doit être un entier strictement positif');

      expect(() =>
        validateLessonWriteInput({ ...validBaseInput, maxRiders: 4.5 })
      ).toThrow('doit être un entier strictement positif');

      expect(() =>
        validateLessonWriteInput({ ...validBaseInput, maxRiders: 51 })
      ).toThrow('ne peut pas dépasser 50 cavaliers');
    });

    it('valide le niveau requis levelRequired (entier entre 0 et 7)', () => {
      expect(() =>
        validateLessonWriteInput({ ...validBaseInput, levelRequired: -1 })
      ).toThrow('doit être un entier entre 0 et 7 inclus');

      expect(() =>
        validateLessonWriteInput({ ...validBaseInput, levelRequired: 8 })
      ).toThrow('doit être un entier entre 0 et 7 inclus');

      expect(() =>
        validateLessonWriteInput({ ...validBaseInput, levelRequired: 1.5 })
      ).toThrow('doit être un entier entre 0 et 7 inclus');
    });

    it('gère correctement les champs optionnels vides ou avec espaces', () => {
      const result = validateLessonWriteInput({
        ...validBaseInput,
        description: '   ',
        instructorId: '   ',
        arenaId: '   ',
      });

      expect(result.description).toBeUndefined();
      expect(result.instructorId).toBeUndefined();
      expect(result.arenaId).toBeUndefined();
    });
  });

  describe('2. sanitizeLessonWriteInput', () => {
    it('applique la whitelist et élimine strictement les champs intrus ou legacy', () => {
      const dirtyInput: any = {
        ...validBaseInput,
        // Champs interdits ou legacy
        status: 'cancelled',
        riderIds: ['hacker_1', 'hacker_2'],
        id: 'fake_id',
        createdAt: new Date(),
        updatedAt: new Date(),
        lessonType: 'group_legacy',
        capacity: 12,
        level: 3,
        date: '2026-10-25',
        time: '10:00',
        duration: 60,
        type: 'course',
      };

      const sanitized = sanitizeLessonWriteInput(dirtyInput);

      expect(sanitized.title).toBe(validBaseInput.title);
      expect(sanitized.sessionType).toBe(validBaseInput.sessionType);
      expect(sanitized.discipline).toBe(validBaseInput.discipline);
      expect(sanitized.maxRiders).toBe(validBaseInput.maxRiders);
      expect(sanitized.levelRequired).toBe(validBaseInput.levelRequired);

      // Vérification que les champs parasites ont été complètement exclus
      expect((sanitized as any).status).toBeUndefined();
      expect((sanitized as any).riderIds).toBeUndefined();
      expect((sanitized as any).id).toBeUndefined();
      expect((sanitized as any).createdAt).toBeUndefined();
      expect((sanitized as any).updatedAt).toBeUndefined();
      expect((sanitized as any).lessonType).toBeUndefined();
      expect((sanitized as any).capacity).toBeUndefined();
      expect((sanitized as any).level).toBeUndefined();
      expect((sanitized as any).date).toBeUndefined();
      expect((sanitized as any).time).toBeUndefined();
      expect((sanitized as any).duration).toBeUndefined();
      expect((sanitized as any).type).toBeUndefined();
    });
  });

  describe('3. validateCancellationReason', () => {
    it('valide et nettoie un motif correct', () => {
      expect(validateCancellationReason('  Intempéries - Carrière impraticable  ')).toBe(
        'Intempéries - Carrière impraticable'
      );
    });

    it('rejette les motifs invalides, vides ou trop courts', () => {
      expect(() => validateCancellationReason(null)).toThrow('Le motif d\'annulation est obligatoire');
      expect(() => validateCancellationReason(undefined)).toThrow('Le motif d\'annulation est obligatoire');
      expect(() => validateCancellationReason(123)).toThrow('Le motif d\'annulation est obligatoire');
      expect(() => validateCancellationReason('   ')).toThrow('au moins 3 caractères');
      expect(() => validateCancellationReason('AB')).toThrow('au moins 3 caractères');
      expect(() => validateCancellationReason('a'.repeat(301))).toThrow('ne peut pas dépasser 300 caractères');
    });
  });
});
