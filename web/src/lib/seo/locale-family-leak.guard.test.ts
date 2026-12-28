// Das Schrift-Kriterium aus ps-english-leak.guard.test.ts, ausgedehnt auf die uebrigen
// i18n-Familien — die, die bei der Vollpruefung am 04.10.2026 sauber WAREN.
//
// Warum ein Waechter fuer etwas, das keinen Befund hatte: die drei Lecks dieser Runde
// (`rainBand.*`, `snowBand.*`, die zehn Zusammenfassungs-Chips) sind alle auf dieselbe Weise
// entstanden — eine spaetere Iteration ergaenzt eine Handvoll Etiketten, uebersetzt sie auf
// EN+DE, und das Sprachtor bleibt gruen, weil es per SPRACHE gilt und der Accessor per SCHLUESSEL
// zurueckfaellt. Jede dieser Familien kann morgen dasselbe erleben. Eine Messung sagt, wie es
// heute steht; ein Waechter sagt, dass es so bleibt.
//
// DAS KRITERIUM. Nicht „Wert gleich dem englischen" — das waere voller Fehlalarme: ein
// niederlaendisches „Total", ein italienisches „Home", ein spanisches „Asia" sind echte
// Uebersetzungen, und 69 der 82 Treffer der ersten Messung waren genau das. Gezaehlt wird nur,
// was auch in drei oder mehr der neun nicht lateinisch schreibenden Sprachen Zeichen fuer Zeichen
// englisch ist. „Longest dry stretch" ist kein japanisches Wort.
import { describe, expect, it } from "vitest";
import { SEO_LANGS } from "./i18n-seo";
import { CR_I18N } from "./climate-risk-i18n";
import { aht, AIR_HISTORY_EN_KEYS } from "./air-history-i18n";
import { legalT, LEGAL_KEYS } from "@/lib/legal-i18n";
import { CONDITIONS, UV_LABELS, AQI_LABELS } from "@/lib/weather-i18n";
import { hourlyTableStrings } from "@/lib/hourly-table-i18n";
import { DICTS, localizedBlurb } from "./blurb-i18n";

const NON_LATIN = ["ar", "fa", "ja", "zh", "ko", "el", "ru", "uk", "bg"] as const;
const SURE_AT = 3;

const relevant = (s: unknown): s is string =>
  typeof s === "string" && s.replace(/\{[^}]*\}/g, "").replace(/[\s\d·—–:/,.%°|()-]/g, "").length >= 4;

function flat(v: unknown, p = "", out: Map<string, string> = new Map()): Map<string, string> {
  if (typeof v === "string") { out.set(p || "·", v); return out; }
  if (Array.isArray(v)) { v.forEach((x, i) => flat(x, `${p}[${i}]`, out)); return out; }
  if (v && typeof v === "object") for (const [k, x] of Object.entries(v as Record<string, unknown>)) flat(x, p ? `${p}.${k}` : k, out);
  return out;
}

type Fam = { name: string; lookup: (lang: string) => (k: string) => string; keys: string[]; min: number };

/** Eine Familie aus einer Tabelle Record<lang, …> — EN ist die Spalte `en`. */
function fromTable(name: string, table: unknown, min: number): Fam {
  const per = new Map<string, Map<string, string>>();
  for (const [lang, sub] of Object.entries((table ?? {}) as Record<string, unknown>)) per.set(lang, flat(sub));
  const en = per.get("en") ?? new Map<string, string>();
  return { name, lookup: (l) => (k) => per.get(l)?.get(k) ?? en.get(k) ?? k, keys: [...en.keys()], min };
}

const FAMILIES: Fam[] = [
  fromTable("climate-risk", CR_I18N, 80),
  fromTable("weather CONDITIONS", CONDITIONS, 5),
  fromTable("weather UV_LABELS", UV_LABELS, 3),
  fromTable("weather AQI_LABELS", AQI_LABELS, 5),
  { name: "air-history", lookup: (l) => (k) => aht(l as never, k), keys: [...(AIR_HISTORY_EN_KEYS as readonly string[])], min: 40 },
  { name: "legal", lookup: (l) => (k) => legalT(l, k), keys: [...(LEGAL_KEYS as readonly string[])], min: 40 },
  { name: "hourly-table", lookup: (l) => { const m = flat(hourlyTableStrings(l)); const en = flat(hourlyTableStrings("en")); return (k) => m.get(k) ?? en.get(k) ?? k; }, keys: [...flat(hourlyTableStrings("en")).keys()], min: 4 },
];

