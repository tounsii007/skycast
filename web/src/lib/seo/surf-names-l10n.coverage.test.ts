import { describe, it, expect } from "vitest";
import { SURF_SPOT_NAMES, localizedSurfSpotName } from "./surf-names-l10n";
import { SURF_SPOTS } from "./surf-spots";
import { slugify } from "@/lib/slug";

// The nine SEO languages that render in a non-Latin script. Every break must carry a native name
// in all of them: SurfSpotView used to print spot.name RAW — not even via localizedCity() — so the
// H1, the breadcrumb, the FAQ and the BreadcrumbList JSON-LD were English on every /<lang>/ page.
const NON_LATIN = ["zh", "ja", "ko", "ar", "fa", "el", "ru", "uk", "bg"] as const;
const SLUGS = SURF_SPOTS.map((s) => slugify(s.name));

describe("surf-names-l10n coverage", () => {
  it("every break has a row, and no row is orphaned", () => {
    const missing = SLUGS.filter((s) => !SURF_SPOT_NAMES[s]);
    expect(missing, `no row for ${missing.slice(0, 5)}`).toEqual([]);
    const orphans = Object.keys(SURF_SPOT_NAMES).filter((s) => !SLUGS.includes(s));
    expect(orphans, `row for a break that no longer exists: ${orphans.slice(0, 5)}`).toEqual([]);
  });

  it("every non-Latin-script language names every break", () => {
    for (const lang of NON_LATIN) {
      const missing = SLUGS.filter((s) => !SURF_SPOT_NAMES[s]?.[lang]);
      expect(missing.length, `${lang} missing ${missing.length} (e.g. ${missing.slice(0, 3)})`).toBe(0);
    }
  });

  it("no value is left as plain ASCII — that would be an untranslated row hiding in plain sight", () => {
    for (const slug of SLUGS) {
      for (const lang of NON_LATIN) {
        const v = SURF_SPOT_NAMES[slug]![lang]!;
        expect(/^[\x20-\x7E]+$/.test(v), `${slug} [${lang}] is still Latin: ${v}`).toBe(false);
      }
    }
  });

  it("no value carries a raw ASCII double-quote (breaks the JSON-LD it feeds)", () => {
    for (const row of Object.values(SURF_SPOT_NAMES)) {
      for (const v of Object.values(row)) expect(v.includes('"')).toBe(false);
    }
  });

  it("resolves the break name, and falls back to English for an unknown slug", () => {
    expect(localizedSurfSpotName("nazare", "Nazaré", "zh")).toBe("纳扎雷");
    expect(localizedSurfSpotName("pipeline", "Pipeline", "ja")).toBe("パイプライン");
    expect(localizedSurfSpotName("teahupo-o", "Teahupoʻo", "ru")).toBe("Теахупоо");
    // East Asian breaks keep their own orthography rather than a back-transliteration.
    expect(localizedSurfSpotName("riyue-bay", "Riyue Bay", "zh")).toBe("日月湾");
    expect(localizedSurfSpotName("jungmun", "Jungmun", "ko")).toBe("중문");
    expect(localizedSurfSpotName("no-such-break", "Fallback", "ru")).toBe("Fallback");
  });

  it("leaves Latin-script languages on the English name (no row consulted)", () => {
    expect(localizedSurfSpotName("nazare", "Nazaré", "de")).toBe("Nazaré");
    expect(localizedSurfSpotName("pipeline", "Pipeline", "en")).toBe("Pipeline");
  });
});
