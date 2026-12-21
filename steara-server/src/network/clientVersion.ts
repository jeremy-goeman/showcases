// Contrôle de la version du client (26/10/2026, par plateforme le 26/10/2026) : pur, testable sans réseau.
//
// Un numéro de build entier croissant, COMMUN à toutes les plateformes (il représente la compatibilité avec le protocole du serveur), mais un minimum, un « recommandé » et un lien de
// mise à jour PAR PLATEFORME : une version mobile met du temps à passer la validation des stores, on relève donc le minimum du PC tout de suite et celui du mobile quand la version y est publiée.

export const PLATFORMS = ["pc", "android", "ios"] as const;
export type ClientPlatform = (typeof PLATFORMS)[number];

/** Règles de version d'UNE plateforme. `min` 0 = pas de contrôle ; `recommended` 0 = rien à recommander. */
export interface ClientVersionRule {
  min: number;
  recommended: number;
  updateUrl: string;
}
export type ClientVersionTable = Record<ClientPlatform, ClientVersionRule>;

/** Plateforme annoncée par le client (nom du système, ex. « Android », « iOS », « Windows ») : tout ce qui n'est ni Android ni iOS est un PC (Windows, macOS, Linux, web). Pure. */
export function platformFamily(name: unknown): ClientPlatform {
  const low = typeof name === "string" ? name.toLowerCase() : "";
  if (low === "android") return "android";
  if (low === "ios") return "ios";
  return "pc";
}

function readCount(raw: string | undefined, fallback: number): number {
  if (raw === undefined || raw.trim() === "") return fallback;
  const value = Number(raw);
  return Number.isInteger(value) && value >= 0 ? value : fallback;
}

/**
 * Construit le tableau des règles depuis l'environnement. Pour chaque plateforme (suffixe `_PC`, `_ANDROID`, `_IOS`), la valeur propre l'emporte, sinon la valeur COMMUNE :
 * `MIN_CLIENT_BUILD` (défaut 1), `RECOMMENDED_CLIENT_BUILD` (défaut 0), `CLIENT_UPDATE_URL` (défaut vide). Pure.
 */
export function buildClientVersions(env: Record<string, string | undefined>): ClientVersionTable {
  const common = {
    min: readCount(env.MIN_CLIENT_BUILD, 1),
    recommended: readCount(env.RECOMMENDED_CLIENT_BUILD, 0),
    updateUrl: env.CLIENT_UPDATE_URL ?? "",
  };
  const rule = (platform: ClientPlatform): ClientVersionRule => {
    const suffix = platform.toUpperCase();
    return {
      min: readCount(env[`MIN_CLIENT_BUILD_${suffix}`], common.min),
      recommended: readCount(env[`RECOMMENDED_CLIENT_BUILD_${suffix}`], common.recommended),
      updateUrl: env[`CLIENT_UPDATE_URL_${suffix}`] ?? common.updateUrl,
    };
  };
  return { pc: rule("pc"), android: rule("android"), ios: rule("ios") };
}

/** Une version annoncée dans l'admin (table `client_releases`). `published` = visible des joueurs ; `require` = plateformes où elle devient le build minimal. */
export interface ClientRelease {
  build: number;
  label: string;
  notes: string;
  /** Date de sortie, ms epoch. */
  releasedAt: number;
  published: boolean;
  require: Record<ClientPlatform, boolean>;
}

/** Une version telle que l'envoie `server_hello` aux joueurs (jamais les drapeaux d'exigence). */
export interface ClientReleaseNote {
  build: number;
  label: string;
  notes: string;
  releasedAt: number;
}

/** Nombre de versions envoyées dans `server_hello` : les plus récentes, les anciennes n'intéressent plus personne. */
export const MAX_ANNOUNCED_RELEASES = 10;

/**
 * Règles de version AVEC les versions de l'admin (05/11/2026). Annoncer ne bloque personne : une version publiée devient seulement le build « recommandé » (bandeau
 * « nouvelle version disponible »). Elle ne devient le MINIMUM d'une plateforme que si l'admin a coché « exiger » pour cette plateforme. Le `.env` reste le plancher :
 * on ne prend jamais une valeur plus basse que lui. Pure.
 */
export function applyReleases(base: ClientVersionTable, releases: readonly ClientRelease[]): ClientVersionTable {
  const published = releases.filter((r) => r.published);
  const latest = published.reduce((max, r) => Math.max(max, r.build), 0);
  const rule = (platform: ClientPlatform): ClientVersionRule => {
    const required = published.filter((r) => r.require[platform]).reduce((max, r) => Math.max(max, r.build), 0);
    return { ...base[platform], min: Math.max(base[platform].min, required), recommended: Math.max(base[platform].recommended, latest) };
  };
  return { pc: rule("pc"), android: rule("android"), ios: rule("ios") };
}

/** Les notes de version envoyées aux joueurs : publiées seulement, de la plus récente à la plus ancienne, plafonnées. Pure. */
export function announcedReleases(releases: readonly ClientRelease[]): ClientReleaseNote[] {
  return releases
    .filter((r) => r.published)
    .sort((a, b) => b.build - a.build)
    .slice(0, MAX_ANNOUNCED_RELEASES)
    .map(({ build, label, notes, releasedAt }) => ({ build, label, notes, releasedAt }));
}

/** Le client est-il trop ancien ? Un numéro absent ou invalide compte comme trop ancien (anciens clients qui ne l'envoient pas) ; `minBuild` à 0 désactive le contrôle. */
export function isClientOutdated(clientBuild: unknown, minBuild: number): boolean {
  if (minBuild <= 0) {
    return false;
  }
  return typeof clientBuild !== "number" || !Number.isInteger(clientBuild) || clientBuild < minBuild;
}
