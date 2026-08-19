import { describe, it, expect } from "vitest";
import { OG_KINDS, ogKindLabel, ogKindChips, isOgKind, type OgKind } from "./og-kind";
import { ps } from "./i18n-seo-pages";
import { seoDict } from "./i18n-seo";
import { tstr } from "@/lib/i18n-server";
import { hubStrings } from "./hub-i18n";
import { TRANSLATION_LANGS, type PageLang } from "./i18n-seo";

// The social card is the ONE surface a searcher sees before the click, so a broken string here is
// invisible to every page test yet visible in every Discover/Twitter/Slack preview. Two failure
// modes are guarded:
//   1. a raw i18n key rendered as the label ("nowcast.breadcrumb" printed on the image) — both
//      ps() and tstr() echo the key back when it is missing, so an untested key degrades silently;
//   2. English leaking into a localized card, which is what the whole kind registry exists to fix.
const KINDS = Object.keys(OG_KINDS) as OgKind[];
const LANGS: PageLang[] = ["en", ...TRANSLATION_LANGS];

/** Resolve a label key exactly as og-kind does, but WITHOUT the English fallback, so the test can
 *  tell "the dictionary answered" apart from "the fallback saved us". */
function resolved(l: { seo?: string; ps?: string; ui?: string; hub?: string }, lang: PageLang): string | null {
  if (l.seo) {
    const v = (seoDict(lang) as unknown as Record<string, string>)[l.seo];
    if (v) return v;
  }
  if (l.ps) {
    const v = ps(lang, l.ps);
    if (v && v !== l.ps) return v;
  }
  if (l.ui) {
    const v = tstr(lang, l.ui);
    if (v && v !== l.ui) return v;
  }
  if (l.hub) {
    const v = hubStrings(lang)(l.hub);
    if (v && v !== l.hub) return v;
  }
  return null;
}

describe("OG kind registry", () => {
  it("every key it references actually exists in English", () => {
    const dead: string[] = [];
    for (const k of KINDS) {
      const spec = OG_KINDS[k];
      for (const [i, l] of [spec.label, ...(spec.chips ?? [])].entries()) {
        const keys = { seo: l.seo, ps: l.ps, ui: l.ui, hub: l.hub };
        // A label with no key at all is a deliberate English-only string (e.g. "FAQ").
        if (!keys.seo && !keys.ps && !keys.ui && !keys.hub) continue;
        if (resolved(keys, "en") === null) dead.push(`${k}[${i === 0 ? "label" : `chip${i - 1}`}] → ${l.seo ?? l.ps ?? l.ui ?? l.hub}`);
      }
    }
    expect(dead).toEqual([]);
  });

  it("never renders a raw i18n key in any of the 34 languages", () => {
    const raw: string[] = [];
    for (const lang of LANGS) {
      for (const k of KINDS) {
        for (const text of [ogKindLabel(k, lang), ...ogKindChips(k, lang)]) {
          expect(text.length).toBeGreaterThan(0);
          // A resolved string never looks like "family.key" — no spaces, a dot, all-ASCII.
          if (/^[a-z][a-zA-Z0-9]*(\.[a-zA-Z0-9]+)+$/.test(text)) raw.push(`${lang}/${k}: ${text}`);
        }
      }
    }
    expect(raw).toEqual([]);
  });

  it("keeps the chip row inside its one-line budget", () => {
    for (const lang of LANGS) {
      for (const k of KINDS) {
        const chips = ogKindChips(k, lang);
        expect(chips.length).toBeLessThanOrEqual(3);
        // First chip may exceed the budget on its own (dropping it would leave an empty row);
        // every FURTHER chip must have fit.
        const rest = chips.slice(1).reduce((n, c) => n + c.length, 0);
        expect(rest).toBeLessThanOrEqual(46);
      }
    }
  });

  it("labels are actually translated, not English echoes, for the big locales", () => {
    // Spot-check the kinds whose label comes from a dictionary: German must differ from English.
    const translated = ["nowcast", "fire", "weather", "heatstress", "mountain", "confidence"] as const;
    for (const k of translated) {
      expect(ogKindLabel(k, "de")).not.toBe(ogKindLabel(k, "en"));
    }
  });

  it("isOgKind accepts exactly the registry keys", () => {
    for (const k of KINDS) expect(isOgKind(k)).toBe(true);
    expect(isOgKind("not-a-kind")).toBe(false);
    expect(isOgKind("")).toBe(false);
  });

  it("every accent is a 6-digit hex — the pictograms append an alpha suffix", () => {
    for (const k of KINDS) {
      expect(OG_KINDS[k].accent).toMatch(/^#[0-9a-f]{6}$/);
      expect(OG_KINDS[k].accent2).toMatch(/^#[0-9a-f]{6}$/);
    }
  });
});
