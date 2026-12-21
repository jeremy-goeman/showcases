import { ref } from 'vue';
import { api } from '@/boot/axios';
import type { BookmakerOddsRefreshResult, MatchBookmakerOdds } from '@/types/domain';

export function useBookmakerOdds() {
  const loading = ref(false);
  const error = ref<string | null>(null);

  async function fetchOdds(matchId: number): Promise<MatchBookmakerOdds> {
    loading.value = true;
    error.value = null;
    try {
      const response = await api.get<MatchBookmakerOdds>(
        `/football_matches/${matchId}/bookmaker_odds`,
      );
      return response.data;
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Erreur inconnue';
      throw e;
    } finally {
      loading.value = false;
    }
  }

  return { loading, error, fetchOdds };
}

// Action admin (consomme le quota The Odds API) : composable séparé pour ne
// pas mélanger l'état de chargement avec la lecture par match ci-dessus.
export function useBookmakerOddsRefresh() {
  const loading = ref(false);
  const error = ref<string | null>(null);

  async function refresh(): Promise<BookmakerOddsRefreshResult> {
    loading.value = true;
    error.value = null;
    try {
      const response = await api.post<BookmakerOddsRefreshResult>('/bookmaker_odds/refresh', {});
      return response.data;
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Erreur inconnue';
      throw e;
    } finally {
      loading.value = false;
    }
  }

  return { loading, error, refresh };
}
