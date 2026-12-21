import { useResource } from '@/composables/useResource';
import { idToIri } from '@/utils/iri';
import type { AdjustmentType, ManualAdjustment } from '@/types/domain';

export function useManualAdjustments(matchId: number) {
  const {
    items: adjustments,
    loading,
    error,
    fetchAll,
    create,
  } = useResource<ManualAdjustment>('/manual_adjustments');

  async function load(): Promise<void> {
    await fetchAll({ match: idToIri('football_matches', matchId) });
  }

  async function addAdjustment(
    teamId: number,
    adjustmentType: AdjustmentType,
    justification: string,
    playerId: number | null,
  ): Promise<void> {
    await create({
      match: idToIri('football_matches', matchId),
      team: idToIri('teams', teamId),
      player: playerId !== null ? idToIri('players', playerId) : null,
      adjustmentType,
      justification,
    });
    await load();
  }

  return { adjustments, loading, error, load, addAdjustment };
}
