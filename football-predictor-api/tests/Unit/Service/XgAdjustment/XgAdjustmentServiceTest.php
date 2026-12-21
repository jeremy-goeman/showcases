<?php

namespace App\Tests\Unit\Service\XgAdjustment;

use App\Service\XgAdjustment\XgAdjustmentService;
use Codeception\Test\Unit;
use Doctrine\DBAL\Connection;
use PHPUnit\Framework\MockObject\MockObject;

class XgAdjustmentServiceTest extends Unit
{
    private Connection&MockObject $connection;

    protected function _before(): void
    {
        $this->connection = $this->createMock(Connection::class);
    }

    private function makeService(int $formWindow = 10): XgAdjustmentService
    {
        return new XgAdjustmentService($this->connection, $formWindow);
    }

    public function testGetLeagueAverageXgaReturnsZeroWhenNoData(): void
    {
        $this->connection->method('fetchOne')->willReturn(false);

        $this->assertSame(0.0, $this->makeService()->getLeagueAverageXga());
    }

    public function testGetLeagueAverageXgaReturnsTheQueryResult(): void
    {
        $this->connection->method('fetchOne')->willReturn('1.5');

        $this->assertEqualsWithDelta(1.5, $this->makeService()->getLeagueAverageXga(), 0.000001);
    }

    public function testGetTeamAverageXgaAveragesTheReturnedRows(): void
    {
        $this->connection->method('fetchAllAssociative')->willReturn([
            ['xg_concede' => '0.5'],
            ['xg_concede' => '1.5'],
        ]);

        $this->assertEqualsWithDelta(1.0, $this->makeService()->getTeamAverageXga(42), 0.000001);
    }

    public function testGetTeamAverageXgaReturnsZeroWhenTeamHasNoHistory(): void
    {
        $this->connection->method('fetchAllAssociative')->willReturn([]);

        $this->assertSame(0.0, $this->makeService()->getTeamAverageXga(42));
    }

    public function testComputeAdjustedXgAppliesTheLeagueOverOpponentRatio(): void
    {
        // xGA moyen adversaire = 1.0, xGA moyen ligue = 1.5 -> facteur x1.5.
        $this->connection->method('fetchOne')->willReturn('1.5');
        $this->connection->method('fetchAllAssociative')->willReturn([
            ['xg_concede' => '0.5'],
            ['xg_concede' => '1.5'],
        ]);

        $adjusted = $this->makeService()->computeAdjustedXg(2.0, 42);

        $this->assertEqualsWithDelta(3.0, $adjusted, 0.000001);
    }

    public function testComputeAdjustedXgReturnsRawXgWhenOpponentHasNoHistory(): void
    {
        // xGA moyen adversaire = 0 (aucun match) -> pas de division par zero,
        // le xG brut est renvoye tel quel plutot qu'ajuste.
        $this->connection->method('fetchAllAssociative')->willReturn([]);

        $this->assertSame(2.0, $this->makeService()->computeAdjustedXg(2.0, 42));
    }

    public function testGetTeamXgFormReturnsZeroedStructureWhenNoMatches(): void
    {
        $this->connection->method('fetchOne')->willReturn('1.5');
        $this->connection->method('fetchAllAssociative')->willReturn([]);

        $form = $this->makeService(10)->getTeamXgForm(42);

        $this->assertSame(10, $form['window']);
        $this->assertSame(0, $form['matchesConsidered']);
        $this->assertSame(0.0, $form['rawXgAverage']);
        $this->assertSame(0.0, $form['adjustedXgAverage']);
        $this->assertEqualsWithDelta(1.5, $form['leagueAverageXga'], 0.000001);
    }

    public function testGetTeamXgFormComputesRawAndAdjustedAverages(): void
    {
        // Les memes lignes servent a la fois a la requete principale
        // (xg_scored/opponent_team_id) et, par ricochet via le mock, a
        // l'appel imbrique getTeamAverageXga (xg_concede) - xGA adversaire
        // moyen = 1.0 pour les deux lignes, xGA ligue = 1.5.
        $this->connection->method('fetchOne')->willReturn('1.5');
        $this->connection->method('fetchAllAssociative')->willReturn([
            ['xg_scored' => '2.0', 'opponent_team_id' => 5, 'xg_concede' => '1.0'],
            ['xg_scored' => '1.0', 'opponent_team_id' => 6, 'xg_concede' => '1.0'],
        ]);

        $form = $this->makeService(10)->getTeamXgForm(42);

        $this->assertSame(2, $form['matchesConsidered']);
        $this->assertEqualsWithDelta(1.5, $form['rawXgAverage'], 0.000001);
        // (2.0*1.5 + 1.0*1.5) / 2 = (3.0 + 1.5) / 2 = 2.25
        $this->assertEqualsWithDelta(2.25, $form['adjustedXgAverage'], 0.000001);
        $this->assertEqualsWithDelta(1.5, $form['leagueAverageXga'], 0.000001);
    }
}
