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
  // Betreiberentscheidung 14.09.2026: ohne gespeicherte Wahl folgt die App dem Dunkelmodus von
  // Browser, Handy oder Windows. Vorher (03.09.2026) fiel beides auf "light" zurueck, davor "dark".
  it("faellt fuer fehlende oder unbekannte Werte auf system zurueck", () => {
    expect(readStoredTheme(storageWith(null))).toBe("system");
    expect(readStoredTheme(storageWith("solarized"))).toBe("system");
    expect(readStoredTheme(null)).toBe("system");
  });
  it("faellt auch auf system zurueck, wenn der Speicher wirft (privates Fenster)", () => {
    const throwing = { getItem: () => { throw new Error("denied"); } };
    expect(readStoredTheme(throwing)).toBe("system");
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
    querySelectorAll: (sel: string) => (sel === 'meta[name="theme-color"]' ? metas.slice() : []),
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
  it("stamps the WHOLE media-scoped pair the document ships", () => {
    // The served <head> carries two: one under (prefers-color-scheme: dark), one under
    // (prefers-color-scheme: light). The browser reads the one matching the OS, so a choice that
    // reaches only the first tag is a choice the browser never sees.
    const { doc, metas } = fakeDocument();
    metas.push({ name: "theme-color", content: THEME_COLORS.dark });
    metas.push({ name: "theme-color", content: THEME_COLORS.light });
    applyTheme(doc, "dark");
    expect(metas.map((m) => m.content)).toEqual([THEME_COLORS.dark, THEME_COLORS.dark]);
    applyTheme(doc, "light");
    expect(metas.map((m) => m.content)).toEqual([THEME_COLORS.light, THEME_COLORS.light]);
    expect(metas).toHaveLength(2); // never appends when tags already exist
  });
});

describe("THEME_NO_FLASH_SCRIPT", () => {
  it("embeds the storage key and keeps a LIGHT last resort", () => {
    expect(THEME_NO_FLASH_SCRIPT).toContain(THEME_STORAGE_KEY);
    expect(THEME_NO_FLASH_SCRIPT).toContain("catch");
    // Nur wenn auch matchMedia wirft, bleibt es beim hellen Rueckfall.
    expect(THEME_NO_FLASH_SCRIPT).toContain("dataset.theme='light'");
  });

  // Execute the inline script against a stubbed window/document sandbox —
  // the exact string that ships in <head> is what runs here.
  const run = (stored: string | null | Error, osDark: boolean | Error) => {
    const sandbox = {
      localStorage: { getItem: () => { if (stored instanceof Error) throw stored; return stored; } },
      matchMedia: () => { if (osDark instanceof Error) throw osDark; return { matches: osDark }; },
      document: { documentElement: { dataset: {} as Record<string, string> } },
    };
    new Function("localStorage", "matchMedia", "document", THEME_NO_FLASH_SCRIPT)(
      sandbox.localStorage,
      sandbox.matchMedia,
      sandbox.document,
    );
    return sandbox.document.documentElement.dataset.theme;
  };

  it("folgt ohne gespeicherte Wahl dem Dunkelmodus des Geraets (Skript-Semantik)", () => {
    // Der Kern der Aenderung vom 14.09.2026: kein Eintrag → das System entscheidet.
    expect(run(null, true)).toBe("dark");
    expect(run(null, false)).toBe("light");
    expect(run("system", true)).toBe("dark");
    expect(run("system", false)).toBe("light");
    expect(run("solarized", true)).toBe("dark"); // unbekannter Wert wie kein Wert
  });
  it("eine ausdrueckliche Wahl schlaegt das System", () => {
    expect(run("light", true)).toBe("light");
    expect(run("dark", false)).toBe("dark");
  });
  it("blockierter Speicher folgt dem System; nur ein werfendes matchMedia faellt auf hell", () => {
    expect(run(new Error("denied"), true)).toBe("dark");
    expect(run(new Error("denied"), false)).toBe("light");
    expect(run(null, new Error("no matchMedia"))).toBe("light");
    expect(run("dark", new Error("no matchMedia"))).toBe("dark"); // dunkel braucht matchMedia nicht
  });
});
