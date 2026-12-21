<?php

namespace App\Tests\Unit\Service;

use App\Entity\FootballMatch;
use App\Entity\Prediction;
use App\Service\PrecisionScoreCalculator;
use Codeception\Test\Unit;

class PrecisionScoreCalculatorTest extends Unit
{
    private PrecisionScoreCalculator $calculator;

    protected function _before(): void
    {
        $this->calculator = new PrecisionScoreCalculator();
    }

    /**
     * Matrice 8x8 quasi nulle avec un pic sur le score voulu.
     */
    private function prediction(int $peakHome, int $peakAway, float $home, float $draw, float $away): Prediction
    {
        $matrix = array_fill(0, 8, array_fill(0, 8, 0.001));
        $matrix[$peakHome][$peakAway] = 0.2;

        return (new Prediction())
            ->setScoreMatrix($matrix)
            ->setHomeWinProb((string) $home)
            ->setDrawProb((string) $draw)
            ->setAwayWinProb((string) $away);
    }

    public function testExactScoreIs100(): void
    {
        $this->assertSame(100, $this->calculator->score($this->prediction(2, 1, 0.5, 0.3, 0.2), 2, 1));
    }

    public function testRightWinnerWrongScoreLoses10PerGoal(): void
    {
        // Exemple de la spec : prédit 2-1, réel 4-1 → 80.
        $this->assertSame(80, $this->calculator->score($this->prediction(2, 1, 0.5, 0.3, 0.2), 4, 1));
    }

    public function testRightDrawWrongScoreLoses10PerGoal(): void
    {
        // Exemple de la spec : prédit 1-1, réel 2-2 → 80.
        $this->assertSame(80, $this->calculator->score($this->prediction(1, 1, 0.3, 0.4, 0.3), 2, 2));
    }

    public function testWrongOutcomeStartsAt50(): void
    {
        // Prédit 2-1 (domicile), réel 1-2 → écart 2 → 50 - 20 = 30.
        $this->assertSame(30, $this->calculator->score($this->prediction(2, 1, 0.5, 0.3, 0.2), 1, 2));
    }

    public function testScoreNeverGoesBelowZero(): void
    {
        $this->assertSame(0, $this->calculator->score($this->prediction(2, 0, 0.6, 0.25, 0.15), 0, 7));
    }

    public function testOutcomeIsJudgedOn1x2ProbabilitiesNotOnTheMostLikelyScore(): void
    {
        // Score le plus probable 1-1 (nul) mais 1N2 favorise le domicile ;
        // réel 2-1 : le vainqueur 1N2 est juste → 100 - 10 × 1 = 90.
        $this->assertSame(90, $this->calculator->score($this->prediction(1, 1, 0.45, 0.30, 0.25), 2, 1));
    }

    public function testOnlyPredictionsGeneratedBeforeKickoffAreEligible(): void
    {
        $match = (new FootballMatch())->setMatchDate(new \DateTimeImmutable('2026-05-17 19:00'));

        $before = $this->prediction(1, 0, 0.5, 0.3, 0.2)->setMatch($match)->setGeneratedAt(new \DateTimeImmutable('2026-05-16 10:00'));
        $after = $this->prediction(1, 0, 0.5, 0.3, 0.2)->setMatch($match)->setGeneratedAt(new \DateTimeImmutable('2026-07-18 18:05'));

        $this->assertTrue($this->calculator->isEligible($before));
        $this->assertFalse($this->calculator->isEligible($after));
    }
}
