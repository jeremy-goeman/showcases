<?php

namespace App\Service\DixonColes;

use App\Service\DixonColes\Exception\DixonColesUnavailableException;
use App\Service\DixonColes\Exception\ModelNotCalibratedException;
use App\Service\DixonColes\Exception\UnknownTeamException;
use Symfony\Contracts\HttpClient\Exception\ClientExceptionInterface;
use Symfony\Contracts\HttpClient\Exception\ServerExceptionInterface;
use Symfony\Contracts\HttpClient\Exception\TransportExceptionInterface;
use Symfony\Contracts\HttpClient\HttpClientInterface;

/**
 * Client HTTP vers le microservice FastAPI Dixon-Coles.
 * Jamais appelé directement par l'app mobile, uniquement en interne par Symfony.
 */
class DixonColesClient
{
    public function __construct(private readonly HttpClientInterface $dixonColesClient)
    {
    }

    /**
     * @return array{snapshot_id:int,home_team:string,away_team:string,lambda_home:float,lambda_away:float,home_win_prob:float,draw_prob:float,away_win_prob:float,score_matrix:array,home_low_data:bool,away_low_data:bool}
     */
    public function predict(int $homeTeam, int $awayTeam): array
    {
        try {
            $response = $this->dixonColesClient->request('POST', '/predict', [
                'json' => [
                    'home_team_id' => $homeTeam,
                    'away_team_id' => $awayTeam,
                ],
            ]);

            return $response->toArray();
        } catch (ServerExceptionInterface $e) {
            // FastAPI renvoie 503 quand aucun model_snapshot n'existe en base.
            throw new ModelNotCalibratedException(
                'Aucun modèle calibré en base.',
                previous: $e
            );
        } catch (ClientExceptionInterface $e) {
            // FastAPI renvoie 404 uniquement quand l'id d'équipe n'existe pas en base.
            throw new UnknownTeamException(
                sprintf('Équipe inconnue : id="%s" ou id="%s".', $homeTeam, $awayTeam),
                previous: $e
            );
        } catch (TransportExceptionInterface $e) {
            throw new DixonColesUnavailableException(
                'Le microservice de prédiction Dixon-Coles est injoignable.',
                previous: $e
            );
        }
    }
}
