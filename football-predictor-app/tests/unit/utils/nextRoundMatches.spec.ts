import { describe, expect, it } from 'vitest';
import { nextRoundMatches } from '@/utils/nextRoundMatches';
import type { FootballMatch } from '@/types/domain';

function makeMatch(overrides: Partial<FootballMatch>): FootballMatch {
  return {
    id: 1,
    season: '2025-2026',
    matchday: null,
    homeTeam: { id: 1, name: 'Home', externalRef: null, createdAt: '' },
    awayTeam: { id: 2, name: 'Away', externalRef: null, createdAt: '' },
    matchDate: '2026-01-01T00:00:00',
    status: 'scheduled',
    homeGoalsFt: null,
    awayGoalsFt: null,
    homeXg: null,
    awayXg: null,
    isHistorical: false,
    createdAt: '',
    ...overrides,
  };
}

describe('nextRoundMatches', () => {
  it('returns matches within the round window from the earliest scheduled match, ignoring matchday', () => {
    const matches = [
      makeMatch({ status: 'scheduled', matchDate: '2026-09-05T20:00:00' }),
      makeMatch({ status: 'scheduled', matchDate: '2026-09-07T15:00:00' }),
      makeMatch({ status: 'scheduled', matchDate: '2026-09-08T20:45:00' }),
    ];
    expect(nextRoundMatches(matches)).toHaveLength(3);
  });

  it('excludes scheduled matches further out than the round window (next round)', () => {
    const matches = [
      makeMatch({ status: 'scheduled', matchDate: '2026-09-05T20:00:00' }),
      makeMatch({ status: 'scheduled', matchDate: '2026-09-14T20:00:00' }),
    ];
    const result = nextRoundMatches(matches);
    expect(result).toHaveLength(1);
    expect(result[0]!.matchDate).toBe('2026-09-05T20:00:00');
  });

  it('ignores finished matches', () => {
    const matches = [
      makeMatch({ status: 'finished', matchDate: '2026-09-01T20:00:00' }),
      makeMatch({ status: 'scheduled', matchDate: '2026-09-05T20:00:00' }),
    ];
    const result = nextRoundMatches(matches);
    expect(result).toHaveLength(1);
    expect(result[0]!.status).toBe('scheduled');
  });

  it('returns an empty array when there are no scheduled matches', () => {
    const matches = [makeMatch({ status: 'finished' })];
    expect(nextRoundMatches(matches)).toEqual([]);
  });

  it('returns an empty array for an empty match list', () => {
    expect(nextRoundMatches([])).toEqual([]);
  });

  it('sorts the returned matches chronologically', () => {
    const matches = [
      makeMatch({ status: 'scheduled', matchDate: '2026-09-08T20:45:00' }),
      makeMatch({ status: 'scheduled', matchDate: '2026-09-05T20:00:00' }),
    ];
    const result = nextRoundMatches(matches);
    expect(result.map((m) => m.matchDate)).toEqual(['2026-09-05T20:00:00', '2026-09-08T20:45:00']);
  });
});
