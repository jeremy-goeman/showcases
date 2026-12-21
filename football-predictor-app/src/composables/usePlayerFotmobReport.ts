import { ref } from 'vue';
import { api } from '@/boot/axios';
import type { PlayerFotmobReport } from '@/types/domain';

export function usePlayerFotmobReport() {
  const loading = ref(false);
  const error = ref<string | null>(null);

  async function fetchReport(playerId: number, teamName?: string): Promise<PlayerFotmobReport> {
    loading.value = true;
    error.value = null;
    try {
      const response = await api.get<PlayerFotmobReport>(`/players/${playerId}/fotmob_report`, {
        params: teamName ? { team: teamName } : undefined,
      });
      return response.data;
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Erreur inconnue';
      throw e;
    } finally {
      loading.value = false;
    }
  }

  return { loading, error, fetchReport };
}
