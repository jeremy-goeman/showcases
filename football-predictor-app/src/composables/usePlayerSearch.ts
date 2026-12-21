import { ref } from 'vue';
import { api } from '@/boot/axios';
import { unwrap } from '@/services/hydra';
import type { Player } from '@/types/domain';

export function usePlayerSearch() {
  const options = ref<Player[]>([]);
  const loading = ref(false);

  async function search(query: string): Promise<void> {
    const name = query.trim();
    if (!name) {
      options.value = [];
      return;
    }
    loading.value = true;
    try {
      const response = await api.get('/players', { params: { name } });
      options.value = unwrap<Player>(response.data);
    } finally {
      loading.value = false;
    }
  }

  async function createPlayer(name: string): Promise<Player> {
    const response = await api.post<Player>('/players', { name });
    return response.data;
  }

  // Recherche/crée sans toucher à `options` (qui alimente l'autocomplete du
  // formulaire manuel) : utilisé par l'import en masse des absents Sofascore.
  async function findOrCreate(name: string): Promise<Player> {
    const trimmed = name.trim();
    const response = await api.get('/players', { params: { name: trimmed } });
    const matches = unwrap<Player>(response.data);
    const existing = matches.find((p) => p.name.toLowerCase() === trimmed.toLowerCase());
    return existing ?? createPlayer(trimmed);
  }

  return { options, loading, search, createPlayer, findOrCreate };
}
