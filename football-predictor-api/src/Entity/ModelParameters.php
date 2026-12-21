<?php

namespace App\Entity;

use App\Repository\ModelParametersRepository;
use Doctrine\ORM\Mapping as ORM;

// Historisé : pas de UNIQUE(team, season), plusieurs lignes dans le temps
// pour un même club (une par recalcul, cf. décroissance exponentielle xi).
#[ORM\Entity(repositoryClass: ModelParametersRepository::class)]
#[ORM\Table(name: 'model_parameters')]
#[ORM\Index(columns: ['team_id', 'valid_as_of'], name: 'idx_team_valid')]
class ModelParameters
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column(options: ['unsigned' => true])]
    private ?int $id = null;

    #[ORM\ManyToOne(targetEntity: Team::class)]
    #[ORM\JoinColumn(name: 'team_id', referencedColumnName: 'id', nullable: false)]
    private ?Team $team = null;

    #[ORM\Column(type: 'decimal', precision: 6, scale: 4)]
    private ?string $attackStrength = null;

    #[ORM\Column(type: 'decimal', precision: 6, scale: 4)]
    private ?string $defenseStrength = null;

    // Nombre de matchs utilisés pour l'estimation de cette équipe.
    #[ORM\Column(type: 'integer', options: ['unsigned' => true, 'default' => 0])]
    private int $matchesPlayed = 0;

    #[ORM\Column]
    private ?\DateTimeImmutable $computedAt = null;

    #[ORM\Column]
    private ?\DateTimeImmutable $validAsOf = null;

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getTeam(): ?Team
    {
        return $this->team;
    }

    public function setTeam(?Team $team): static
    {
        $this->team = $team;
        return $this;
    }

    public function getAttackStrength(): ?string
    {
        return $this->attackStrength;
    }

    public function setAttackStrength(string $attackStrength): static
    {
        $this->attackStrength = $attackStrength;
        return $this;
    }

    public function getDefenseStrength(): ?string
    {
        return $this->defenseStrength;
    }

    public function setDefenseStrength(string $defenseStrength): static
    {
        $this->defenseStrength = $defenseStrength;
        return $this;
    }

    public function getMatchesPlayed(): int
    {
        return $this->matchesPlayed;
    }

    public function setMatchesPlayed(int $matchesPlayed): static
    {
        $this->matchesPlayed = $matchesPlayed;
        return $this;
    }

    public function getComputedAt(): ?\DateTimeImmutable
    {
        return $this->computedAt;
    }

    public function setComputedAt(\DateTimeImmutable $computedAt): static
    {
        $this->computedAt = $computedAt;
        return $this;
    }

    public function getValidAsOf(): ?\DateTimeImmutable
    {
        return $this->validAsOf;
    }

    public function setValidAsOf(\DateTimeImmutable $validAsOf): static
    {
        $this->validAsOf = $validAsOf;
        return $this;
    }
}
