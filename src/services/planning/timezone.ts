export const CASABLANCA_TIMEZONE = 'Africa/Casablanca';

export class InvalidCasablancaTimeError extends Error {
  constructor(message = "Heure inexistante ou invalide sous Africa/Casablanca : l'heure spécifiée n'existe pas dans le fuseau Africa/Casablanca (changement d'heure).") {
    super(message);
    this.name = 'InvalidCasablancaTimeError';
  }
}

interface WallClockParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

const dtfCasablanca = new Intl.DateTimeFormat('en-CA', {
  timeZone: CASABLANCA_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false
});

/**
 * Extrait les composantes civiles d'un Date dans le fuseau Africa/Casablanca.
 */
export function getCasablancaWallParts(date: Date): WallClockParts {
  const parts = dtfCasablanca.formatToParts(date);
  const map: Record<string, string> = {};
  for (const p of parts) {
    map[p.type] = p.value;
  }
  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    hour: Number(map.hour),
    minute: Number(map.minute),
    second: Number(map.second)
  };
}

/**
 * Convertit une date locale (YYYY-MM-DD) et une heure locale (HH:mm) dans Africa/Casablanca
 * vers un objet Date UTC absolu.
 *
 * Règle 1 : Si l'heure n'existe pas (transition d'heure vers l'avant), lève InvalidCasablancaTimeError.
 * Règle 2 : Si l'heure est ambiguë (recul d'heure), sélectionne de manière déterministe la première
 * occurrence chronologique.
 */
export function casablancaCivilToUTC(dateStr: string, timeStr: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    throw new Error(`Format de date invalide: "${dateStr}". Attendu: YYYY-MM-DD`);
  }
  if (!/^\d{2}:\d{2}$/.test(timeStr)) {
    throw new Error(`Format d'heure invalide: "${timeStr}". Attendu: HH:mm`);
  }

  const [year, month, day] = dateStr.split('-').map(Number);
  const [hour, minute] = timeStr.split(':').map(Number);

  if (month < 1 || month > 12 || day < 1 || day > 31 || hour < 0 || hour > 23 || minute < 0 || minute > 59) {
    throw new Error(`Valeurs de date/heure hors limites: ${dateStr} ${timeStr}`);
  }

  // Au Maroc (Africa/Casablanca), le décalage UTC historique/actuel est soit UTC+1 (standard), soit UTC+0 (Ramadan).
  // Candidat 1: offset +1 (UTC = local - 1h)
  // Candidat 2: offset +0 (UTC = local - 0h)
  const candidateOffsetsHours = [1, 0];
  const matchingCandidates: Date[] = [];

  for (const offset of candidateOffsetsHours) {
    const candidateUtc = new Date(Date.UTC(year, month - 1, day, hour - offset, minute, 0));
    const wall = getCasablancaWallParts(candidateUtc);
    if (
      wall.year === year &&
      wall.month === month &&
      wall.day === day &&
      wall.hour === hour &&
      wall.minute === minute
    ) {
      matchingCandidates.push(candidateUtc);
    }
  }

  if (matchingCandidates.length === 0) {
    throw new InvalidCasablancaTimeError();
  }

  // Tri chronologique croissant : la première occurrence est celle avec le timestamp le plus petit
  matchingCandidates.sort((a, b) => a.getTime() - b.getTime());
  return matchingCandidates[0];
}

export type CasablancaCivilTime = {
  date: string;
  time: string;
};

/**
 * Convertit une Date UTC en représentation civile Africa/Casablanca { date: 'YYYY-MM-DD', time: 'HH:mm' }
 * Contrat unique P1A-P1D : aucun dateStr/timeStr.
 */
export function utcToCasablancaCivil(date: Date): CasablancaCivilTime {
  const parts = getCasablancaWallParts(date);
  const pad = (n: number) => n.toString().padStart(2, '0');
  const dateStr = `${parts.year}-${pad(parts.month)}-${pad(parts.day)}`;
  const timeStr = `${pad(parts.hour)}:${pad(parts.minute)}`;
  return { date: dateStr, time: timeStr };
}

/**
 * Formate une Date dans le fuseau Africa/Casablanca
 */
export function formatCasablancaDateTime(
  date: Date,
  options: Intl.DateTimeFormatOptions = { dateStyle: 'short', timeStyle: 'short' }
): string {
  return new Intl.DateTimeFormat('fr-FR', {
    ...options,
    timeZone: CASABLANCA_TIMEZONE
  }).format(date);
}
