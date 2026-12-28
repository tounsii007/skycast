import { describe, it, expect } from "vitest";
import { SEO_LANGS } from "@/lib/seo/i18n-seo";
import { statusCopy, statusSentence, type StatusCopy } from "./status-copy";

// Die Vollstaendigkeit der Tabelle erzwingt schon der Compiler (`Record<PageLang, StatusCopy>`).
// Was er NICHT sieht, ist eine Sprache, die die englischen Saetze nur abgeschrieben hat — genau
// der Zustand, in dem `lib/ads/adblock.ts` 17 von 34 Sprachen lang gelebt hat, ohne dass ein
// Test, ein Lint oder ein Deckungslauf ihn gemeldet haette. Deshalb wird hier gegen den
// EN-WERT geprueft und nicht auf das Vorhandensein des Schluessels.

const KEYS = Object.keys(statusCopy("en")) as Array<keyof StatusCopy>;

describe("status-copy", () => {
  it("kennt jede SEO-Sprache", () => {
    for (const lang of SEO_LANGS) {
      expect(Object.keys(statusCopy(lang)).sort()).toEqual([...KEYS].sort());
    }
  });

  it("schreibt nirgends den englischen Satz ab", () => {
    const en = statusCopy("en");
    const abgeschrieben: string[] = [];
    // SEO_LANGS fuehrt Englisch nicht mit — die 33 Uebersetzungen stehen hier allein.
    for (const lang of SEO_LANGS) {
      const c = statusCopy(lang);
      for (const k of KEYS) if (c[k] === en[k]) abgeschrieben.push(`${lang}.${String(k)}`);
    }
    expect(abgeschrieben).toEqual([]);
  });

  it("laesst keinen Wert leer", () => {
    for (const lang of SEO_LANGS) {
      const c = statusCopy(lang);
      for (const k of KEYS) expect(c[k].trim().length, `${lang}.${String(k)}`).toBeGreaterThan(0);
    }
  });

  it("setzt die Auslassungspunkte ohne Leerzeichen davor — die Hausschreibung", () => {
    // 782 zu 53 im Bestand gemessen; eine zweite Konvention waere im Diff unsichtbar.
    for (const lang of SEO_LANGS) {
      const s = statusCopy(lang).loadingWarnings;
      expect(s.endsWith("…"), `${lang}: endet nicht auf Auslassungspunkte`).toBe(true);
      expect(s.endsWith(" …"), `${lang}: Leerzeichen vor den Auslassungspunkten`).toBe(false);
    }
  });

  it("statusSentence trennt die drei Zustaende und schweigt bei ok", () => {
    // Der Vertrag, an dem WarningStatus und CountryWarningsView haengen. Faellt er, sagen die
    // beiden beim selben Zustand Verschiedenes — und der Unterschied zwischen „nicht geprueft"
    // und „hier gibt es gar keinen Dienst" ist genau der, auf den es ankommt.
    for (const lang of SEO_LANGS) {
      const c = statusCopy(lang);
      expect(statusSentence("ok", lang)).toBeNull();
      expect(statusSentence("loading", lang)).toBe(c.loadingWarnings);
      expect(statusSentence("unavailable", lang)).toBe(c.warningsUnavailable);
      expect(statusSentence("unsupported", lang)).toBe(c.warningsUnsupported);
      expect(c.warningsUnsupported).not.toBe(c.warningsUnavailable);
    }
  });

  it("faellt fuer einen vollen Sprachtag auf die Grundsprache zurueck", () => {
    expect(statusCopy("de-AT")).toEqual(statusCopy("de"));
    expect(statusCopy("pt-BR")).toEqual(statusCopy("pt"));
    expect(statusCopy("kl-GL")).toEqual(statusCopy("en"));
  });
});
