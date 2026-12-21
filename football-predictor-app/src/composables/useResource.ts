import { ref, shallowRef } from 'vue';
import { api } from '@/boot/axios';
import { unwrap, nextPageUrl } from '@/services/hydra';
import type { HydraCollection } from '@/services/hydra';

// Les liens hydra:next sont des chemins absolus incluant le préfixe /api déjà
// présent dans la baseURL axios ; on le retire pour éviter de le dupliquer.
function stripApiPrefix(path: string): string {
  return path.startsWith('/api') ? path.slice(4) : path;
}

// Doit rester <= pagination_maximum_items_per_page (config/packages/api_platform.yaml côté API).
const PAGE_SIZE = 1000;

export function useResource<T>(basePath: string) {
  const items = shallowRef<T[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  async function fetchAll(params?: Record<string, string>): Promise<T[]> {
    loading.value = true;
    error.value = null;
    const collected: T[] = [];
    try {
      let path: string | null = basePath;
      let isFirstPage = true;
      while (path) {
        // itemsPerPage=1000 (plafond côté API) : une collection entière tient
        // en une requête au lieu d'une par tranche de 30. Les pages suivantes
        // (hydra:next) conservent déjà ce paramètre dans leur URL.
        const requestConfig = {
          params: isFirstPage ? { itemsPerPage: String(PAGE_SIZE), ...params } : undefined,
        };
        const response = await api.get<HydraCollection<T>>(path, requestConfig);
        const data: HydraCollection<T> = response.data;
        collected.push(...unwrap<T>(data));
        path = nextPageUrl<T>(data);
        if (path) {
          path = stripApiPrefix(path);
        }
        isFirstPage = false;
      }
      items.value = collected;
      return collected;
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Erreur inconnue';
      throw e;
    } finally {
      loading.value = false;
    }
  }

  async function fetchOne(id: number): Promise<T> {
    loading.value = true;
    error.value = null;
    try {
      const response = await api.get(`${basePath}/${id}`);
      return response.data as T;
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Erreur inconnue';
      throw e;
    } finally {
      loading.value = false;
    }
  }

  // Le payload d'écriture (IRI pour les relations) ne correspond pas forcément
  // à la forme de lecture de T (relations parfois embarquées) : on accepte un
  // objet brut plutôt que Partial<T> pour ne pas forcer un typage trompeur.
  async function create(payload: Record<string, unknown>): Promise<T> {
    loading.value = true;
    error.value = null;
    try {
      const response = await api.post(basePath, payload);
      return response.data as T;
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Erreur inconnue';
      throw e;
    } finally {
      loading.value = false;
    }
  }

  return { items, loading, error, fetchAll, fetchOne, create };
}
