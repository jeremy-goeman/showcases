import { ref, shallowRef } from 'vue';
import { api } from '@/boot/axios';
import { unwrap } from '@/services/hydra';
import type { HydraCollection } from '@/services/hydra';
import type { AppLog, AppLogLevel } from '@/types/domain';

// Date (horloge serveur) de l'entrée la plus récente déjà vue sur la page
// Journal des erreurs. On garde la date du serveur plutôt que Date.now() pour
// ne pas dépendre d'un décalage d'horloge entre l'appareil et l'API.
const LAST_SEEN_KEY = 'appLogsLastSeenAt';

// Le journal est purgé au-delà de 30 jours côté API : une page de 200
// entrées suffit, pas besoin de suivre la pagination.
const PAGE_SIZE = '200';

// Partagé entre la page et le badge du menu admin (MainLayout).
const unseenCount = ref(0);

function readLastSeen(): string | null {
  try {
    return localStorage.getItem(LAST_SEEN_KEY);
  } catch {
    return null;
  }
}

export function useAppLogs() {
  const logs = shallowRef<AppLog[]>([]);
  const loading = ref(false);

  async function load(level: AppLogLevel | null = null): Promise<void> {
    loading.value = true;
    try {
      const params: Record<string, string> = { itemsPerPage: PAGE_SIZE };
      if (level) {
        params.level = level;
      }
      const response = await api.get<HydraCollection<AppLog>>('/app_logs', { params });
      logs.value = unwrap(response.data);
    } finally {
      loading.value = false;
    }
  }

  // À appeler quand la page est affichée : tout ce qui est listé compte comme vu.
  function markAllSeen(): void {
    const newest = logs.value[0]?.createdAt;
    if (newest) {
      try {
        localStorage.setItem(LAST_SEEN_KEY, newest);
      } catch {
        // Stockage indisponible (navigation privée) : le badge restera affiché.
      }
    }
    unseenCount.value = 0;
  }

  async function refreshUnseenCount(): Promise<void> {
    const params: Record<string, string> = { itemsPerPage: '1' };
    const lastSeen = readLastSeen();
    if (lastSeen) {
      params['createdAt[strictly_after]'] = lastSeen;
    }
    const response = await api.get<{ totalItems?: number; 'hydra:totalItems'?: number }>(
      '/app_logs',
      { params },
    );
    unseenCount.value = response.data.totalItems ?? response.data['hydra:totalItems'] ?? 0;
  }

  async function remove(id: number): Promise<void> {
    await api.delete(`/app_logs/${id}`);
    logs.value = logs.value.filter((log) => log.id !== id);
  }

  async function purge(): Promise<void> {
    await api.post('/app_logs/purge');
    logs.value = [];
    unseenCount.value = 0;
  }

  return { logs, loading, unseenCount, load, markAllSeen, refreshUnseenCount, remove, purge };
}
