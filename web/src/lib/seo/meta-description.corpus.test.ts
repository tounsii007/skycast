// The composer run over the REAL corpus — every hand-written lead in all four curated verticals,
// in all 34 languages (~46,000 lead/language pairs), against each vertical's real template.
//
// The unit test beside this one pins the algorithm on constructed inputs. This one is the guard
// that matters in production, because the failure mode is silent: a lead added later in a
// language that spaces its punctuation differently, or a template that grows a few words, would
// quietly start pushing the search-intent phrase out of the 160-character window, and nothing
// would break. Descriptions do not throw.
import { describe, it, expect } from "vitest";
import { composeMetaDesc } from "./meta-description";
import { surfDescOverride, SURF_DESC_OVERRIDE_SLUGS } from "./surf-desc-overrides";
import { skiDescOverride, SKI_DESC_OVERRIDE_SLUGS } from "./ski-desc-overrides";
import { beachDescOverride } from "./beach-desc-overrides";
import { mountainDescOverride } from "./mountain-desc-overrides";
import { TRANSLATION_LANGS } from "./i18n-seo";
import { curatedSlug } from "./curated";
import { ps } from "./i18n-seo-pages";
import { beachStrings } from "./beach-i18n";
import { skiStrings } from "./ski-i18n";
import { SKI, BEACHES } from "@/lib/travel-data";
import { MOUNTAINS } from "@/lib/mountains-data";

const LANGS = ["en", ...TRANSLATION_LANGS];

/** Each vertical's REAL template, resolved per language — not the English one for every language.
 *  The difference is not cosmetic: an English tail is full of spaces, so a word-boundary clamp
 *  always lands inside it, which hid a bug where a Japanese or Chinese tail (no spaces at all)
 *  was discarded whole. A corpus test that pairs localized leads with an English template is
 *  testing a combination that never ships. */
const VERTICALS = [
  {
    name: "surf",
    base: (l: string) => ps(l as never, "surfspot.metaDesc", { spot: "Namestring", country: "Portugal" }),
    leads: () => SURF_DESC_OVERRIDE_SLUGS.flatMap((s) => LANGS.map((l) => [`${s}/${l}`, l, surfDescOverride(s, l, "Namestring")] as const)),
  },
  {
    name: "ski",
    base: (l: string) => skiStrings(l)("metaDesc", { name: "Namestring", country: "Switzerland" }),
    leads: () => SKI_DESC_OVERRIDE_SLUGS.flatMap((s) => LANGS.map((l) => [`${s}/${l}`, l, skiDescOverride(s, l, "Namestring")] as const)),
  },
  {
    name: "beach",
    base: (l: string) => beachStrings(l)("metaDesc", { name: "Namestring", country: "Portugal" }),
    leads: () => BEACHES.map((r) => curatedSlug(r.name)).flatMap((s) => LANGS.map((l) => [`${s}/${l}`, l, beachDescOverride(s, l, "Namestring")] as const)),
  },
  {
    name: "summit",
    base: (l: string) => ps(l as never, "summit.metaDesc", { mountain: "Namestring", country: "France", height: "4808 m" }),
    leads: () => MOUNTAINS.map((m) => m.slug).flatMap((s) => LANGS.map((l) => [`${s}/${l}`, l, mountainDescOverride(s, l, "Namestring")] as const)),
  },
] as const;

/** How much of the template has to survive for the snippet to still say what the page is. */
const INTENT_CHARS = 24;

describe("composed meta descriptions over the real override corpus", () => {
  for (const v of VERTICALS) {
    describe(v.name, () => {
      /** [id, localized template for that language, lead] for every place that has one. */
      const rows = (): Array<[string, string, string]> =>
        v.leads().flatMap(([id, lang, lead]) => (lead ? [[id, v.base(lang), lead] as [string, string, string]] : []));

      const composed = () => rows().map(([id, base, lead]) => [id, base, composeMetaDesc(lead, base)] as const);

      it("never exceeds the 160-character snippet budget", () => {
        const over = composed()
          .filter(([, , out]) => out.length > 160)
          .map(([id, , out]) => `${id} (${out.length})`);
        expect(over).toEqual([]);
      });

      it("always keeps the opening of the template, in that page's own language", () => {
        // The reason the template is not simply replaced by the lead. A snippet that reads
        // beautifully and never says "surf report" stops matching the query it exists for.
        const lost = composed()
          .filter(([, base, out]) => !out.includes(base.slice(0, INTENT_CHARS)))
          .map(([id]) => id);
        expect(lost).toEqual([]);
      });

      it("opens with the place's own words, never with the shared template", () => {
        const templateFirst = composed()
          .filter(([, base, out]) => out.startsWith(base.slice(0, INTENT_CHARS)))
          .map(([id]) => id);
        expect(templateFirst).toEqual([]);
      });

      it("never leaves a doubled separator or stranded punctuation at the seam", () => {
        // THE SEAM CHECK IS SCOPED TO THE SEAM. It used to run `/[\s,;:]\s+—\s/u` over the whole
        // composed string, which finds that pattern anywhere — including deep inside the lead,
        // where in several languages it is correct punctuation rather than a defect.
        //
        // Measured on 30.08.2026: three of the 115 ski leads failed it, and none of the three had
        // anything wrong at the join. All three matched mid-lead on ordinary Cyrillic usage, where
        // a dash-introduced insertion is closed with ", —":
        //
        //   uk  …поблизу норвезького кордону, — це старт Васалоппету…
        //   ru  …высочайшей горой Германии — 2962 м, — и держит два района…
        //
        // A test whose name says "at the seam" and whose regex says "anywhere" will keep failing on
        // correct translations as the corpus grows into more languages, and each failure will look
        // like a data problem. The template's opening is already known here, so the seam can be
        // located exactly: it is the handful of characters before the template begins.
        //
        // The doubled-space and doubled-dash checks stay whole-string — those are wrong anywhere.
        const seams = composed()
          .filter(([, base, out]) => {
            if (out.includes("  ") || out.includes("— —")) return true;
            const at = out.indexOf(base.slice(0, INTENT_CHARS));
            // A missing template is the previous test's business, not this one's.
            if (at < 0) return false;
            return /[\s,;:]\s+—\s$/u.test(out.slice(Math.max(0, at - 8), at));
          })
          .map(([id]) => id);
        expect(seams).toEqual([]);
      });

      it("cuts most leads at a clause boundary rather than mid-word", () => {
        // Not all: a language whose first ~110 characters carry no punctuation at all (Dutch and
        // the Nordics stack compounds instead of clauses) has nothing to cut at, and an honest
        // ellipsis beats stranding a half-word. The ceiling is a tripwire for a change that
        // makes it worse, not a target.
        const all = composed();
        const ellipsis = all.filter(([, , out]) => out.includes("… — ")).length;
        expect(ellipsis / all.length).toBeLessThan(0.2);
      });
    });
  }

  it("gives no two places in a vertical the same description", () => {
    // The measurable form of the thin-content finding this work answers: before it, every place
    // in a vertical shipped ONE template sentence with two words swapped.
    const outs = SURF_DESC_OVERRIDE_SLUGS.map((s) => composeMetaDesc(surfDescOverride(s, "en", s), VERTICALS[0].base("en")));
    expect(new Set(outs).size).toBe(outs.length);
  });
});
