import { describe, it, expect } from 'vitest';
import {
  casablancaCivilToUTC,
  utcToCasablancaCivil,
  formatCasablancaDateTime,
  InvalidCasablancaTimeError,
  CASABLANCA_TIMEZONE
} from './timezone';

describe('timezone - Africa/Casablanca conversion', () => {
  it('convertit correctement une heure civile standard (UTC+1)', () => {
    // 29 septembre 2026 : standard UTC+1 au Maroc
    const utcDate = casablancaCivilToUTC('2026-09-29', '14:30');
    // 14:30 UTC+1 correspond exactement à 13:30:00 UTC
    expect(utcDate.toISOString()).toBe('2026-09-29T13:30:00.000Z');
  });

  it('convertit correctement une heure civile en période de Ramadan (UTC+0)', () => {
    // Le 1er mars 2026 : le Maroc est en heure UTC+0 pour Ramadan
    const utcDate = casablancaCivilToUTC('2026-03-01', '10:00');
    // 10:00 UTC+0 correspond exactement à 10:00:00 UTC
    expect(utcDate.toISOString()).toBe('2026-03-01T10:00:00.000Z');
  });

  it('rejette explicitement une heure inexistante lors d\'un saut d\'heure vers l\'avant', () => {
    // Le 22 mars 2026 à 02:00 UTC, l'horloge passe de 02:00 à 03:00 (l'heure 02:30 n'existe pas)
    expect(() => {
      casablancaCivilToUTC('2026-03-22', '02:30');
    }).toThrow(InvalidCasablancaTimeError);
  });

  it('résout de manière déterministe une heure ambiguë sur la première occurrence chronologique', () => {
    // Le 15 février 2026, l'horloge recule d'une heure (02:00 - 03:00 existe en UTC+1 puis en UTC+0)
    // 02:30 (1ère occurrence, UTC+1) = 01:30 UTC
    // 02:30 (2ème occurrence, UTC+0) = 02:30 UTC
    const date = casablancaCivilToUTC('2026-02-15', '02:30');
    expect(date.toISOString()).toBe('2026-02-15T01:30:00.000Z');
  });

  it('effectue un aller-retour (round-trip) parfait entre civil et UTC', () => {
    const originalDateStr = '2026-10-15';
    const originalTimeStr = '16:45';

    const utc = casablancaCivilToUTC(originalDateStr, originalTimeStr);
    const civil = utcToCasablancaCivil(utc);

    expect(civil.dateStr).toBe(originalDateStr);
    expect(civil.timeStr).toBe(originalTimeStr);
  });

  it('formate une date UTC dans le fuseau Africa/Casablanca indépendamment du système hôte', () => {
    const utc = new Date('2026-09-29T13:00:00.000Z');
    const formatted = formatCasablancaDateTime(utc, {
      timeZone: CASABLANCA_TIMEZONE,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
    expect(formatted).toBe('14:00');
  });

  it('rejette les formats de date ou heure mal formés', () => {
    expect(() => casablancaCivilToUTC('2026/09/29', '14:00')).toThrow(/Format de date invalide/);
    expect(() => casablancaCivilToUTC('2026-09-29', '14h00')).toThrow(/Format d'heure invalide/);
    expect(() => casablancaCivilToUTC('2026-13-01', '14:00')).toThrow(/hors limites/);
  });
});
