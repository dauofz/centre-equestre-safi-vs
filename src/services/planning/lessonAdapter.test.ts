import { describe, it, expect } from 'vitest';
import { normalizeLesson } from './lessonAdapter';
import { casablancaCivilToUTC } from './timezone';

describe('lessonAdapter - normalizeLesson', () => {
  it('normalise avec succès un document legacy sans champ start/end', () => {
    const rawLegacy = {
      title: 'Cours Saut d\'Obstacles',
      type: 'lesson',
      lessonType: 'Jumping',
      date: '2026-10-10',
      time: '15:00',
      duration: 45,
      capacity: 6,
      minLevel: 3,
      instructorUid: 'instructor_123'
    };

    const normalized = normalizeLesson(rawLegacy, 'lesson_legacy_1');

    expect(normalized.id).toBe('lesson_legacy_1');
    expect(normalized.title).toBe('Cours Saut d\'Obstacles');
    expect(normalized.sessionType).toBe('group');
    expect(normalized.discipline).toBe('cso');
    expect(normalized.status).toBe('scheduled');
    expect(normalized.maxRiders).toBe(6);
    expect(normalized.capacity).toBe(6);
    expect(normalized.levelRequired).toBe(3);
    expect(normalized.instructorId).toBe('instructor_123');
    expect(normalized.riderIds).toEqual([]);

    // Vérification du calcul start et end
    const expectedStart = casablancaCivilToUTC('2026-10-10', '15:00');
    expect(normalized.start.getTime()).toBe(expectedStart.getTime());
    expect(normalized.end.getTime()).toBe(expectedStart.getTime() + 45 * 60000);
  });

  it('préserve un document canonique déjà conforme', () => {
    const start = new Date('2026-11-01T10:00:00.000Z');
    const end = new Date('2026-11-01T11:00:00.000Z');
    const rawCanonical = {
      title: 'Dressage Avancé',
      description: 'Travail au galop et appuyers',
      sessionType: 'group',
      discipline: 'dressage',
      status: 'scheduled',
      start,
      end,
      maxRiders: 5,
      riderIds: ['rider_1', 'rider_2'],
      levelRequired: 4,
      instructorId: 'inst_1',
      arenaId: 'carriere_honneur'
    };

    const normalized = normalizeLesson(rawCanonical, 'lesson_can_1');

    expect(normalized.id).toBe('lesson_can_1');
    expect(normalized.title).toBe('Dressage Avancé');
    expect(normalized.description).toBe('Travail au galop et appuyers');
    expect(normalized.sessionType).toBe('group');
    expect(normalized.discipline).toBe('dressage');
    expect(normalized.status).toBe('scheduled');
    expect(normalized.maxRiders).toBe(5);
    expect(normalized.riderIds).toEqual(['rider_1', 'rider_2']);
    expect(normalized.levelRequired).toBe(4);
    expect(normalized.instructorId).toBe('inst_1');
    expect(normalized.arenaId).toBe('carriere_honneur');
    expect(normalized.start.getTime()).toBe(start.getTime());
    expect(normalized.end.getTime()).toBe(end.getTime());
  });

  it('gère défensivement une entrée inconnue, nulle ou corrompue', () => {
    const normalizedNull = normalizeLesson(null, 'null_doc');
    expect(normalizedNull.id).toBe('null_doc');
    expect(normalizedNull.title).toBe('Séance');
    expect(normalizedNull.riderIds).toEqual([]);
    expect(normalizedNull.maxRiders).toBe(8);
    expect(normalizedNull.levelRequired).toBe(0);
    expect(normalizedNull.sessionType).toBe('group');
    expect(normalizedNull.discipline).toBe('dressage');
    expect(normalizedNull.status).toBe('scheduled');
    expect(normalizedNull.start).toBeInstanceOf(Date);
    expect(normalizedNull.end).toBeInstanceOf(Date);

    const normalizedMalformed = normalizeLesson({
      title: '   ',
      capacity: -5,
      minLevel: 'expert',
      riderIds: 'pas un tableau'
    }, 'malformed_doc');

    expect(normalizedMalformed.title).toBe('Séance');
    expect(normalizedMalformed.maxRiders).toBe(8);
    expect(normalizedMalformed.levelRequired).toBe(0);
    expect(normalizedMalformed.riderIds).toEqual([]);
  });

  it('gère correctement les statuts canoniques et effectue un fallback défensif vers scheduled', () => {
    const fallbackStatus = normalizeLesson({ status: 'other_unknown' }, 'l_unknown');
    expect(fallbackStatus.status).toBe('scheduled');

    const cancelled = normalizeLesson({
      status: 'cancelled',
      cancellationReason: 'Intempéries'
    }, 'l_cancelled');
    expect(cancelled.status).toBe('cancelled');
    expect(cancelled.cancellationReason).toBe('Intempéries');
  });

  it('garantit un tri chronologique correct même pour des séances legacy sans champ start initial', () => {
    // Séance 1: legacy 14:00
    const rawLegacyEarly = {
      title: 'Séance 14h',
      date: '2026-10-10',
      time: '14:00',
      duration: 60
    };
    // Séance 2: legacy 16:00
    const rawLegacyLate = {
      title: 'Séance 16h',
      date: '2026-10-10',
      time: '16:00',
      duration: 60
    };
    // Séance 3: canonique 15:00
    const canonicalMid = {
      title: 'Séance 15h',
      start: casablancaCivilToUTC('2026-10-10', '15:00'),
      end: casablancaCivilToUTC('2026-10-10', '16:00')
    };

    const lessons = [
      normalizeLesson(rawLegacyLate, 'late'),
      normalizeLesson(rawLegacyEarly, 'early'),
      normalizeLesson(canonicalMid, 'mid')
    ];

    lessons.sort((a, b) => a.start.getTime() - b.start.getTime());

    expect(lessons.map(l => l.id)).toEqual(['early', 'mid', 'late']);
  });
});