describe.each(FAMILIES)("$name: kein Etikett rendert in nicht-lateinischer Schrift englisch", (fam) => {
  const keys = fam.keys.filter((k) => relevant(fam.lookup("en")(k)));

  it("findet den englischen Quellvorrat ueberhaupt", () => {
    expect(keys.length, `${fam.name}: nur ${keys.length} Schluessel`).toBeGreaterThanOrEqual(fam.min);
  });

  it("kein Schluessel ist in >= 3 nicht-lateinischen Sprachen englisch", () => {
    const en = fam.lookup("en");
    const lecks: string[] = [];
    for (const k of keys) {
      const v = en(k);
      const nl = NON_LATIN.filter((l) => fam.lookup(l)(k) === v);
      if (nl.length >= SURE_AT) {
        const all = SEO_LANGS.filter((l) => fam.lookup(l)(k) === v);
        lecks.push(`${k} (${all.length} Sprachen, ${nl.length} nicht-lateinisch): ${JSON.stringify(v).slice(0, 56)}`);
      }
    }
    expect(lecks, `${fam.name}:\n  ${lecks.join("\n  ")}`).toEqual([]);
  });
});

// DER NACHWEIS, DASS DER ROST UEBERHAUPT FAENGT.
//
// Ein Waechter, der nur gruen sein kann, prueft nichts. Hier laeuft das GLEICHE Kriterium ueber
// zwei erfundene Familien: eine, die uebersetzt ist, und eine, die auf Englisch stehen bleibt.
// Faellt der zweite Fall nicht auf, ist jedes andere "gruen" in dieser Datei wertlos.
describe("das Kriterium selbst", () => {
  const probe = (table: Record<string, Record<string, string>>) => {
    const fam = fromTable("probe", table, 0);
    const en = fam.lookup("en");
    return fam.keys.filter((k) => NON_LATIN.filter((l) => fam.lookup(l)(k) === en(k)).length >= SURE_AT);
  };

  it("meldet einen Schluessel, der in den nicht-lateinischen Sprachen englisch bleibt", () => {
    const leck: Record<string, Record<string, string>> = { en: { a: "Longest dry stretch" } };
    // ja/zh/ko/ar/fa/el/ru/uk/bg fehlen -> der Lookup faellt auf EN zurueck.
    expect(probe(leck)).toEqual(["a"]);
  });

  it("meldet NICHT, was uebersetzt ist", () => {
    const ok: Record<string, Record<string, string>> = { en: { a: "Longest dry stretch" } };
    for (const l of NON_LATIN) ok[l] = { a: `uebersetzt-${l}` };
    expect(probe(ok)).toEqual([]);
  });

  it("meldet NICHT, was nur in lateinischen Sprachen gleich ist", () => {
    const ok: Record<string, Record<string, string>> = { en: { a: "Total" }, nl: { a: "Total" }, da: { a: "Total" } };
    for (const l of NON_LATIN) ok[l] = { a: `uebersetzt-${l}` };
    expect(probe(ok)).toEqual([]);
  });
});

describe("Ortskurztexte (blurbs)", () => {
  const dicts = DICTS as unknown as Record<string, Record<string, string>>;
  // Der Vorrat ist die Vereinigung aller Sprachen: DICTS ist nach dem ENGLISCHEN Satz
  // geschluesselt und hat deshalb keine eigene en-Spalte.
  const universe = new Set<string>();
  for (const d of Object.values(dicts)) for (const k of Object.keys(d)) universe.add(k);
  const keys = [...universe].filter(relevant);

  /** Eigennamen, die in jeder Sprache so stehen. Jeder Eintrag braucht einen Grund. */
  const ABSICHTLICH = new Set(["U.S. Steel Europe"]);

  it("der Satzvorrat ist da", () => {
    expect(keys.length).toBeGreaterThan(3000);
    expect(Object.keys(dicts).length).toBeGreaterThanOrEqual(30);
  });

  it("kein Kurztext bleibt in nicht-lateinischer Schrift englisch", () => {
    const lecks = keys
      .filter((k) => !ABSICHTLICH.has(k))
      .filter((k) => NON_LATIN.filter((l) => localizedBlurb(k, l) === k).length >= SURE_AT)
      .map((k) => JSON.stringify(k).slice(0, 70));
    expect(lecks, `englisch gebliebene Kurztexte:\n  ${lecks.join("\n  ")}`).toEqual([]);
  });
});
