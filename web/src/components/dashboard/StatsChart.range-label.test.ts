// Die Wetterstatistik zeigt STATS_DAYS Tage, und ihr Kopf sagt es: "Wetterstatistik · 4 Tage".
// Die Zahl kommt aus der Laenge der gezeigten Tage, die Beugung aus Intl.PluralRules. Das geht
// nur gut, wenn jede Sprache die Pluralkategorie, in die ihre Regel die 4 legt, AUCH ANBIETET —
// fehlt sie, faellt pluralFrom still auf `other` zurueck, und im Russischen stuende dann
// "4 дней" statt "4 дня", im Arabischen die falsche Zahlform. Dieser Test haelt das fest.
import { describe, expect, it } from "vitest";
import { LOCALES, localeTag } from "@/lib/i18n";
import { tFor } from "@/lib/i18n-server";
import { parsePluralForms, pluralFrom } from "@/lib/plural";
import { fmtNum } from "@/lib/units";
import { STATS_DAYS } from "./StatsChart";

describe("Wetterstatistik-Kopf fuer die gezeigten Tage", () => {
  it("zeigt vier Tage", () => {
    expect(STATS_DAYS).toBe(4);
  });

  const en = tFor("en")("sec.statsRange");

  for (const { code } of LOCALES) {
    it(`${code}: die Pluralform fuer ${STATS_DAYS} ist uebersetzt und kommt ohne Rueckfall aus`, () => {
      const tag = localeTag(code);
      const spec = tFor(code)("sec.statsRange");
      // Der Schluessel ist aufgeloest, nicht roh durchgereicht …
      expect(spec).not.toBe("sec.statsRange");
      // … und ausserhalb des Englischen (en, en-US …) nicht der englische Text.
      if (!code.startsWith("en")) expect(spec).not.toBe(en);

      // Die Kategorie, in die diese Sprache die 4 legt, steht wirklich im Wert.
      const cat = new Intl.PluralRules(tag).select(STATS_DAYS);
      expect(parsePluralForms(spec)[cat], `${code} braucht die Form "${cat}" fuer ${STATS_DAYS}`).toBeTruthy();

      const label = pluralFrom(tag, STATS_DAYS, spec, (n) => fmtNum(n, tag));
      expect(label).toContain(fmtNum(STATS_DAYS, tag));
      expect(label).not.toContain("{n}");
      expect(label).not.toMatch(/\b16\b/);
    });
  }
});
