import { describe, expect, it } from 'vitest';
import { formatMatchDate, formatShortDate } from '@/utils/date';

// Dates sans offset (ni "Z" ni "+HH:mm") : interpretees en heure locale par
// dayjs sans conversion, donc le test reste deterministe quel que soit le
// fuseau horaire de la machine qui l'execute.
describe('formatMatchDate', () => {
  it('formats a date in French with weekday and time', () => {
    expect(formatMatchDate('2026-05-17T19:00:00')).toBe('dimanche 17 mai 2026, 19:00');
  });

  it('formats a different weekday/month correctly', () => {
    expect(formatMatchDate('2026-01-01T14:30:00')).toBe('jeudi 1 janvier 2026, 14:30');
  });
});

describe('formatShortDate', () => {
  it('formats a date as DD/MM/YYYY', () => {
    expect(formatShortDate('2026-05-17T19:00:00')).toBe('17/05/2026');
  });

  it('pads single-digit day and month', () => {
    expect(formatShortDate('2026-01-05T00:00:00')).toBe('05/01/2026');
  });
});
