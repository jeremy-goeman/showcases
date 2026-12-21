import { shallowRef } from 'vue';
import { api } from '@/boot/axios';
import type { PrecisionIndex } from '@/types/domain';

// Partagé entre l'en-tête (MainLayout) et la page admin de mise à jour des
// scores, qui le rafraîchit après chaque résultat récupéré.
const index = shallowRef<PrecisionIndex | null>(null);

export function usePrecisionIndex() {
  async function refresh(): Promise<void> {
    const response = await api.get<PrecisionIndex>('/precision_index');
    index.value = response.data;
  }

  return { index, refresh };
}
