<?php

namespace App\Entity;

use App\Repository\ModelGlobalParametersRepository;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: ModelGlobalParametersRepository::class)]
#[ORM\Table(name: 'model_global_parameters')]
#[ORM\Index(columns: ['valid_as_of'], name: 'idx_valid_as_of')]
class ModelGlobalParameters
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column(options: ['unsigned' => true])]
    private ?int $id = null;

    #[ORM\Column(type: 'decimal', precision: 6, scale: 4)]
    private ?string $homeAdvantage = null;

    // Paramètre de corrélation Dixon-Coles (scores faibles : 0-0, 1-0, 1-1)
    #[ORM\Column(type: 'decimal', precision: 6, scale: 4)]
    private ?string $rho = null;

    // Taux de décroissance exponentielle temporelle
    #[ORM\Column(type: 'decimal', precision: 6, scale: 5)]
    private ?string $xi = null;

    // Valeur par défaut attaque/défense pour une équipe sans historique suffisant.
    #[ORM\Column(type: 'decimal', precision: 6, scale: 4, nullable: true)]
    private ?string $relegationAttackPrior = null;

    #[ORM\Column(type: 'decimal', precision: 6, scale: 4, nullable: true)]
    private ?string $relegationDefensePrior = null;

    #[ORM\Column]
    private ?\DateTimeImmutable $computedAt = null;

    #[ORM\Column]
    private ?\DateTimeImmutable $validAsOf = null;

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getHomeAdvantage(): ?string
    {
        return $this->homeAdvantage;
    }

    public function setHomeAdvantage(string $homeAdvantage): static
    {
        $this->homeAdvantage = $homeAdvantage;
        return $this;
    }

    public function getRho(): ?string
    {
        return $this->rho;
    }

    public function setRho(string $rho): static
    {
        $this->rho = $rho;
        return $this;
    }

    public function getXi(): ?string
    {
        return $this->xi;
    }

    public function setXi(string $xi): static
    {
        $this->xi = $xi;
        return $this;
    }

    public function getRelegationAttackPrior(): ?string
    {
        return $this->relegationAttackPrior;
    }

    public function setRelegationAttackPrior(?string $relegationAttackPrior): static
    {
        $this->relegationAttackPrior = $relegationAttackPrior;
        return $this;
    }

    public function getRelegationDefensePrior(): ?string
    {
        return $this->relegationDefensePrior;
    }

    public function setRelegationDefensePrior(?string $relegationDefensePrior): static
    {
        $this->relegationDefensePrior = $relegationDefensePrior;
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
