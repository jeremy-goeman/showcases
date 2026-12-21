import { describe, expect, it } from "vitest";
import { buildClientVersions, isClientOutdated, platformFamily } from "../../src/network/clientVersion";

describe("isClientOutdated", () => {
  it("un build inférieur au minimum, absent ou invalide est trop ancien", () => {
    expect(isClientOutdated(4, 5)).toBe(true);
    expect(isClientOutdated(undefined, 5)).toBe(true);
    expect(isClientOutdated("5", 5)).toBe(true);
    expect(isClientOutdated(5.5, 5)).toBe(true);
    expect(isClientOutdated(null, 1)).toBe(true);
  });

  it("un build égal ou supérieur est accepté", () => {
    expect(isClientOutdated(5, 5)).toBe(false);
    expect(isClientOutdated(12, 5)).toBe(false);
  });

  it("minimum à 0 : le contrôle est désactivé", () => {
    expect(isClientOutdated(undefined, 0)).toBe(false);
    expect(isClientOutdated(1, 0)).toBe(false);
  });
});

describe("platformFamily", () => {
  it("Android et iOS ont leur famille, tout le reste est un PC", () => {
    expect(platformFamily("Android")).toBe("android");
    expect(platformFamily("iOS")).toBe("ios");
    for (const name of ["Windows", "macOS", "Linux", "Web", "", undefined, 12, null]) {
      expect(platformFamily(name)).toBe("pc");
    }
  });
});

describe("buildClientVersions", () => {
  it("valeurs par défaut : minimum 1, rien de recommandé, pas de lien", () => {
    const table = buildClientVersions({});
    for (const platform of ["pc", "android", "ios"] as const) {
      expect(table[platform]).toEqual({ min: 1, recommended: 0, updateUrl: "" });
    }
  });

  it("une valeur commune s'applique à toutes les plateformes", () => {
    const table = buildClientVersions({ MIN_CLIENT_BUILD: "4", RECOMMENDED_CLIENT_BUILD: "6", CLIENT_UPDATE_URL: "https://x.test" });
    expect(table.pc).toEqual(table.android);
    expect(table.ios).toEqual({ min: 4, recommended: 6, updateUrl: "https://x.test" });
  });

  it("une valeur par plateforme l'emporte sur la valeur commune (0 compris : pas de contrôle)", () => {
    const table = buildClientVersions({ MIN_CLIENT_BUILD: "4", MIN_CLIENT_BUILD_ANDROID: "2", MIN_CLIENT_BUILD_IOS: "0", CLIENT_UPDATE_URL_ANDROID: "https://play.google.com/x" });
    expect(table.pc.min).toBe(4);
    expect(table.android).toEqual({ min: 2, recommended: 0, updateUrl: "https://play.google.com/x" });
    expect(table.ios.min).toBe(0);
  });

  it("une valeur invalide retombe sur le défaut", () => {
    const table = buildClientVersions({ MIN_CLIENT_BUILD: "abc", RECOMMENDED_CLIENT_BUILD: "-3", MIN_CLIENT_BUILD_PC: "1.5", MIN_CLIENT_BUILD_IOS: " " });
    expect(table.pc.min).toBe(1);
    expect(table.ios.min).toBe(1);
    expect(table.android).toEqual({ min: 1, recommended: 0, updateUrl: "" });
  });
});
