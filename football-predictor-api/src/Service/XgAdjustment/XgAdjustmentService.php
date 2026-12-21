<?php

namespace App\Service\XgAdjustment;

use Doctrine\DBAL\Connection;
use Doctrine\DBAL\ParameterType;

/**
 * xG ajusté par la force défensive de l'adversaire rencontré ("opponent-adjusted
 * xG") : indicateur de forme affiché à l'utilisateur, distinct du modèle
 * Dixon-Coles. Ne remplace pas et n'alimente jamais Dixon-Coles, qui capture
 * déjà cet effet implicitement via l'estimation conjointe attaque/défense sur
 * tout le calendrier — réinjecter cette pondération en amont créerait un
 * double ajustement (sur-correction).
 *
 * Approximation à une seule passe : la force défensive de l'adversaire est
 * elle-même mesurée sur les xG qu'il concède à d'autres équipes (qui ont elles
 * -mêmes une force offensive à évaluer). C'est un calcul volontairement simple
 * (moyennes pondérées), pas une résolution itérative type Elo/Massey/Colley —
 * suffisant pour un indicateur de forme, pas pour un modèle statistique calibré.
 */
class XgAdjustmentService
{
    public function __construct(
        private readonly Connection $connection,
        private readonly int $formWindow = 10,
    ) {
    }

    /**
     * Moyenne de xG concédé par match, tous matchs terminés confondus (aucune
     * fenêtre glissante ici : c'est la référence de ligue, volontairement large
     * et stable, pas un indicateur de forme).
     */
    public function getLeagueAverageXga(): float
    {
        $result = $this->connection->fetchOne(
            <<<'SQL'
                SELECT AVG(xg_concede) FROM (
                    SELECT away_xg AS xg_concede FROM matches WHERE status = 'finished' AND away_xg IS NOT NULL
                    UNION ALL
                    SELECT home_xg AS xg_concede FROM matches WHERE status = 'finished' AND home_xg IS NOT NULL
                ) AS t
                SQL
        );

        return $result !== null ? (float) $result : 0.0;
    }

    /**
     * Moyenne de xG concédé par une équipe sur ses `formWindow` derniers matchs
     * terminés (fenêtre glissante : capte la forme défensive récente plutôt
     * qu'une moyenne diluée sur toute la saison).
     */
    public function getTeamAverageXga(int $teamId): float
    {
        $rows = $this->connection->fetchAllAssociative(
            <<<'SQL'
                SELECT xg_concede FROM (
                    SELECT away_xg AS xg_concede, match_date
                    FROM matches
                    WHERE status = 'finished' AND home_team_id = :teamId AND away_xg IS NOT NULL
                    UNION ALL
                    SELECT home_xg AS xg_concede, match_date
                    FROM matches
                    WHERE status = 'finished' AND away_team_id = :teamId AND home_xg IS NOT NULL
                ) AS t
                ORDER BY match_date DESC
                LIMIT :window
                SQL,
            ['teamId' => $teamId, 'window' => $this->formWindow],
            ['teamId' => ParameterType::INTEGER, 'window' => ParameterType::INTEGER],
        );

        return $this->average(array_column($rows, 'xg_concede'));
    }

    /**
     * xG_ajusté = xG_brut × (xGA_moyen_ligue / xGA_moyen_adversaire).
     * Ne remplace jamais le xG brut stocké : usage purement informatif côté
     * affichage (cf. commentaire de classe).
     */
    public function computeAdjustedXg(float $rawXg, int $opponentTeamId): float
    {
        $opponentAverageXga = $this->getTeamAverageXga($opponentTeamId);
        if ($opponentAverageXga <= 0.0) {
            return $rawXg;
        }

        return $rawXg * ($this->getLeagueAverageXga() / $opponentAverageXga);
    }

    /**
     * Indicateur de forme "xG ajusté" d'une équipe sur ses `formWindow`
     * derniers matchs : pour chaque match, le xG brut produit par l'équipe est
     * pondéré par la force défensive de l'adversaire affronté ce jour-là.
     *
     * @return array{window: int, matchesConsidered: int, rawXgAverage: float, adjustedXgAverage: float, leagueAverageXga: float}
     */
    public function getTeamXgForm(int $teamId): array
    {
        $leagueAverageXga = $this->getLeagueAverageXga();

        $rows = $this->connection->fetchAllAssociative(
            <<<'SQL'
                SELECT xg_scored, opponent_team_id FROM (
                    SELECT home_xg AS xg_scored, away_team_id AS opponent_team_id, match_date
                    FROM matches
                    WHERE status = 'finished' AND home_team_id = :teamId AND home_xg IS NOT NULL
                    UNION ALL
                    SELECT away_xg AS xg_scored, home_team_id AS opponent_team_id, match_date
                    FROM matches
                    WHERE status = 'finished' AND away_team_id = :teamId AND away_xg IS NOT NULL
                ) AS t
                ORDER BY match_date DESC
                LIMIT :window
                SQL,
            ['teamId' => $teamId, 'window' => $this->formWindow],
            ['teamId' => ParameterType::INTEGER, 'window' => ParameterType::INTEGER],
        );

        if ($rows === []) {
            return [
                'window' => $this->formWindow,
                'matchesConsidered' => 0,
                'rawXgAverage' => 0.0,
                'adjustedXgAverage' => 0.0,
                'leagueAverageXga' => $leagueAverageXga,
            ];
        }

        $rawXgValues = [];
        $adjustedXgValues = [];
        foreach ($rows as $row) {
            $rawXg = (float) $row['xg_scored'];
            $rawXgValues[] = $rawXg;
            $adjustedXgValues[] = $this->computeAdjustedXg($rawXg, (int) $row['opponent_team_id']);
        }

        return [
            'window' => $this->formWindow,
            'matchesConsidered' => \count($rows),
            'rawXgAverage' => $this->average($rawXgValues),
            'adjustedXgAverage' => $this->average($adjustedXgValues),
            'leagueAverageXga' => $leagueAverageXga,
        ];
    }

    /**
     * @param array<int|string, mixed> $values
     */
    private function average(array $values): float
    {
        if ($values === []) {
            return 0.0;
        }

        $floats = array_map(static fn ($v) => (float) $v, $values);

        return array_sum($floats) / \count($floats);
    }
}
