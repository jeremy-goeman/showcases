export type MatchStatus = 'scheduled' | 'finished' | 'postponed';
export type MatchResult = 'home' | 'draw' | 'away';
export type AdjustmentType = 'injury' | 'suspension' | 'fatigue' | 'other';

export interface Team {
  id: number;
  name: string;
  externalRef: string | null;
  createdAt: string;
}

export interface FootballMatch {
  id: number;
  season: string;
  matchday: number | null;
  homeTeam: Team;
  awayTeam: Team;
  matchDate: string;
  status: MatchStatus;
  homeGoalsFt: number | null;
  awayGoalsFt: number | null;
  homeXg: number | null;
  awayXg: number | null;
  isHistorical: boolean;
  createdAt: string;
}

// Matrice de scores 8x8 fixe : scoreMatrix[butsDomicile][butsExterieur]
export type ScoreMatrix = number[][];

export interface Prediction {
  id: number;
  match: string;
  homeWinProb: string;
  drawProb: string;
  awayWinProb: string;
  scoreMatrix: ScoreMatrix;
  // True si l'équipe manque d'historique récent en Ligue 1 (< 10 matchs) :
  // ses paramètres attaque/défense viennent d'une valeur par défaut
  // approximative (prior de relégation), pas d'une estimation propre.
  homeLowData: boolean;
  awayLowData: boolean;
  generatedAt: string;
}

export interface Player {
  id: number;
  name: string;
  understatRef: string | null;
  sofascoreRef: string | null;
  createdAt: string;
}

// team/player sont embarqués en objets complets sur GetCollection/Get (groupes
// team:read/player:read inclus), mais restent des IRI sur la réponse du POST.
export interface ManualAdjustment {
  id: number;
  match: string;
  team: Team;
  player: Player | null;
  adjustmentType: AdjustmentType;
  justification: string;
  createdAt: string;
}

// Forme brute renvoyée par MatchLineupController / PlayerFotmobReportController
// (JSON Python direct, jamais passé par le serializer API Platform) : clés en
// snake_case, non transformées. Purement informatif, jamais intégré au modèle
// Dixon-Coles.
export interface MatchLineupPlayer {
  id: number;
  name: string;
  shirt_number: string | null;
  rating: number | string | null;
}

export interface MatchLineupUnavailable {
  name: string;
  type: string | null;
  expected_return: string | null;
}

export interface MatchLineupTeam {
  team_name: string | null;
  formation: string | null;
  team_rating: number | null;
  starters: MatchLineupPlayer[];
  subs: MatchLineupPlayer[];
  unavailable: MatchLineupUnavailable[];
}

// Peuplé uniquement une fois le match commencé/terminé (null avant) - une
// valeur par stat pour chaque équipe (home/away), jamais home/away séparés
// par team_name comme MatchLineupTeam puisque chaque ligne compare déjà les
// deux côtés.
export interface MatchStatEntry {
  category: string | null;
  title: string | null;
  home: string | number | null;
  away: string | number | null;
}

export interface MatchStats {
  summary: MatchStatEntry[];
  detailed_stats: MatchStatEntry[];
}

export interface MatchLineup {
  found: boolean;
  home?: MatchLineupTeam;
  away?: MatchLineupTeam;
  stats?: MatchStats;
}

export interface PlayerFotmobStat {
  title: string | null;
  value: string | number | null;
}

export interface PlayerFotmobDetailedStat {
  category: string | null;
  title: string | null;
  value: string | null;
}

export interface PlayerFotmobRecentMatch {
  date: string;
  competition: string | null;
  opponent: string | null;
  rating: number | string | null;
  minutes_played: number | null;
  goals: number | null;
  assists: number | null;
}

export interface PlayerFotmobReport {
  found: boolean;
  player?: { name: string | null; position: string | null; team: string | null };
  season_summary?: PlayerFotmobStat[];
  detailed_stats?: PlayerFotmobDetailedStat[];
  recent_matches?: PlayerFotmobRecentMatch[];
}

// Forme brute renvoyée par TeamXgFormController (JSON PHP direct, mais déjà en
// camelCase contrairement à PlayerFotmobReport/MatchLineup qui viennent de
// scripts Python) : xG ajusté par la force de l'adversaire rencontré,
// indicateur de forme distinct du modèle Dixon-Coles.
export interface TeamXgForm {
  window: number;
  matchesConsidered: number;
  rawXgAverage: number;
  adjustedXgAverage: number;
  leagueAverageXga: number;
}

