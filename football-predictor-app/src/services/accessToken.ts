// Jeton d'accès à l'API (API_ACCESS_TOKEN côté serveur), saisi une fois sur
// l'écran de connexion puis gardé sur l'appareil — jamais écrit dans le code,
// sinon il serait lisible par n'importe qui dans le bundle web ou l'APK.
// localStorage peut être indisponible (navigation privée, stockage bloqué) :
// chaque accès est protégé, l'app redemande alors simplement le jeton.
const STORAGE_KEY = 'apiAccessToken';

export function getAccessToken(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setAccessToken(token: string): void {
  try {
    localStorage.setItem(STORAGE_KEY, token);
  } catch {
    // Stockage indisponible : le jeton ne survivra pas au rechargement.
  }
}

export function clearAccessToken(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Rien à nettoyer.
  }
}
