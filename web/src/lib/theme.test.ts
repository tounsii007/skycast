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
  it("falls back to dark (brand default) for absent or invalid values", () => {
    expect(readStoredTheme(storageWith(null))).toBe("dark");
    expect(readStoredTheme(storageWith("solarized"))).toBe("dark");
    expect(readStoredTheme(null)).toBe("dark");
  });
  it("falls back to dark when storage throws (private mode)", () => {
    const throwing = { getItem: () => { throw new Error("denied"); } };
    expect(readStoredTheme(throwing)).toBe("dark");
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
  it("embeds the storage key and defaults to dark on failure", () => {
    expect(THEME_NO_FLASH_SCRIPT).toContain(THEME_STORAGE_KEY);
    expect(THEME_NO_FLASH_SCRIPT).toContain("catch");
    expect(THEME_NO_FLASH_SCRIPT).toContain("'dark'");
  });
  it("resolves light for stored=light and for system+light-OS (script semantics)", () => {
    // Execute the inline script against a stubbed window/document sandbox —
    // the exact string that ships in <head> is what runs here.
    const run = (stored: string | null, osLight: boolean) => {
      const sandbox = {
        localStorage: { getItem: () => stored },
        matchMedia: () => ({ matches: osLight }),
        document: { documentElement: { dataset: {} as Record<string, string> } },
      };
      new Function("localStorage", "matchMedia", "document", THEME_NO_FLASH_SCRIPT)(
        sandbox.localStorage,
        sandbox.matchMedia,
        sandbox.document,
      );
      return sandbox.document.documentElement.dataset.theme;
    };
    expect(run("light", false)).toBe("light");
    expect(run("system", true)).toBe("light");
    expect(run("system", false)).toBe("dark");
    expect(run(null, true)).toBe("dark"); // no choice → brand default, OS ignored
    expect(run("dark", true)).toBe("dark");
  });
});
