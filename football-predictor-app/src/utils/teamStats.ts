import type { FootballMatch } from '@/types/domain';

export function getHeadToHead(
  matches: FootballMatch[],
  homeTeamId: number,
  awayTeamId: number,
  limit = 5,
): FootballMatch[] {
  return matches
    .filter(
      (m) =>
        m.status === 'finished' &&
        ((m.homeTeam.id === homeTeamId && m.awayTeam.id === awayTeamId) ||
          (m.homeTeam.id === awayTeamId && m.awayTeam.id === homeTeamId)),
    )
    .sort((a, b) => b.matchDate.localeCompare(a.matchDate))
    .slice(0, limit);
}
