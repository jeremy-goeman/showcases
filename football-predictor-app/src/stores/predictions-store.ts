import { defineStore, acceptHMRUpdate } from 'pinia';
import { ref } from 'vue';
import { api } from '@/boot/axios';
import { unwrap } from '@/services/hydra';
import { idToIri, iriToId } from '@/utils/iri';
import { useResource } from '@/composables/useResource';
import type { Prediction } from '@/types/domain';

export const usePredictionsStore = defineStore('predictions', () => {
  const byMatchId = ref(new Map<number, Prediction>());
  const loaded = ref(false);
  const { loading, fetchAll: fetchAllResource } = useResource<Prediction>('/predictions');

  async function fetchAll(force = false): Promise<void> {
    if (loaded.value && !force) {
      return;
    }
    const predictions = await fetchAllResource();
    for (const prediction of predictions) {
      byMatchId.value.set(iriToId(prediction.match), prediction);
    }
    loaded.value = true;
  }

  async function fetchForMatch(matchId: number): Promise<Prediction | null> {
    const response = await api.get('/predictions', {
      params: { match: idToIri('football_matches', matchId) },
    });
    const prediction = unwrap<Prediction>(response.data)[0] ?? null;
    if (prediction) {
      byMatchId.value.set(matchId, prediction);
    }
    return prediction;
  }

  async function generate(matchId: number): Promise<Prediction> {
    const response = await api.post<Prediction>(`/football_matches/${matchId}/prediction`);
    byMatchId.value.set(matchId, response.data);
    return response.data;
  }

  return { byMatchId, loaded, loading, fetchAll, fetchForMatch, generate };
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(usePredictionsStore, import.meta.hot));
}
