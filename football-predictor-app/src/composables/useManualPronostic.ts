import { ref } from 'vue';
import { useResource } from '@/composables/useResource';
import { idToIri } from '@/utils/iri';
import type { ManualPronostic, MatchResult } from '@/types/domain';

export function useManualPronostic(matchId: number) {
  const { loading, error, fetchAll, create } = useResource<ManualPronostic>('/manual_pronostics');
  const pronostic = ref<ManualPronostic | null>(null);

  async function load(): Promise<void> {
    const results = await fetchAll({ match: idToIri('football_matches', matchId) });
    pronostic.value = results[0] ?? null;
  }

  async function submit(
    predictedResult: MatchResult,
    predictedHomeGoals: number | null,
    predictedAwayGoals: number | null,
  ): Promise<void> {
    // Garde côté client : ManualPronostic n'a pas d'opération PATCH côté API et
    // une contrainte unique par match, donc on ne tente jamais un second POST.
    if (pronostic.value) {
      return;
    }
    const created = await create({
      match: idToIri('football_matches', matchId),
      predictedResult,
      predictedHomeGoals,
      predictedAwayGoals,
    });
    pronostic.value = created;
  }

  return { pronostic, loading, error, load, submit };
}
