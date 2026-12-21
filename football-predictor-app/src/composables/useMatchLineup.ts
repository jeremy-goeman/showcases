import { ref } from 'vue';
import { api } from '@/boot/axios';
import type { MatchLineup } from '@/types/domain';

export function useMatchLineup() {
  const loading = ref(false);
  const error = ref<string | null>(null);

  async function fetchLineup(matchId: number): Promise<MatchLineup> {
    loading.value = true;
    error.value = null;
    try {
      const response = await api.get<MatchLineup>(`/football_matches/${matchId}/lineup`);
      return response.data;
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Erreur inconnue';
      throw e;
    } finally {
      loading.value = false;
    }
  }

  return { loading, error, fetchLineup };
}
