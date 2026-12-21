<?php

namespace App\Entity;

use App\Repository\ModelSnapshotRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;

// Regroupe un recalcul complet : les paramètres globaux + les paramètres
// de chaque équipe utilisés ensemble, de façon cohérente, à un instant T.
// C'est ce que "predictions" référence pour la traçabilité (pas de data leakage).
#[ORM\Entity(repositoryClass: ModelSnapshotRepository::class)]
#[ORM\Table(name: 'model_snapshots')]
class ModelSnapshot
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column(options: ['unsigned' => true])]
    private ?int $id = null;

    #[ORM\Column]
    private ?\DateTimeImmutable $computedAt = null;

    #[ORM\Column]
    private ?\DateTimeImmutable $validAsOf = null;

    #[ORM\ManyToOne(targetEntity: ModelGlobalParameters::class)]
    #[ORM\JoinColumn(name: 'global_parameters_id', referencedColumnName: 'id', nullable: false)]
    private ?ModelGlobalParameters $globalParameters = null;

    #[ORM\Column(length: 20)]
    private ?string $modelVersion = null;

    // Table de liaison model_snapshot_team_parameters gérée nativement par
    // Doctrine via ManyToMany (pas besoin d'une entité dédiée pour la table pivot).
    #[ORM\ManyToMany(targetEntity: ModelParameters::class)]
    #[ORM\JoinTable(name: 'model_snapshot_team_parameters')]
    #[ORM\JoinColumn(name: 'snapshot_id', referencedColumnName: 'id')]
    #[ORM\InverseJoinColumn(name: 'team_parameters_id', referencedColumnName: 'id')]
    private Collection $teamParameters;

    public function __construct()
    {
        $this->teamParameters = new ArrayCollection();
    }

    public function getId(): ?int
    {
        return $this->id;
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

    public function getGlobalParameters(): ?ModelGlobalParameters
    {
        return $this->globalParameters;
    }

    public function setGlobalParameters(?ModelGlobalParameters $globalParameters): static
    {
        $this->globalParameters = $globalParameters;
        return $this;
    }

    public function getModelVersion(): ?string
    {
        return $this->modelVersion;
    }

    public function setModelVersion(string $modelVersion): static
    {
        $this->modelVersion = $modelVersion;
        return $this;
    }

    /**
     * @return Collection<int, ModelParameters>
     */
    public function getTeamParameters(): Collection
    {
        return $this->teamParameters;
    }

    public function addTeamParameter(ModelParameters $teamParameter): static
    {
        if (!$this->teamParameters->contains($teamParameter)) {
            $this->teamParameters->add($teamParameter);
        }
        return $this;
    }

    public function removeTeamParameter(ModelParameters $teamParameter): static
    {
        $this->teamParameters->removeElement($teamParameter);
        return $this;
    }
}
