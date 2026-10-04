// Dasselbe Kriterium wie in ps-english-leak.guard.test.ts, angewandt auf die uebrigen
// SEO-Accessoren der Form `f(lang)(key)`.
//
// Gefunden hat es damit die vier `snowBand.*`-Etiketten der Skiansicht: „Powder day", „Fresh
// cover", „Dusting", „No snow" gab es nur auf EN und DE, also las die vorgelesene Schneezeile auf
// 32 Sprachen englisch (gemessen 04.10.2026). Es ist dieselbe Klasse wie `rainBand.*` in
// best-time und die Zusammenfassungs-Chips in ps(): eine spaetere Iteration ergaenzt eine
// Handvoll Etiketten, uebersetzt sie auf EN+DE, und das Sprachtor bleibt gruen, weil es per
// SPRACHE gilt und der Accessor per SCHLUESSEL zurueckfaellt.
//
// DER SCHLUESSELVORRAT kommt aus der QUELLE des jeweiligen *-i18n.ts, wird aber durch den
// Accessor verifiziert (`f("en")(k) !== k` beweist, dass es den Schluessel gibt). Ein Parser als
// blosser Kandidatenlieferant, dessen Treffer die Laufzeit bestaetigt, kann nicht luegen — ein
// Parser als AUTORITAET hat es in dieser Vertikale schon dreimal getan.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SEO_LANGS } from "./i18n-seo";
import { beachStrings } from "./beach-i18n";
import { skiStrings } from "./ski-i18n";
import { hubStrings } from "./hub-i18n";
import { bestTimeStrings } from "./best-time-i18n";
import { mapsStrings } from "./maps-i18n";
import { histStr } from "./history-locales";

const NON_LATIN = ["ar", "fa", "ja", "zh", "ko", "el", "ru", "uk", "bg"] as const;
const SURE_AT = 3;

type Lookup = (key: string) => string;

const FAMILIES: Array<{ name: string; src: string; acc: (lang: string) => Lookup; min: number }> = [
  { name: "beach", src: "src/lib/seo/beach-i18n.ts", acc: (l) => beachStrings(l), min: 50 },
  { name: "ski", src: "src/lib/seo/ski-i18n.ts", acc: (l) => skiStrings(l), min: 60 },
  { name: "hub", src: "src/lib/seo/hub-i18n.ts", acc: (l) => hubStrings(l), min: 100 },
  { name: "bestTime", src: "src/lib/seo/best-time-i18n.ts", acc: (l) => bestTimeStrings(l), min: 50 },
  { name: "maps", src: "src/lib/seo/maps-i18n.ts", acc: (l) => mapsStrings(l), min: 50 },
  { name: "history", src: "src/lib/seo/history-locales.ts", acc: (l) => (k: string) => histStr(l, k), min: 40 },
];

/** Jeder Bezeichner, der in der Datei als Objektschluessel auftaucht. Kandidaten, nichts weiter. */
function candidateKeys(src: string): string[] {
  const text = readFileSync(src, "utf8");
  const out = new Set<string>();
  for (const m of text.matchAll(/(?:^|[{,\s])"([A-Za-z][\w.]*)":/g)) out.add(m[1]);
  for (const m of text.matchAll(/(?:^|[{,\s])([A-Za-z][\w]*):\s*(?:"|`)/g)) out.add(m[1]);
  return [...out];
}

describe.each(FAMILIES)("$name: kein Etikett rendert in nicht-lateinischer Schrift englisch", (fam) => {
  const en = fam.acc("en");
  const keys = candidateKeys(fam.src).filter((k) => {
    const v = en(k);
    if (!v || v === k) return false;
    return v.replace(/\{[^}]*\}/g, "").replace(/[\s\d·—–:/,.%°|()-]/g, "").length >= 4;
  });

  it("findet den englischen Quellvorrat ueberhaupt", () => {
    expect(keys.length, `${fam.name}: nur ${keys.length} Schluessel erkannt`).toBeGreaterThanOrEqual(fam.min);
  });

  it("kein Schluessel ist in >= 3 nicht-lateinischen Sprachen englisch", () => {
    const lecks: string[] = [];
    for (const k of keys) {
      const v = en(k);
      const nonLatin = NON_LATIN.filter((l) => fam.acc(l)(k) === v);
      if (nonLatin.length >= SURE_AT) {
        const alle = SEO_LANGS.filter((l) => fam.acc(l)(k) === v);
        lecks.push(`${k} (${alle.length} Sprachen, davon ${nonLatin.length} nicht-lateinisch): ${JSON.stringify(v).slice(0, 56)}`);
      }
    }
    expect(lecks, `${fam.name} — englisch auf lokalisierten Seiten:\n  ${lecks.join("\n  ")}`).toEqual([]);
  });
});
