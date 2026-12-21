import { boot } from 'quasar/wrappers';
import axios from 'axios';
import type { AxiosInstance } from 'axios';
import { clearAccessToken, getAccessToken } from '@/services/accessToken';

declare module 'vue' {
  interface ComponentCustomProperties {
    $axios: AxiosInstance;
    $api: AxiosInstance;
  }
}

// Adresse de l'API : variable d'environnement VITE_API_BASE_URL, sinon l'API locale.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api';

// API Platform n'accepte en écriture que application/ld+json (le
// application/json par défaut d'axios est rejeté avec 415) : l'en-tête est
// commun aux deux environnements, seule l'URL change.
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/ld+json' },
});

// Toute l'API exige le jeton (firewall "api" côté Symfony).
api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default boot(({ app, router }) => {
  app.config.globalProperties.$axios = axios;
  app.config.globalProperties.$api = api;

  // Jeton absent, faux ou changé côté serveur : on l'oublie et on renvoie
  // vers l'écran de connexion (sauf si on y est déjà, qui gère son erreur).
  api.interceptors.response.use(undefined, (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      clearAccessToken();
      const current = router.currentRoute.value;
      if (current.path !== '/login') {
        void router.replace({ path: '/login', query: { redirect: current.fullPath } });
      }
    }
    return Promise.reject(error instanceof Error ? error : new Error(String(error)));
  });
});

export { api };
