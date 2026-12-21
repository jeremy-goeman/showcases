<?php

namespace App\Service;

use App\Entity\Prediction;

/**
 * Indice de précision du modèle Dixon-Coles, match par match (0 à 100) :
 *
 * - score le plus probable = score final                    → 100
 * - résultat 1N2 le plus probable juste, score différent    → 100 - 10 × écart de buts
 * - résultat 1N2 le plus probable faux                      → 50 - 10 × écart de buts
 *
 * Écart de buts = |buts domicile prédits - réels| + |buts extérieur prédits - réels|,
 * mesuré par rapport au score le plus probable (ex. prédit 2-1, réel 4-1 → 2 → 80).
 * Plancher à 0.
 *
 * Seules les prédictions générées AVANT le coup d'envoi sont évaluables : une
 * prédiction régénérée après coup s'appuie sur une calibration qui connaît
 * souvent déjà le résultat et fausserait l'indice.
 */
class PrecisionScoreCalculator
{
    public function isEligible(Prediction $prediction): bool
    {
        $generatedAt = $prediction->getGeneratedAt();
        $matchDate = $prediction->getMatch()?->getMatchDate();

        return null !== $generatedAt && null !== $matchDate && $generatedAt < $matchDate;
    }

    /**
     * @param list<list<float>> $scoreMatrix matrice [buts domicile][buts extérieur]
     *
     * @return array{0: int, 1: int}
     */
    public function mostLikelyScore(array $scoreMatrix): array
    {
        $best = [0, 0];
        $bestProbability = -1.0;
        foreach ($scoreMatrix as $homeGoals => $row) {
            foreach ($row as $awayGoals => $probability) {
                if ((float) $probability > $bestProbability) {
                    $bestProbability = (float) $probability;
                    $best = [(int) $homeGoals, (int) $awayGoals];
                }
            }
        }

        return $best;
    }

    /**
     * Résultat 1N2 de plus forte probabilité : 'home', 'draw' ou 'away'
     * (en cas d'égalité stricte, l'ordre domicile > nul > extérieur tranche).
     */
    public function mostLikelyOutcome(float $homeWinProb, float $drawProb, float $awayWinProb): string
    {
        $max = max($homeWinProb, $drawProb, $awayWinProb);

        return match ($max) {
            $homeWinProb => 'home',
            $drawProb => 'draw',
            default => 'away',
        };
    }

    public function score(Prediction $prediction, int $actualHomeGoals, int $actualAwayGoals): int
    {
        [$predictedHome, $predictedAway] = $this->mostLikelyScore($prediction->getScoreMatrix());

        if ($predictedHome === $actualHomeGoals && $predictedAway === $actualAwayGoals) {
            return 100;
        }

        $goalGap = abs($predictedHome - $actualHomeGoals) + abs($predictedAway - $actualAwayGoals);
        $predictedOutcome = $this->mostLikelyOutcome(
            (float) $prediction->getHomeWinProb(),
            (float) $prediction->getDrawProb(),
            (float) $prediction->getAwayWinProb(),
        );
        $base = $predictedOutcome === self::outcomeOf($actualHomeGoals, $actualAwayGoals) ? 100 : 50;

        return max(0, $base - 10 * $goalGap);
    }

    private static function outcomeOf(int $homeGoals, int $awayGoals): string
    {
        return match ($homeGoals <=> $awayGoals) {
            1 => 'home',
            0 => 'draw',
            -1 => 'away',
        };
    }
}
