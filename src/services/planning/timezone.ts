/**
 * Module officiel Timezone Africa/Casablanca (P1A)
 * Fournit la conversion bidirectionnelle exacte entre l'heure civile marocaine
 * et les instants UTC Date JavaScript.
 */

/**
 * Convertit une date et une heure civiles sous le fuseau 'Africa/Casablanca'
 * en un objet Date JavaScript représentant l'instant UTC exact.
 * * Rejette formellement les dates invalides et les heures inexistantes (sauts d'horloge).
 */
export function casablancaCivilToUTC(dateStr: string, timeStr: string): Date {
  if (!dateStr || !timeStr) {
    throw new Error('Date et heure civiles obligatoires');
  }

  const [yearStr, monthStr, dayStr] = dateStr.split('-');
  const [hourStr, minStr] = timeStr.split(':');

  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10);
  const day = parseInt(dayStr, 10);
  const hour = parseInt(hourStr, 10);
  const minute = parseInt(minStr, 10);

  if (
    isNaN(year) || isNaN(month) || isNaN(day) ||
    isNaN(hour) || isNaN(minute) ||
    month < 1 || month > 12 || day < 1 || day > 31 ||
    hour < 0 || hour > 23 || minute < 0 || minute > 59
  ) {
    throw new Error(`Date ou heure civile invalide : ${dateStr} ${timeStr}`);
  }

  // Instant candidat UTC de base
  const candidateUtc = new Date(Date.UTC(year, month - 1, day, hour, minute, 0, 0));

  // Formateur sous le fuseau officiel marocain
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Africa/Casablanca',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hour12: false,
  });

  const parts = formatter.formatToParts(candidateUtc);
  const p: Record<string, number> = {};
  for (const part of parts) {
    if (part.type !== 'literal') {
      p[part.type] = parseInt(part.value, 10);
    }
  }

  const casaCivilHour = p.hour === 24 ? 0 : p.hour;
  const casaCivilTime = Date.UTC(p.year, p.month - 1, p.day, casaCivilHour, p.minute, p.second, 0);
  const offsetMs = casaCivilTime - candidateUtc.getTime();

  // Instant UTC réel correspondant à l'heure civile demandée
  const targetDate = new Date(candidateUtc.getTime() - offsetMs);

  // Vérification de cohérence (détection des heures inexistantes)
  const verifyParts = formatter.formatToParts(targetDate);
  const vp: Record<string, number> = {};
  for (const part of verifyParts) {
    if (part.type !== 'literal') {
      vp[part.type] = parseInt(part.value, 10);
    }
  }
  const verifiedHour = vp.hour === 24 ? 0 : vp.hour;
  if (
    vp.year !== year ||
    vp.month !== month ||
    vp.day !== day ||
    verifiedHour !== hour ||
    vp.minute !== minute
  ) {
    throw new Error(`Heure inexistante ou invalide sous Africa/Casablanca : ${dateStr} ${timeStr}`);
  }

  return targetDate;
}

/**
 * Convertit un instant Date UTC en date et heure civiles sous 'Africa/Casablanca'.
 */
export function utcToCasablancaCivil(date: Date): { date: string; time: string } {
  if (!date || isNaN(date.getTime())) {
    throw new Error('Date UTC invalide');
  }

  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Casablanca',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(date);
  const p: Record<string, string> = {};
  for (const part of parts) {
    if (part.type !== 'literal') {
      p[part.type] = part.value;
    }
  }

  const hour = p.hour === '24' ? '00' : p.hour;
  return {
    date: `${p.year}-${p.month}-${p.day}`,
    time: `${hour}:${p.minute}`,
  };
}
