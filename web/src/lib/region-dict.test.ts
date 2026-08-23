// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { regionDict } from "@/lib/region-dict";
import { REGION_NAME_PINS } from "@/lib/region-names";

// The seed exists because `Intl.DisplayNames` answers with whatever CLDR the RUNTIME carries,
// which is not the same in Node and in a browser. Two failure modes, measured 2026-08-23:
// four codes are spelled differently everywhere (pinned), and a browser can carry NO data for a
// language at all — Electron 42 has none for Icelandic, so it rendered /is/ pages in English
// for all 255 codes while the server rendered Icelandic. The server therefore serializes the
// route language's table into the page and the client reads THAT, not its own ICU.
//
// These tests cover the contract end to end: the table the server builds, the island the seed
// component emits, and the reader inside localizedCountry that has to pick it up during the
// hydration render — including the case that matters, where the runtime's own ICU disagrees.
const LANGS = "en de fr es it pt nl pl ru uk ro el cs sk hu sv da fi nb bg hr sl lt lv et ca is tr ar fa ja zh ko vi".split(" ");

describe("the region table the server seeds", () => {
  it("names every country the runtime knows, in the asked-for language", () => {
    const de = regionDict("de");
    expect(Object.keys(de).length).toBeGreaterThan(240);
    expect(de.DE).toBe("Deutschland");
    expect(de.FR).toBe("Frankreich");
    expect(de.IS).toBe("Island");
  });

  it("carries the pinned spelling, so the two mechanisms cannot contradict each other", () => {
    for (const lang of LANGS) {
      const t = regionDict(lang);
      for (const cc of Object.keys(REGION_NAME_PINS)) {
        expect(t[cc], `${cc}/${lang}`).toBe(REGION_NAME_PINS[cc][lang]);
      }
    }
  });

  it("never seeds a code as its own name — an unnamed code must fall through, not lie", () => {
    const t = regionDict("de");
    for (const [cc, name] of Object.entries(t)) expect(name, cc).not.toBe(cc);
  });

  // ZZ is the trap: CLDR gives it a real-looking name ("Unbekannte Region"), so seeding it
  // would hand the client a placeholder that reads like a country. The others are groupings
  // and the i18n pseudo-locales.
  it("leaves out the codes that are not countries", () => {
    for (const lang of ["en", "de", "ja"]) {
      const t = regionDict(lang);
      for (const cc of ["ZZ", "XA", "XB", "EU", "EZ", "UN", "QO"]) {
        expect(t[cc], `${cc} must not be seeded (${lang})`).toBeUndefined();
      }
      // A deprecated ALIAS still names a real place, so it stays — a legacy code in the data
      // must not silently lose its name.
      expect(t.ZR, "deprecated aliases stay").toBeTruthy();
    }
  });

  it("is built for every shipped language and is stable across calls", () => {
    for (const lang of LANGS) expect(Object.keys(regionDict(lang)).length, lang).toBeGreaterThan(240);
    expect(regionDict("fr")).toBe(regionDict("fr")); // cached, same object
  });

  // The whole point is that the page can afford it. Numbers measured on 2026-08-23: German is
  // 5.2 KB, Greek 8.1 KB (the worst), on a localized page that already carries 88.7 KB of
  // inline UI dictionary. Guard the order of magnitude so nobody widens the table into a
  // payload problem without noticing.
  it("stays inside its byte budget in every language", () => {
    for (const lang of LANGS) {
      const bytes = Buffer.byteLength(JSON.stringify(regionDict(lang)), "utf8");
      expect(bytes, `${lang} seed is ${bytes} B`).toBeLessThan(12_000);
    }
  });
});

describe("the client reads the seeded table instead of its own ICU", () => {
  const ISLAND = (locale: string, table: Record<string, string>) => {
    const el = document.createElement("script");
    el.type = "application/json";
    el.dataset.wvRegions = locale;
    el.textContent = JSON.stringify(table);
    document.head.appendChild(el);
  };

  beforeEach(() => {
    document.querySelectorAll("script[data-wv-regions]").forEach((el) => el.remove());
    vi.resetModules();
  });
  afterEach(() => {
    document.querySelectorAll("script[data-wv-regions]").forEach((el) => el.remove());
  });

  it("prefers the seed over what Intl.DisplayNames would say", async () => {
    // A value no CLDR would produce, so a pass can only come from the island.
    ISLAND("de", { DE: "SEEDED-Deutschland" });
    const { localizedCountry } = await import("@/lib/place-i18n");
    expect(localizedCountry("DE", "de")).toBe("SEEDED-Deutschland");
  });

  it("resolves a regional code onto its base subtag, like the dictionary does", async () => {
    ISLAND("de", { DE: "SEEDED-Deutschland" });
    const { localizedCountry } = await import("@/lib/place-i18n");
    expect(localizedCountry("DE", "de-AT")).toBe("SEEDED-Deutschland");
  });

  it("falls through to the normal path for a code or language the seed does not cover", async () => {
    ISLAND("de", { DE: "SEEDED-Deutschland" });
    const { localizedCountry } = await import("@/lib/place-i18n");
    // Code absent from the island → ICU, as before.
    expect(localizedCountry("FR", "de")).toBe("Frankreich");
    // Language absent entirely → ICU, as before. This is what the English tree does.
    expect(localizedCountry("DE", "fr")).toBe("Allemagne");
  });

  it("survives a truncated island rather than failing the render", async () => {
    const el = document.createElement("script");
    el.type = "application/json";
    el.dataset.wvRegions = "de";
    el.textContent = '{"DE":"Deutsch';
    document.head.appendChild(el);
    const { localizedCountry } = await import("@/lib/place-i18n");
    expect(localizedCountry("DE", "de")).toBe("Deutschland");
  });

  // The reader runs during the HYDRATION render, before any effect — a lazy read of a data
  // island that is already in the parsed document. If it ever needed a mount to work it would
  // be useless, so pin that it answers on the very first call with no React involved at all.
  it("answers on the first call, with no mount and no effect", async () => {
    ISLAND("is", { US: "Bandaríkin" });
    const { localizedCountry } = await import("@/lib/place-i18n");
    expect(localizedCountry("US", "is")).toBe("Bandaríkin");
  });
});

describe("the seed component and the layout that emits it", () => {
  const ROOT = join(__dirname, "..");

  it("emits the island the reader looks for", () => {
    const src = readFileSync(join(ROOT, "components", "i18n", "RegionSeed.tsx"), "utf8");
    expect(src, "the reader queries script[data-wv-regions]").toMatch(/data-wv-regions=\{locale\}/);
    expect(src, "must be inert JSON, not an executable script").toMatch(/type="application\/json"/);
    // A country name containing "</script>" would otherwise break out of the element.
    expect(src, "must escape < before embedding").toMatch(/replace\(\/<\/g, "\\\\u003c"\)/);
  });

  it("is emitted for a localized route and NOT for the English one", () => {
    const src = readFileSync(join(ROOT, "components", "shell", "RootDocument.tsx"), "utf8");
    expect(src).toMatch(/<RegionSeed locale=\{seedLocale\} \/>/);
    // Same gate as the dictionary seed: English needs none (every browser has English region
    // data, and the four divergent codes are pinned), so it must stay behind the check.
    expect(src).toMatch(/seedLocale && seedLocale !== "en" \? <RegionSeed/);
  });
});
