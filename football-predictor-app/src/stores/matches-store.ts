import { defineStore, acceptHMRUpdate } from 'pinia';
import { computed, ref } from 'vue';
import { api } from '@/boot/axios';
import { useResource } from '@/composables/useResource';
import type { FootballMatch } from '@/types/domain';

export interface RefreshResultOutcome {
  updated: boolean;
  message?: string;
  match?: FootballMatch;
}

export const useMatchesStore = defineStore('matches', () => {
  const {
    items: matches,
    loading,
    fetchAll: fetchAllResource,
  } = useResource<FootballMatch>('/football_matches');
  const loaded = ref(false);

  async function fetchAll(force = false): Promise<void> {
    if (loaded.value && !force) {
      return;
    }
    await fetchAllResource();
    loaded.value = true;
  }

  function getById(id: number) {
    return computed(() => matches.value.find((m) => m.id === id) ?? null);
  }

  // POST /football_matches/{id}/refresh_result renvoie soit le FootballMatch mis
  // à jour (score trouvé sur Understat), soit { message } si le match n'a pas
  // encore été joué selon Understat.
  async function refreshResult(matchId: number): Promise<RefreshResultOutcome> {
    const response = await api.post<FootballMatch | { message: string }>(
      `/football_matches/${matchId}/refresh_result`,
    );
    if ('message' in response.data) {
      return { updated: false, message: response.data.message };
    }
    const updatedMatch = response.data;
    const index = matches.value.findIndex((m) => m.id === matchId);
    if (index !== -1) {
      matches.value = [
        ...matches.value.slice(0, index),
        updatedMatch,
        ...matches.value.slice(index + 1),
      ];
    }
    return { updated: true, match: updatedMatch };
  }

  return { matches, loaded, loading, fetchAll, getById, refreshResult };
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useMatchesStore, import.meta.hot));
}
