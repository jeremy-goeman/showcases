<?php

namespace App\Entity;

use ApiPlatform\Doctrine\Orm\Filter\SearchFilter;
use ApiPlatform\Metadata\ApiFilter;
use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Link;
use ApiPlatform\Metadata\Post;
use App\Controller\GeneratePredictionController;
use App\Controller\PrecisionIndexController;
use App\Repository\PredictionRepository;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Attribute\Groups;

// Ressource en lecture seule vis-à-vis du client : jamais créée/modifiée par un
// POST/PATCH classique. Seule la Post ci-dessous existe, et elle délègue tout
// à GeneratePredictionController (orchestration Dixon-Coles), pas à un provider
// Doctrine standard — visible dans /api/docs mais pas un vrai CRUD.
#[ApiResource(
    operations: [
        new GetCollection(normalizationContext: ['groups' => ['prediction:read']]),
        new Get(normalizationContext: ['groups' => ['prediction:read']]),
        new Post(
            uriTemplate: '/football_matches/{id}/prediction',
            uriVariables: [
                'id' => new Link(fromClass: FootballMatch::class, identifiers: ['id']),
            ],
            controller: GeneratePredictionController::class,
            name: 'generate_prediction',
            read: false,
            deserialize: false,
            validate: false,
            write: false,
            normalizationContext: ['groups' => ['prediction:read']],
        ),
        new Get(
            uriTemplate: '/precision_index',
            controller: PrecisionIndexController::class,
            name: 'precision_index',
            read: false,
            deserialize: false,
            validate: false,
            write: false,
        ),
    ]
)]
#[ApiFilter(SearchFilter::class, properties: ['match' => 'exact'])]
#[ORM\Entity(repositoryClass: PredictionRepository::class)]
#[ORM\Table(name: 'predictions')]
#[ORM\UniqueConstraint(name: 'unique_match_prediction', columns: ['match_id'])]
class Prediction
{
    #[Groups(['prediction:read'])]
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column(options: ['unsigned' => true])]
    private ?int $id = null;

    #[Groups(['prediction:read'])]
    #[ORM\ManyToOne(targetEntity: FootballMatch::class)]
    #[ORM\JoinColumn(name: 'match_id', referencedColumnName: 'id', nullable: false)]
    private ?FootballMatch $match = null;

    // Traçabilité interne (backtesting sans data leakage) : ModelSnapshot n'est
    // pas une ApiResource, donc pas de Groups ici, cette relation n'est jamais
    // exposée via l'API.
    #[ORM\ManyToOne(targetEntity: ModelSnapshot::class)]
    #[ORM\JoinColumn(name: 'model_snapshot_id', referencedColumnName: 'id', nullable: false)]
    private ?ModelSnapshot $modelSnapshot = null;

    #[Groups(['prediction:read'])]
    #[ORM\Column(type: 'decimal', precision: 5, scale: 4)]
    private ?string $homeWinProb = null;

    #[Groups(['prediction:read'])]
    #[ORM\Column(type: 'decimal', precision: 5, scale: 4)]
    private ?string $drawProb = null;

    #[Groups(['prediction:read'])]
    #[ORM\Column(type: 'decimal', precision: 5, scale: 4)]
    private ?string $awayWinProb = null;

    // Matrice de probabilités par score exact (jamais un score unique en sortie).
    #[Groups(['prediction:read'])]
    #[ORM\Column(type: 'json')]
    private array $scoreMatrix = [];

    // True si l'équipe manque d'historique : prédiction à prendre avec plus de prudence.
    #[Groups(['prediction:read'])]
    #[ORM\Column(options: ['default' => false])]
    private bool $homeLowData = false;

    #[Groups(['prediction:read'])]
    #[ORM\Column(options: ['default' => false])]
    private bool $awayLowData = false;

    #[Groups(['prediction:read'])]
    #[ORM\Column]
    private ?\DateTimeImmutable $generatedAt = null;

    public function __construct()
    {
        $this->generatedAt = new \DateTimeImmutable();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getMatch(): ?FootballMatch
    {
        return $this->match;
    }

    public function setMatch(?FootballMatch $match): static
    {
        $this->match = $match;
        return $this;
    }

    public function getModelSnapshot(): ?ModelSnapshot
    {
        return $this->modelSnapshot;
    }

    public function setModelSnapshot(?ModelSnapshot $modelSnapshot): static
    {
        $this->modelSnapshot = $modelSnapshot;
        return $this;
    }

    public function getHomeWinProb(): ?string
    {
        return $this->homeWinProb;
    }

    public function setHomeWinProb(string $homeWinProb): static
    {
        $this->homeWinProb = $homeWinProb;
        return $this;
    }

    public function getDrawProb(): ?string
    {
        return $this->drawProb;
    }

    public function setDrawProb(string $drawProb): static
    {
        $this->drawProb = $drawProb;
        return $this;
    }

    public function getAwayWinProb(): ?string
    {
        return $this->awayWinProb;
    }

    public function setAwayWinProb(string $awayWinProb): static
    {
        $this->awayWinProb = $awayWinProb;
        return $this;
    }

    public function getScoreMatrix(): array
    {
        return $this->scoreMatrix;
    }

    public function setScoreMatrix(array $scoreMatrix): static
    {
        $this->scoreMatrix = $scoreMatrix;
        return $this;
    }

    public function isHomeLowData(): bool
    {
        return $this->homeLowData;
    }

    public function setHomeLowData(bool $homeLowData): static
    {
        $this->homeLowData = $homeLowData;
        return $this;
    }

    public function isAwayLowData(): bool
    {
        return $this->awayLowData;
    }

    public function setAwayLowData(bool $awayLowData): static
    {
        $this->awayLowData = $awayLowData;
        return $this;
    }

    public function getGeneratedAt(): ?\DateTimeImmutable
    {
        return $this->generatedAt;
    }

    public function setGeneratedAt(\DateTimeImmutable $generatedAt): static
    {
        $this->generatedAt = $generatedAt;
        return $this;
    }
}
