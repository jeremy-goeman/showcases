import { ref } from 'vue';
import { api } from '@/boot/axios';
import type { TeamXgForm } from '@/types/domain';

export function useTeamXgForm() {
  const loading = ref(false);
  const error = ref<string | null>(null);

  async function fetchTeamXgForm(teamId: number): Promise<TeamXgForm> {
    loading.value = true;
    error.value = null;
    try {
      const response = await api.get<TeamXgForm>(`/teams/${teamId}/xg_form`);
      return response.data;
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Erreur inconnue';
      throw e;
    } finally {
      loading.value = false;
    }
  }

  return { loading, error, fetchTeamXgForm };
}
