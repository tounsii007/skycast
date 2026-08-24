import { describe, it, expect } from "vitest";
import { SKI_RESORT_NAMES, localizedSkiName } from "./ski-names-l10n";
import { curatedSlug } from "./curated";
import { SKI } from "@/lib/travel-data";
import { localizedCity } from "@/lib/place-i18n";

// The nine SEO languages that render in a non-Latin script. SkiView resolved its display name
// through localizedCity(), whose tables are city-shaped — so 544 of the 546 resorts came back
// unchanged and every /<lang>/ski-weather/<slug> page showed a Latin name.
const NON_LATIN = ["zh", "ja", "ko", "ar", "fa", "el", "ru", "uk", "bg"] as const;
const SLUGS = SKI.map((r) => curatedSlug(r.name));

describe("ski-names-l10n coverage", () => {
  it("every resort has a row, and no row is orphaned", () => {
    const missing = SLUGS.filter((s) => !SKI_RESORT_NAMES[s]);
    expect(missing, `no row for ${missing.slice(0, 5)}`).toEqual([]);
    const orphans = Object.keys(SKI_RESORT_NAMES).filter((s) => !SLUGS.includes(s));
    expect(orphans, `row for a resort that no longer exists: ${orphans.slice(0, 5)}`).toEqual([]);
  });

  it("every non-Latin-script language names every resort", () => {
    for (const lang of NON_LATIN) {
      const missing = SLUGS.filter((s) => !SKI_RESORT_NAMES[s]?.[lang]);
      expect(missing.length, `${lang} missing ${missing.length} (e.g. ${missing.slice(0, 3)})`).toBe(0);
    }
  });

  it("no value is left as plain ASCII — an untranslated row hiding in plain sight", () => {
    for (const slug of SLUGS) {
      for (const lang of NON_LATIN) {
        const v = SKI_RESORT_NAMES[slug]![lang]!;
        expect(/^[\x20-\x7E]+$/.test(v), `${slug} [${lang}] is still Latin: ${v}`).toBe(false);
      }
    }
  });

  it("never contradicts a curated city exonym for the same place", () => {
    // Oukaïmeden and The Cedars already carry a natively reviewed Arabic spelling in the MENA
    // table. This table sits ABOVE localizedCity() in the fallback chain, so a divergent value
    // would make one place read two different ways depending on which view rendered it.
    //
    // EXCEPT when localizedCity's answer still contains Latin letters. That is not a curated
    // spelling, it is the base-strip composing one: "Banff (Sunshine)" finds "Banff",
    // translates it, and re-appends the English qualifier verbatim — 班夫 (Sunshine).
    // Overriding those half-localized strings is the whole point of keying this table by the
    // full name, so they must not count as something to agree with.
    const isCurated = (v: string) => !/[A-Za-z]/.test(v);
    for (const r of SKI) {
      const slug = curatedSlug(r.name);
      for (const lang of NON_LATIN) {
        const city = localizedCity(r.name, lang);
        const mine = SKI_RESORT_NAMES[slug]?.[lang];
        if (city !== r.name && mine && isCurated(city)) expect(mine, `${slug} [${lang}]`).toBe(city);
      }
    }
  });

  it("no value carries a raw ASCII double-quote (breaks the JSON-LD it feeds)", () => {
    for (const row of Object.values(SKI_RESORT_NAMES)) {
      for (const v of Object.values(row)) expect(v.includes('"')).toBe(false);
    }
  });

  it("resolves the resort name, and falls back to what the caller resolved", () => {
    expect(localizedSkiName("zermatt", "Zermatt", "zh")).toBe("采尔马特");
    expect(localizedSkiName("chamonix", "Chamonix", "ru")).toBe("Шамони");
    // East Asian resorts keep their own orthography.
    expect(localizedSkiName("hakuba", "Hakuba", "ja")).toBe("白馬");
    expect(localizedSkiName("yabuli", "Yabuli", "zh")).toBe("亚布力");
    expect(localizedSkiName("yongpyong", "Yongpyong", "ko")).toBe("용평");
    // Unknown slug -> the caller's fallback, unchanged.
    expect(localizedSkiName("no-such-resort", "Фallback", "ru")).toBe("Фallback");
  });

  it("leaves Latin-script languages on the caller's value (no row consulted)", () => {
    expect(localizedSkiName("zermatt", "Zermatt", "de")).toBe("Zermatt");
    expect(localizedSkiName("chamonix", "Chamonix", "en")).toBe("Chamonix");
  });
});
