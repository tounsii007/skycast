import { describe, expect, it } from "vitest";
import {
  applyTheme,
  isThemePreference,
  readStoredTheme,
  resolveTheme,
  THEME_COLORS,
  THEME_NO_FLASH_SCRIPT,
  THEME_STORAGE_KEY,
} from "./theme";

const storageWith = (value: string | null): Pick<Storage, "getItem"> => ({
  getItem: (key: string) => (key === THEME_STORAGE_KEY ? value : null),
});

describe("isThemePreference", () => {
  it("accepts exactly the three preferences", () => {
    expect(isThemePreference("dark")).toBe(true);
    expect(isThemePreference("light")).toBe(true);
    expect(isThemePreference("system")).toBe(true);
  });
  it("rejects junk, legacy values and non-strings", () => {
    for (const v of ["", "auto", "DARK", "night", null, undefined, 1, {}]) {
      expect(isThemePreference(v)).toBe(false);
    }
  });
});

describe("readStoredTheme", () => {
  it("returns the stored preference when valid", () => {
    expect(readStoredTheme(storageWith("light"))).toBe("light");
    expect(readStoredTheme(storageWith("system"))).toBe("system");
  });
  // Betreiberentscheidung 03.09.2026: "beim Besuchen der Seite sollte standardmaessig der helle
  // Hintergrund aktiviert und nicht der dunklere". Vorher fiel beides auf "dark" zurueck.
  it("faellt fuer fehlende oder unbekannte Werte auf hell zurueck", () => {
    expect(readStoredTheme(storageWith(null))).toBe("light");
    expect(readStoredTheme(storageWith("solarized"))).toBe("light");
    expect(readStoredTheme(null)).toBe("light");
  });
  it("faellt auch auf hell zurueck, wenn der Speicher wirft (privates Fenster)", () => {
    const throwing = { getItem: () => { throw new Error("denied"); } };
    expect(readStoredTheme(throwing)).toBe("light");
  });
});

describe("resolveTheme", () => {
  it("explicit preferences ignore the system", () => {
    expect(resolveTheme("dark", false)).toBe("dark");
    expect(resolveTheme("light", true)).toBe("light");
  });
  it("system follows prefers-color-scheme", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
  });
});

// @vitest-environment jsdom is not needed: these run in the default Node env
// via a minimal fake Document — applyTheme only touches documentElement.dataset
// and one meta tag, and staying environment-agnostic keeps this file in the
// fast lane.
function fakeDocument() {
  const metas: Array<{ name: string; content: string }> = [];
  const doc = {
    documentElement: { dataset: {} as Record<string, string> },
    head: {
      appendChild: (el: { name: string; content: string }) => {
        metas.push(el);
      },
    },
    querySelector: (sel: string) =>
      sel === 'meta[name="theme-color"]' ? (metas[0] ?? null) : null,
    createElement: () => ({ name: "", content: "" }),
  } as unknown as Document;
  return { doc, metas };
}

describe("applyTheme", () => {
  it("stamps data-theme and creates the theme-color meta", () => {
    const { doc, metas } = fakeDocument();
    applyTheme(doc, "light");
    expect(doc.documentElement.dataset.theme).toBe("light");
    expect(metas).toHaveLength(1);
    expect(metas[0].content).toBe(THEME_COLORS.light);
  });
  it("is idempotent and re-targets the existing meta on theme change", () => {
    const { doc, metas } = fakeDocument();
    applyTheme(doc, "light");
    applyTheme(doc, "dark");
    applyTheme(doc, "dark");
    expect(metas).toHaveLength(1); // reused, not duplicated
    expect(metas[0].content).toBe(THEME_COLORS.dark);
    expect(doc.documentElement.dataset.theme).toBe("dark");
  });
});

describe("THEME_NO_FLASH_SCRIPT", () => {
  it("embeds the storage key and defaults to LIGHT on failure", () => {
    expect(THEME_NO_FLASH_SCRIPT).toContain(THEME_STORAGE_KEY);
    expect(THEME_NO_FLASH_SCRIPT).toContain("catch");
    // Der catch-Zweig ist der Rueckfall bei geworfenem Speicher — er muss hell sein.
    expect(THEME_NO_FLASH_SCRIPT).toContain("dataset.theme='light'");
  });
  it("loest nur bei ausdruecklichem Wunsch auf dunkel auf (Skript-Semantik)", () => {
    // Execute the inline script against a stubbed window/document sandbox —
    // the exact string that ships in <head> is what runs here.
    // ACHTUNG: das Skript fragt seit 03.09.2026 `prefers-color-scheme: DARK` ab, vorher `light`.
    // Der Wahrheitswert der Attrappe hat damit die umgekehrte Bedeutung.
    const run = (stored: string | null, osDark: boolean) => {
      const sandbox = {
        localStorage: { getItem: () => stored },
        matchMedia: () => ({ matches: osDark }),
        document: { documentElement: { dataset: {} as Record<string, string> } },
      };
      new Function("localStorage", "matchMedia", "document", THEME_NO_FLASH_SCRIPT)(
        sandbox.localStorage,
        sandbox.matchMedia,
        sandbox.document,
      );
      return sandbox.document.documentElement.dataset.theme;
    };
    expect(run("light", true)).toBe("light");   // ausdruecklich hell schlaegt das System
    expect(run("dark", false)).toBe("dark");    // ausdruecklich dunkel schlaegt das System
    expect(run("system", true)).toBe("dark");   // `system` folgt dem System weiterhin
    expect(run("system", false)).toBe("light");
    // Der Kern der Aenderung: OHNE gespeicherte Wahl ist es hell, auch wenn das
    // Betriebssystem dunkel will. Das ist ausdruecklich so entschieden, nicht `system`.
    expect(run(null, true)).toBe("light");
    expect(run(null, false)).toBe("light");
    expect(run("solarized", true)).toBe("light"); // unbekannter Wert wie kein Wert
  });
});
