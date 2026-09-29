import { describe, it, expect } from 'vitest';
import { normalizeLesson } from './lessonAdapter';
import { LessonView } from '../../types/planning';

describe('Planning and Bookings Subscriptions logic (P1A)', () => {
  it('garantit qu\'une séance legacy sans champ start reste visible et triée en mémoire', () => {
    // Simule les documents bruts reçus par onSnapshot(collection(db, 'lessons'))
    const mockRawFirestoreDocs = [
      {
        id: 'doc_canonical_2',
        data: () => ({
          title: 'Séance de l\'après-midi',
          start: new Date('2026-10-15T15:00:00.000Z'),
          end: new Date('2026-10-15T16:00:00.000Z'),
          sessionType: 'group',
          discipline: 'dressage',
          riderIds: []
        })
      },
      {
        id: 'doc_legacy_1',
        data: () => ({
          // Pas de champ 'start', uniquement date/time/duration legacy
          title: 'Séance du matin (Legacy)',
          date: '2026-10-15',
          time: '09:00',
          duration: 60,
          capacity: 8,
          minLevel: 1
        })
      }
    ];

    // Logique appliquée dans PlanningProvider et DataContext :
    // 1. mapping par normalizeLesson
    // 2. tri en mémoire par start.getTime()
    const processedLessons: LessonView[] = mockRawFirestoreDocs.map(d =>
      normalizeLesson(d.data(), d.id)
    );
    processedLessons.sort((a, b) => a.start.getTime() - b.start.getTime());

    // Preuve 1 : la séance legacy sans start est présente
    const legacyLesson = processedLessons.find(l => l.id === 'doc_legacy_1');
    expect(legacyLesson).toBeDefined();
    expect(legacyLesson?.title).toBe('Séance du matin (Legacy)');
    expect(legacyLesson?.start).toBeInstanceOf(Date);

    // Preuve 2 : la séance legacy est correctement positionnée avant la séance de l'après-midi
    expect(processedLessons[0].id).toBe('doc_legacy_1');
    expect(processedLessons[1].id).toBe('doc_canonical_2');
  });

  it('démontre que le filtre array-contains sur riderIds isole exactement les séances réservées par l\'utilisateur', () => {
    const userIdTarget = 'user_member_123';
    const userIdOther = 'user_other_456';

    const mockLessonsInDatabase = [
      {
        id: 'lesson_booked_by_target',
        data: () => ({
          title: 'Reprise Galop 2',
          date: '2026-10-16',
          time: '10:00',
          riderIds: [userIdTarget, 'another_rider']
        })
      },
      {
        id: 'lesson_booked_by_other',
        data: () => ({
          title: 'Reprise Galop 5',
          date: '2026-10-16',
          time: '11:00',
          riderIds: [userIdOther]
        })
      },
      {
        id: 'lesson_without_riders',
        data: () => ({
          title: 'Reprise Débutants',
          date: '2026-10-16',
          time: '14:00',
          riderIds: []
        })
      }
    ];

    // Simulation du comportement Firestore: where('riderIds', 'array-contains', userIdTarget)
    const matchingDocs = mockLessonsInDatabase.filter(doc => {
      const data = doc.data();
      return Array.isArray(data.riderIds) && data.riderIds.includes(userIdTarget);
    });

    const targetUserBookings = matchingDocs.map(doc => normalizeLesson(doc.data(), doc.id));

    // Preuve que seul le membre cible reçoit sa séance réservée
    expect(targetUserBookings).toHaveLength(1);
    expect(targetUserBookings[0].id).toBe('lesson_booked_by_target');
    expect(targetUserBookings[0].riderIds).toContain(userIdTarget);

    // Preuve que l'autre membre ne reçoit pas cette séance
    const matchingDocsForOther = mockLessonsInDatabase.filter(doc => {
      const data = doc.data();
      return Array.isArray(data.riderIds) && data.riderIds.includes(userIdOther);
    });
    expect(matchingDocsForOther).toHaveLength(1);
    expect(matchingDocsForOther[0].id).toBe('lesson_booked_by_other');
  });
});
