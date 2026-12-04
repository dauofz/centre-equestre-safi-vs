import { describe, it, expect } from 'vitest';
import {
  mapSessionType,
  mapDiscipline,
  mapFormDataToLessonWriteInput,
  mapLessonToFormData,
} from './lessonFormMapper';
import { casablancaCivilToUTC, utcToCasablancaCivil } from './timezone';

describe('lessonFormMapper - Tests unitaires de mapping et d’intégrité canonique', () => {

  describe('1. Normalisation sessionType', () => {
    it('mappe correctement les valeurs legacy et UI vers SessionType canonique', () => {
      expect(mapSessionType('club')).toBe('group');
      expect(mapSessionType('lesson')).toBe('group');
      expect(mapSessionType('collective')).toBe('group');
      expect(mapSessionType('group')).toBe('group');
      expect(mapSessionType('private')).toBe('private');
      expect(mapSessionType('particulier')).toBe('private');
      expect(mapSessionType('event')).toBe('event');
      expect(mapSessionType('competition')).toBe('event');
      expect(mapSessionType('stage')).toBe('stage');
      expect(mapSessionType(undefined)).toBe('group');
      expect(mapSessionType('')).toBe('group');
      expect(mapSessionType('inconnu')).toBe('group');
    });
  });

  describe('2. Normalisation discipline', () => {
    it('mappe correctement les valeurs legacy et UI vers Discipline canonique', () => {
      expect(mapDiscipline('Jumping')).toBe('cso');
      expect(mapDiscipline('jumping')).toBe('cso');
      expect(mapDiscipline('cso')).toBe('cso');
      expect(mapDiscipline('saut')).toBe('cso');
      expect(mapDiscipline('obstacle')).toBe('cso');

      expect(mapDiscipline('Dressage')).toBe('dressage');
      expect(mapDiscipline('dressage')).toBe('dressage');

      expect(mapDiscipline('Cross')).toBe('cross');
      expect(mapDiscipline('cross-country')).toBe('cross');

      expect(mapDiscipline('Voltige')).toBe('voltige');
      expect(mapDiscipline('voltige')).toBe('voltige');

      expect(mapDiscipline('Pony')).toBe('baby_poney');
      expect(mapDiscipline('poney')).toBe('baby_poney');
      expect(mapDiscipline('baby_poney')).toBe('baby_poney');
      expect(mapDiscipline('baby-poney')).toBe('baby_poney');

      expect(mapDiscipline('Walk')).toBe('promenade');
      expect(mapDiscipline('balade')).toBe('promenade');
      expect(mapDiscipline('promenade')).toBe('promenade');

      expect(mapDiscipline('Theory')).toBe('theory');
      expect(mapDiscipline('theorie')).toBe('theory');
      expect(mapDiscipline('hippologie')).toBe('theory');

      // Fallback sur lessonType si discipline vide
      expect(mapDiscipline('', 'Jumping')).toBe('cso');
      expect(mapDiscipline(undefined, 'Walk')).toBe('promenade');
      expect(mapDiscipline(undefined, undefined)).toBe('dressage');
    });
  });

  describe('3. mapFormDataToLessonWriteInput (UI -> Canonique)', () => {
    it('produit un LessonWriteInput strict et exclut rigoureusement tous les champs interdits', () => {
      const uiFormData = {
        title: 'Cours CSO Compétition',
        description: 'Préparation au concours régional de Safi',
        type: 'lesson',
        discipline: 'Jumping',
        date: '2026-10-15',
        time: '15:30',
        duration: 90,
        capacity: 6,
        minLevel: 4,
        instructorUid: 'instructor_ahmed_123',
        arenaId: 'arena_olympic',
        // Champs interdits ou legacy qui pourraient traîner dans l’UI
        lessonType: 'Jumping',
        instructorName: 'Ahmed Alami',
        riderIds: ['rider_1', 'rider_2'],
        status: 'scheduled',
        extraField: 'should_not_leak',
      };

      const result = mapFormDataToLessonWriteInput(uiFormData);

      // 1. Types canoniques respectés
      expect(result.title).toBe('Cours CSO Compétition');
      expect(result.description).toBe('Préparation au concours régional de Safi');
      expect(result.sessionType).toBe('group');
      expect(result.discipline).toBe('cso');
      expect(result.maxRiders).toBe(6);
      expect(result.levelRequired).toBe(4);
      expect(result.instructorId).toBe('instructor_ahmed_123');
      expect(result.arenaId).toBe('arena_olympic');

      // 2. Conversion Casablanca -> UTC
      expect(result.start instanceof Date).toBe(true);
      expect(result.end instanceof Date).toBe(true);
      const expectedStart = casablancaCivilToUTC('2026-10-15', '15:30');
      expect(result.start.toISOString()).toBe(expectedStart.toISOString());
      expect(result.end.getTime() - result.start.getTime()).toBe(90 * 60 * 1000);

      // 3. VÉRIFICATION ABSOLUE DES CHAMPS INTERDITS DANS LE PAYLOAD
      const forbiddenFields = [
        'lessonType',
        'date',
        'time',
        'duration',
        'capacity',
        'minLevel',
        'instructorUid',
        'instructorName',
        'riderIds',
        'status',
        'extraField',
      ];

      for (const field of forbiddenFields) {
        expect((result as any)[field]).toBeUndefined();
      }

      // 4. Liste exacte des clés autorisées
      const allowedKeys = [
        'title',
        'description',
        'sessionType',
        'discipline',
        'start',
        'end',
        'maxRiders',
        'levelRequired',
        'instructorId',
        'arenaId',
      ];
      for (const key of Object.keys(result)) {
        expect(allowedKeys).toContain(key);
      }
    });

    it('gère les valeurs par défaut pour les champs optionnels', () => {
      const minimalFormData = {
        title: 'Séance Simple',
        date: '2026-11-01',
        time: '10:00',
      };

      const result = mapFormDataToLessonWriteInput(minimalFormData);

      expect(result.title).toBe('Séance Simple');
      expect(result.sessionType).toBe('group');
      expect(result.discipline).toBe('dressage');
      expect(result.maxRiders).toBe(8);
      expect(result.levelRequired).toBe(0);
      expect(result.description).toBeUndefined();
      expect(result.instructorId).toBeUndefined();
      expect(result.arenaId).toBeUndefined();
      expect(result.end.getTime() - result.start.getTime()).toBe(60 * 60 * 1000); // 60 min par défaut
    });

    it('rejette un titre manquant ou vide', () => {
      expect(() =>
        mapFormDataToLessonWriteInput({
          title: '   ',
          date: '2026-10-15',
          time: '15:30',
        })
      ).toThrow(/titre/i);
    });

    it('rejette une date ou une heure manquante', () => {
      expect(() =>
        mapFormDataToLessonWriteInput({
          title: 'Séance Test',
          date: '2026-10-15',
        })
      ).toThrow(/date et heure/i);
    });

    it('rejette formellement une date ou heure civile inexistante sous Africa/Casablanca', () => {
      // 1. Date calendaire impossible
      expect(() =>
        mapFormDataToLessonWriteInput({
          title: 'Séance Date Impossible',
          date: '2026-02-31',
          time: '14:00',
        })
      ).toThrow(/invalide/i);

      // 2. Saut d'horloge au Maroc (passage UTC+0 vers UTC+1 le 2023-04-23 à 02:00 -> 03:00) : 02:30 n'existe pas
      expect(() =>
        mapFormDataToLessonWriteInput({
          title: 'Séance Saut Horloge Inexistante',
          date: '2023-04-23',
          time: '02:30',
        })
      ).toThrow(/inexistante ou invalide sous Africa\/Casablanca/i);
    });

    it('valide rigoureusement les assertions UTC ↔ Casablanca requises par timezone.ts (offsets été UTC+1 et Ramadan UTC+0)', () => {
      // Cas A : Heure standard marocaine (UTC+1, ex : 15 Juillet 2026)
      const inputSummer = {
        title: 'Séance Équestre Estivale',
        date: '2026-07-15',
        time: '15:30',
        duration: 90,
      };
      const writeInputSummer = mapFormDataToLessonWriteInput(inputSummer);
      // À 15:30 civil marocain (UTC+1), l'instant UTC réel est 14:30
      expect(writeInputSummer.start.toISOString()).toBe('2026-07-15T14:30:00.000Z');
      expect(writeInputSummer.end.toISOString()).toBe('2026-07-15T16:00:00.000Z');

      // Assertion inverse timezone.ts : UTC 14:30 -> Casablanca civil 15:30
      const civilSummer = utcToCasablancaCivil(writeInputSummer.start);
      expect(civilSummer.date).toBe('2026-07-15');
      expect(civilSummer.time).toBe('15:30');

      // Réhydratation form via mapper
      const rehydratedSummer = mapLessonToFormData({
        title: 'Séance Équestre Estivale',
        start: writeInputSummer.start,
        end: writeInputSummer.end,
      });
      expect(rehydratedSummer.date).toBe('2026-07-15');
      expect(rehydratedSummer.time).toBe('15:30');
      expect(rehydratedSummer.duration).toBe(90);

      // Cas B : Période de Ramadan (UTC+0, ex : 1 Mars 2026)
      const inputRamadan = {
        title: 'Séance Matinale Ramadan',
        date: '2026-03-01',
        time: '10:00',
        duration: 60,
      };
      const writeInputRamadan = mapFormDataToLessonWriteInput(inputRamadan);
      // À 10:00 civil marocain pendant le Ramadan (UTC+0), l'instant UTC réel est 10:00
      expect(writeInputRamadan.start.toISOString()).toBe('2026-03-01T10:00:00.000Z');
      expect(writeInputRamadan.end.toISOString()).toBe('2026-03-01T11:00:00.000Z');

      // Assertion inverse timezone.ts : UTC 10:00 -> Casablanca civil 10:00
      const civilRamadan = utcToCasablancaCivil(writeInputRamadan.start);
      expect(civilRamadan.date).toBe('2026-03-01');
      expect(civilRamadan.time).toBe('10:00');

      // Réhydratation form via mapper
      const rehydratedRamadan = mapLessonToFormData({
        title: 'Séance Matinale Ramadan',
        start: writeInputRamadan.start,
        end: writeInputRamadan.end,
      });
      expect(rehydratedRamadan.date).toBe('2026-03-01');
      expect(rehydratedRamadan.time).toBe('10:00');
      expect(rehydratedRamadan.duration).toBe(60);
    });

    it('rejette si end <= start', () => {
      const start = new Date('2026-10-15T15:00:00Z');
      const end = new Date('2026-10-15T14:00:00Z');
      expect(() =>
        mapFormDataToLessonWriteInput({
          title: 'Séance Invalide',
          start,
          end,
        })
      ).toThrow(/postérieure/i);
    });
  });

  describe('4. mapLessonToFormData (Réhydratation UI)', () => {
    it('reconstitue les champs locaux Casablanca pour un objet Lesson canonique', () => {
      // 15:30 heure civile de Casablanca le 2026-10-15
      const startUtc = casablancaCivilToUTC('2026-10-15', '15:30');
      const endUtc = new Date(startUtc.getTime() + 75 * 60 * 1000);

      const canonicalLesson = {
        id: 'lesson_777',
        title: 'Perfectionnement Saut',
        description: 'Obstacles 1m10',
        sessionType: 'group',
        discipline: 'cso',
        start: startUtc,
        end: endUtc,
        maxRiders: 6,
        riderIds: ['rider_1', 'rider_2'],
        levelRequired: 4,
        instructorId: 'inst_youssef',
        arenaId: 'carriere_a',
        status: 'scheduled',
      };

      const formData = mapLessonToFormData(canonicalLesson);

      expect(formData.id).toBe('lesson_777');
      expect(formData.title).toBe('Perfectionnement Saut');
      expect(formData.description).toBe('Obstacles 1m10');
      expect(formData.sessionType).toBe('group');
      expect(formData.type).toBe('group');
      expect(formData.discipline).toBe('cso');
      expect(formData.date).toBe('2026-10-15');
      expect(formData.time).toBe('15:30');
      expect(formData.duration).toBe(75);
      expect(formData.capacity).toBe(6);
      expect(formData.maxRiders).toBe(6);
      expect(formData.minLevel).toBe(4);
      expect(formData.levelRequired).toBe(4);
      expect(formData.instructorUid).toBe('inst_youssef');
      expect(formData.arenaId).toBe('carriere_a');
    });

    it('gère les Timestamps Firestore avec méthode toDate()', () => {
      const startUtc = casablancaCivilToUTC('2026-06-10', '09:00');
      const endUtc = new Date(startUtc.getTime() + 60 * 60 * 1000);

      const fakeTimestampStart = { toDate: () => startUtc };
      const fakeTimestampEnd = { toDate: () => endUtc };

      const lessonWithTimestamps = {
        id: 'lesson_ts_1',
        title: 'Balade Océan',
        sessionType: 'stage',
        discipline: 'promenade',
        start: fakeTimestampStart,
        end: fakeTimestampEnd,
        maxRiders: 10,
        levelRequired: 1,
      };

      const formData = mapLessonToFormData(lessonWithTimestamps);

      expect(formData.date).toBe('2026-06-10');
      expect(formData.time).toBe('09:00');
      expect(formData.duration).toBe(60);
      expect(formData.discipline).toBe('promenade');
      expect(formData.type).toBe('stage');
    });

    it('exclut formellement status, riderIds, cancellationReason, createdAt, updatedAt, instructorName, lessonType et préserve les champs légitimes', () => {
      const startUtc = casablancaCivilToUTC('2026-10-18', '14:00');
      const endUtc = new Date(startUtc.getTime() + 90 * 60 * 1000);

      const sourceWithProtectedAndLegacy = {
        id: 'lesson-1',
        title: 'Séance de test',
        description: 'Description de test',
        sessionType: 'group',
        discipline: 'cso',
        start: startUtc,
        end: endUtc,
        maxRiders: 6,
        levelRequired: 3,
        instructorId: 'inst_youssef',
        arenaId: 'arena_1',
        status: 'cancelled',
        riderIds: ['rider-1'],
        cancellationReason: 'Météo',
        createdAt: { seconds: 1 },
        updatedAt: { seconds: 2 },
        instructorName: 'Nom legacy',
        lessonType: 'Jumping',
        legacyField: 'legacy_value',
      };

      const formData = mapLessonToFormData(sourceWithProtectedAndLegacy);

      // 1. Exclusion stricte des champs protégés, d'état et legacy
      expect(formData.status).toBeUndefined();
      expect(formData.riderIds).toBeUndefined();
      expect(formData.cancellationReason).toBeUndefined();
      expect(formData.createdAt).toBeUndefined();
      expect(formData.updatedAt).toBeUndefined();
      expect(formData.instructorName).toBeUndefined();
      expect(formData.lessonType).toBeUndefined();
      expect(formData.legacyField).toBeUndefined();

      // 2. Vérification que les champs UI légitimes sont fidèlement réhydratés
      expect(formData.id).toBe('lesson-1');
      expect(formData.title).toBe('Séance de test');
      expect(formData.description).toBe('Description de test');
      expect(formData.sessionType).toBe('group');
      expect(formData.type).toBe('group');
      expect(formData.discipline).toBe('cso');
      expect(formData.date).toBe('2026-10-18');
      expect(formData.time).toBe('14:00');
      expect(formData.duration).toBe(90);
      expect(formData.capacity).toBe(6);
      expect(formData.maxRiders).toBe(6);
      expect(formData.minLevel).toBe(3);
      expect(formData.levelRequired).toBe(3);
      expect(formData.instructorUid).toBe('inst_youssef');
      expect(formData.instructorId).toBe('inst_youssef');
      expect(formData.arenaId).toBe('arena_1');
    });
  });
});
