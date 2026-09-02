import { describe, it, expect } from "vitest";
import { OG_KINDS, ogKindLabel } from "./og-kind";
import type { OgKind } from "./og-kind";
import type { PageLang } from "./i18n-seo";

/**
 * ── Every card kicker must be translatable, or deliberately not ────────────────────────────
 *
 * `news` shipped as L("Weather news") — a label with NO key at all. It therefore read
 * "Weather news" on all 34 language cards, while the footer link had said "Wetternachrichten",
 * "気象ニュース" and "أخبار الطقس" the whole time. A missing key is invisible to every coverage
 * test in the repo, because nothing is missing: the English string is right there.
 *
 * So the rule is about INTENT, not coverage: a kicker either resolves through a key, or it is
 * on the list below with a reason. Adding a kind without either fails here.
 */
const DELIBERATELY_ENGLISH: Partial<Record<OgKind, string>> = {
  faq: "FAQ is the abbreviation used as-is in every language we ship.",
  brand: "The brand line. A tagline is not translated word for word.",
};

describe("OG card kickers", () => {
  it("every kind either carries a key or is listed as deliberately English", () => {
    const bare: string[] = [];
    for (const [kind, spec] of Object.entries(OG_KINDS)) {
      const l = spec.label as { en: string; ps?: string; ui?: string; seo?: string; hub?: string };
      const hasKey = Boolean(l.ps || l.ui || l.seo || l.hub);
      if (!hasKey && !(kind in DELIBERATELY_ENGLISH)) bare.push(`${kind} ("${l.en}")`);
    }
    expect(bare, `no translation key and no documented reason: ${bare.join(", ")}`).toEqual([]);
  });

  it("resolves to something other than English where a key exists", () => {
    // A key that never wins is worse than no key: it looks like a fix. `ski` is the case that
    // taught this — ps answers "Ski" in German, French and Japanese too, so adding nav.ski
    // ("Skiwetter") would have been dead code. It is therefore NOT in this check.
    // `outdoor` is deliberately absent for the same reason as `ski`: outdoor.crumb answers
    // "Outdoor" in German because that IS the German word here. "Differs from English" is not
    // the same test as "is translated", and only the kinds below actually differ.
    for (const kind of ["news", "airport", "weather", "beach"] as OgKind[]) {
      const en = ogKindLabel(kind, "en" as PageLang);
      expect(ogKindLabel(kind, "de" as PageLang), `${kind} stays English in German`).not.toBe(en);
      expect(ogKindLabel(kind, "ja" as PageLang), `${kind} stays English in Japanese`).not.toBe(en);
    }
  });
});
