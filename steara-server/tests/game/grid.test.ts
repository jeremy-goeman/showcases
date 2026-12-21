import { describe, expect, it } from "vitest";
import { cellKey, cellOf, neighborhoodKeys } from "../../src/game/grid";

describe("grid", () => {
  it("frontières de cellules exactes", () => {
    expect(cellOf(0, 0, 2000)).toEqual({ cx: 0, cy: 0 });
    expect(cellOf(1999, 1999, 2000)).toEqual({ cx: 0, cy: 0 });
    expect(cellOf(2000, 0, 2000)).toEqual({ cx: 1, cy: 0 });
    expect(cellOf(0, 4500, 2000)).toEqual({ cx: 0, cy: 2 });
  });

  it("coordonnées négatives : cellule -1, pas de cellule 0 double largeur", () => {
    expect(cellOf(-1, -1, 2000)).toEqual({ cx: -1, cy: -1 });
    expect(cellOf(-2000, 0, 2000)).toEqual({ cx: -1, cy: 0 });
    expect(cellOf(-2001, 0, 2000)).toEqual({ cx: -2, cy: 0 });
  });

  it("cellKey inclut la carte : deux cartes ne partagent jamais une cellule", () => {
    expect(cellKey(1, 0, 0)).toBe("1:0:0");
    expect(cellKey(2, 0, 0)).not.toBe(cellKey(1, 0, 0));
  });

  it("neighborhoodKeys : 9 clés uniques, cellule centrale incluse", () => {
    const keys = neighborhoodKeys(1, 5, 5);
    expect(keys).toHaveLength(9);
    expect(new Set(keys).size).toBe(9);
    expect(keys).toContain("1:5:5");
    expect(keys).toContain("1:4:4");
    expect(keys).toContain("1:6:6");
    expect(keys).not.toContain("1:7:5");
  });
});
