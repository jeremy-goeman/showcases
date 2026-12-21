import { describe, expect, it } from 'vitest';
import { getHeadToHead } from '@/utils/teamStats';
import type { FootballMatch } from '@/types/domain';

function makeMatch(overrides: Partial<FootballMatch>): FootballMatch {
  return {
    id: 1,
    season: '2025-2026',
    matchday: 1,
    homeTeam: { id: 1, name: 'Home', externalRef: null, createdAt: '' },
    awayTeam: { id: 2, name: 'Away', externalRef: null, createdAt: '' },
    matchDate: '2026-01-01T00:00:00',
    status: 'finished',
    homeGoalsFt: 1,
    awayGoalsFt: 0,
    homeXg: null,
    awayXg: null,
    isHistorical: false,
    createdAt: '',
    ...overrides,
  };
}

describe('getHeadToHead', () => {
  it('matches both team orderings (home/away can swap between meetings)', () => {
    const straight = makeMatch({
      id: 1,
      homeTeam: { id: 10, name: 'A', externalRef: null, createdAt: '' },
      awayTeam: { id: 20, name: 'B', externalRef: null, createdAt: '' },
      matchDate: '2025-01-01T00:00:00',
    });
    const reversed = makeMatch({
      id: 2,
      homeTeam: { id: 20, name: 'B', externalRef: null, createdAt: '' },
      awayTeam: { id: 10, name: 'A', externalRef: null, createdAt: '' },
      matchDate: '2025-06-01T00:00:00',
    });

    const result = getHeadToHead([straight, reversed], 10, 20);
    expect(result.map((m) => m.id)).toEqual([2, 1]);
  });

  it('excludes matches involving only one of the two teams', () => {
    const relevant = makeMatch({
      id: 1,
      homeTeam: { id: 10, name: 'A', externalRef: null, createdAt: '' },
      awayTeam: { id: 20, name: 'B', externalRef: null, createdAt: '' },
    });
    const unrelated = makeMatch({
      id: 2,
      homeTeam: { id: 10, name: 'A', externalRef: null, createdAt: '' },
      awayTeam: { id: 30, name: 'C', externalRef: null, createdAt: '' },
    });

    const result = getHeadToHead([relevant, unrelated], 10, 20);
    expect(result.map((m) => m.id)).toEqual([1]);
  });

  it('excludes matches that are not finished', () => {
    const scheduled = makeMatch({
      id: 1,
      status: 'scheduled',
      homeTeam: { id: 10, name: 'A', externalRef: null, createdAt: '' },
      awayTeam: { id: 20, name: 'B', externalRef: null, createdAt: '' },
    });

    expect(getHeadToHead([scheduled], 10, 20)).toEqual([]);
  });

  it('sorts by date descending (most recent first)', () => {
    const older = makeMatch({ id: 1, matchDate: '2023-01-01T00:00:00' });
    const newer = makeMatch({ id: 2, matchDate: '2025-01-01T00:00:00' });

    const result = getHeadToHead([older, newer], 1, 2);
    expect(result.map((m) => m.id)).toEqual([2, 1]);
  });

  it('respects the limit parameter', () => {
    const matches = Array.from({ length: 8 }, (_, i) =>
      makeMatch({ id: i, matchDate: `2020-01-${String(i + 1).padStart(2, '0')}T00:00:00` }),
    );

    expect(getHeadToHead(matches, 1, 2, 3)).toHaveLength(3);
  });

  it('defaults the limit to 5', () => {
    const matches = Array.from({ length: 8 }, (_, i) =>
      makeMatch({ id: i, matchDate: `2020-01-${String(i + 1).padStart(2, '0')}T00:00:00` }),
    );

    expect(getHeadToHead(matches, 1, 2)).toHaveLength(5);
  });
});