// Forme brute renvoyée par TeamFotmobStatsController (idem PlayerFotmobReport
// / MatchLineup : snake_case, JSON Python direct non passé par le serializer
// API Platform). Purement informatif, jamais intégré au modèle Dixon-Coles.
export interface TeamStandingRow {
  position: number | null;
  points: number | null;
  played: number | null;
  wins: number | null;
  draws: number | null;
  losses: number | null;
  goals_for: number | null;
  goals_against: number | null;
}

export interface TeamRecentFormEntry {
  date: string;
  result: 'W' | 'D' | 'L';
  score: string;
  opponent: string | null;
  is_home: boolean;
}

export interface TeamFotmobStats {
  found: boolean;
  team_name?: string;
  season?: string;
  recent_form?: TeamRecentFormEntry[];
  standings?: {
    total: TeamStandingRow | null;
    home: TeamStandingRow | null;
    away: TeamStandingRow | null;
  };
  rating?: number | null;
  expected_goals_for?: number | null;
  expected_goals_against?: number | null;
  shots_on_target_per_match?: number | null;
  big_chances?: number | null;
  touches_opp_box?: number | null;
  set_piece_goals_for?: number | null;
  set_piece_xg_for?: number | null;
  set_piece_goals_against?: number | null;
  set_piece_xg_against?: number | null;
  possession_won_final_third_per_match?: number | null;
  saves_per_match?: number | null;
}

export interface ManualPronostic {
  id: number;
  match: string;
  predictedResult: MatchResult;
  predictedHomeGoals: number | null;
  predictedAwayGoals: number | null;
  lockedAt: string | null;
}

// Indice de précision du modèle (GET /precision_index, JSON PHP direct).
// Score par match : 100 si score exact ; sinon 100 (1N2 juste) ou 50 (1N2
// faux) moins 10 par but d'écart, plancher 0. Seules les prédictions
// générées avant le coup d'envoi sont évaluées.
export interface PrecisionIndexMatch {
  matchId: number;
  homeTeam: string;
  awayTeam: string;
  matchDate: string;
  predictedScore: string;
  actualScore: string;
  score: number;
}

export interface PrecisionIndex {
  average: number | null;
  count: number;
  excludedCount: number;
  matches: PrecisionIndexMatch[];
}

// Forme brute renvoyée par BookmakerOddsController/BookmakerOddsRefreshController
// (JSON PHP direct, camelCase). Value betting : value = (proba_modèle x cote) - 1,
// positive si le modèle estime l'issue plus probable que la cote implicite
// (normalisée, overround retiré) du bookmaker. Kelly nul si value <= 0 (jamais
// de mise recommandée sur une value négative).
export interface BookmakerOddsQuota {
  remaining: number;
  used: number;
  checkedAt: string;
}

export interface OutcomeTriple {
  home: number;
  draw: number;
  away: number;
}

export interface BookmakerOddsKelly {
  full: number;
  quarter: number;
}

export interface BookmakerOddsEntry {
  key: string;
  title: string;
  odds: OutcomeTriple;
  impliedProbabilities: OutcomeTriple;
  overround: number;
  value: OutcomeTriple;
  kelly: { home: BookmakerOddsKelly; draw: BookmakerOddsKelly; away: BookmakerOddsKelly };
  oddsUpdatedAt: string;
}

export interface MatchBookmakerOdds {
  oddsAvailable: boolean;
  reason?: string;
  fetchedAt?: string;
  modelProbabilities?: OutcomeTriple;
  bookmakers?: BookmakerOddsEntry[];
  quota: BookmakerOddsQuota | null;
}

export interface BookmakerOddsRefreshResult {
  eventsReturned: number;
  matchesUpdated: number;
  bookmakersWritten: number;
}

export type BugReportStatus = 'open' | 'fixed';

export interface BugReport {
  id: number;
  description: string;
  status: BugReportStatus;
  // Absents du JSON tant que le bug n'est pas traité (skip_null_values) :
  // toujours tester avec != null.
  resolutionNote?: string | null;
  createdAt: string;
  resolvedAt?: string | null;
}

export type AppLogLevel = 'error' | 'warning';

// Journal des erreurs (API + scripts Python), alimenté uniquement côté
// backend. source : "api", "python:<script>" ou "cron:<script>".
export interface AppLog {
  id: number;
  level: AppLogLevel;
  source: string;
  message: string;
  // Détails libres : route, stderr du script, traceback… (absent si vide).
  context?: Record<string, unknown> | null;
  createdAt: string;
}
