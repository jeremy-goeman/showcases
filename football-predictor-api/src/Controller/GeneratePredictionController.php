<?php

namespace App\Controller;

use App\Entity\FootballMatch;
use App\Entity\ModelSnapshot;
use App\Entity\Prediction;
use App\Enum\MatchStatus;
use App\Service\DixonColes\DixonColesClient;
use App\Service\DixonColes\Exception\DixonColesUnavailableException;
use App\Service\DixonColes\Exception\ModelNotCalibratedException;
use App\Service\DixonColes\Exception\UnknownTeamException;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Symfony\Component\HttpKernel\Exception\ServiceUnavailableHttpException;
use Symfony\Component\HttpKernel\Exception\UnprocessableEntityHttpException;
use Symfony\Component\Serializer\SerializerInterface;

/**
 * Orchestration non-CRUD : déclenche le calcul Dixon-Coles pour un match donné
 * en appelant le microservice Python, puis persiste le résultat dans `predictions`.
 * Routée via l'Operation Post custom déclarée sur Prediction (voir Prediction::class),
 * pas via un #[Route] direct, pour apparaître dans /api/docs tout en gardant une
 * logique non-CRUD (pas de provider/processor Doctrine standard).
 */
class GeneratePredictionController
{
    public function __construct(
        private readonly EntityManagerInterface $entityManager,
        private readonly DixonColesClient $dixonColesClient,
        private readonly SerializerInterface $serializer,
    ) {
    }

    public function __invoke(int $id): JsonResponse
    {
        $match = $this->entityManager->getRepository(FootballMatch::class)->find($id);
        if (!$match) {
            throw new NotFoundHttpException(sprintf('Match #%d introuvable.', $id));
        }

        // Une prédiction (re)générée après le coup d'envoi s'appuierait sur une
        // calibration qui connaît potentiellement déjà le résultat : elle
        // fausserait l'indice de précision (cf. PrecisionScoreCalculator). On
        // fige donc la prédiction existante dès que le match a commencé.
        $matchDate = $match->getMatchDate();
        if (MatchStatus::Finished === $match->getStatus() || (null !== $matchDate && $matchDate <= new \DateTimeImmutable())) {
            throw new UnprocessableEntityHttpException('Le match a déjà commencé : la prédiction est figée pour ne pas fausser l\'indice de précision.');
        }

        try {
            $result = $this->dixonColesClient->predict(
                $match->getHomeTeam()->getId(),
                $match->getAwayTeam()->getId()
            );
        } catch (ModelNotCalibratedException|UnknownTeamException $e) {
            throw new UnprocessableEntityHttpException($e->getMessage(), $e);
        } catch (DixonColesUnavailableException $e) {
            throw new ServiceUnavailableHttpException(null, $e->getMessage(), $e);
        }

        $snapshot = $this->entityManager->getRepository(ModelSnapshot::class)->find($result['snapshot_id']);
        if (!$snapshot) {
            throw new UnprocessableEntityHttpException(sprintf('Snapshot de modèle #%d introuvable en base.', $result['snapshot_id']));
        }

        // Une seule prédiction active par match (unique_match_prediction) : on
        // régénère en place plutôt que d'échouer sur une contrainte d'unicité.
        $prediction = $this->entityManager->getRepository(Prediction::class)->findOneBy(['match' => $match])
            ?? new Prediction();

        $prediction->setMatch($match);
        $prediction->setModelSnapshot($snapshot);
        $prediction->setHomeWinProb(number_format($result['home_win_prob'], 4, '.', ''));
        $prediction->setDrawProb(number_format($result['draw_prob'], 4, '.', ''));
        $prediction->setAwayWinProb(number_format($result['away_win_prob'], 4, '.', ''));
        $prediction->setScoreMatrix($result['score_matrix']);
        $prediction->setHomeLowData($result['home_low_data']);
        $prediction->setAwayLowData($result['away_low_data']);
        $prediction->setGeneratedAt(new \DateTimeImmutable());

        $this->entityManager->persist($prediction);
        $this->entityManager->flush();

        $json = $this->serializer->serialize($prediction, 'jsonld', ['groups' => ['prediction:read']]);

        return new JsonResponse($json, JsonResponse::HTTP_CREATED, [], true);
    }
}
