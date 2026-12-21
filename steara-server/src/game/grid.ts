// Découpage de la carte en cellules (STEARA-004).
//
// Fonctions PURES — la taille de cellule est passée en paramètre
// (la valeur du projet vit dans config.ts : CELL_SIZE_PX).
// Une cellule est identifiée par la chaîne "mapId:cx:cy" : les cellules
// sont par carte, deux cartes ne partagent jamais une cellule.

export interface Cell {
  cx: number;
  cy: number;
}

/**
 * Cellule contenant le point (x, y). Math.floor gère correctement les
 * coordonnées négatives : x = -1 tombe dans la cellule -1, pas 0
 * (une division entière tronquée aurait créé une cellule "0" double
 * largeur à cheval sur l'origine).
 */
export function cellOf(x: number, y: number, cellSizePx: number): Cell {
  return {
    cx: Math.floor(x / cellSizePx),
    cy: Math.floor(y / cellSizePx),
  };
}

/** Clé d'une cellule : « carte:cx:cy », plus « :instance » dans un rêve (cf. game/instances.ts) — la cellule d'un rêveur n'est jamais celle d'un autre ni celle du monde.
 *  L'instance commune (0) garde la clé d'avant. */
export function cellKey(mapId: number, cx: number, cy: number, instance = 0): string {
  return instance === 0 ? `${mapId}:${cx}:${cy}` : `${mapId}:${cx}:${cy}:${instance}`;
}

/** Les 9 clés de la zone 3×3 centrée sur (cx, cy) — cellule courante incluse. */
export function neighborhoodKeys(mapId: number, cx: number, cy: number, instance = 0): string[] {
  const keys: string[] = [];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      keys.push(cellKey(mapId, cx + dx, cy + dy, instance));
    }
  }
  return keys;
}
