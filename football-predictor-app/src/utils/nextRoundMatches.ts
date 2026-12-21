import type { FootballMatch } from '@/types/domain';

// Understat ne fournit pas de numéro de journée sur les matchs à venir (le
// champ `matchday` reste donc souvent null sur les données réelles, contrairement
// aux jeux de données factices utilisés en dev) : on regroupe les prochains
// matchs par fenêtre de dates plutôt que par numéro de journée. Une journée de
// Ligue 1 s'étale typiquement du vendredi au lundi, d'où une fenêtre de 4 jours
// ancrée sur le tout premier match à venir.
const ROUND_WINDOW_DAYS = 4;

export function nextRoundMatches(matches: FootballMatch[]): FootballMatch[] {
  const scheduled = matches
    .filter((m) => m.status === 'scheduled')
    .sort((a, b) => a.matchDate.localeCompare(b.matchDate));

  if (scheduled.length === 0) {
    return [];
  }

  const anchor = new Date(scheduled[0]!.matchDate);
  const windowEnd = new Date(anchor);
  windowEnd.setDate(windowEnd.getDate() + ROUND_WINDOW_DAYS);

  return scheduled.filter((m) => new Date(m.matchDate) <= windowEnd);
}
