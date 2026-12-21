import { ref } from 'vue';
import { api } from '@/boot/axios';
import type { TeamFotmobStats } from '@/types/domain';

export function useTeamFotmobStats() {
  const loading = ref(false);
  const error = ref<string | null>(null);

  async function fetchTeamFotmobStats(teamId: number, season: string): Promise<TeamFotmobStats> {
    loading.value = true;
    error.value = null;
    try {
      const response = await api.get<TeamFotmobStats>(`/teams/${teamId}/fotmob_stats`, {
        params: { season },
      });
      return response.data;
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Erreur inconnue';
      throw e;
    } finally {
      loading.value = false;
    }
  }

  return { loading, error, fetchTeamFotmobStats };
}
