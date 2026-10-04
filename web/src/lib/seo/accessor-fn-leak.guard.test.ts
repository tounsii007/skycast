// Das Schrift-Kriterium auf die Accessor-Familien, deren Zeichenketten hinter FUNKTIONEN
// liegen — `crumbBest: (act) => string`, `faqA1: (act, city, score) => string`,
// `nearbyStrings(lang)` selbst.
//
// WARUM EIGENER WAECHTER. Die erste Fassung dieser Sonde flachte nur Objekte ab und lief
// ueber `activityStrings` mit 10 Schluesseln — in Wahrheit hat die Flaeche 25, und die
// fehlenden 15 sind die GANZEN SAETZE (Titel, Beschreibung, vier FAQ-Antworten). Ein
// funktionswertiges Feld ist fuer einen Abflacher kein Wert, also war es kein Befund; genau
// die Falle aus formatierer-indirektion-schlaegt-den-waechter. `nearbyStrings` gab sogar
// NULL Schluessel, weil der Accessor selbst eine Funktion ist. Deshalb ruft `deep` jedes
// funktionswertige Feld mit `fn.length` wiedererkennbaren Argumenten auf — und was es NICHT
// lesen kann, landet in `skipped` und macht den Waechter rot. Eine Sonde, die lautlos
// auslaesst, misst nichts.
//
// Das Kriterium selbst (gleich dem englischen UND in >= 3 nicht lateinisch schreibenden
// Sprachen) ist in locale-family-leak.guard.test.ts gegen zwei erfundene Familien belegt.
// Hier kommen die drei Tests dazu, die diese Flaeche braucht: nichts uebersprungen, der
// Vorrat ist da, und der Pfad ist ueberhaupt sprachabhaengig.
import { describe, expect, it } from "vitest";
import { SEO_LANGS } from "./i18n-seo";
import { activityStrings, activityName } from "./activity-i18n";
import { getClimateDict } from "./climate-change-i18n";
import { countriesHubStrings } from "./countries-hub-i18n";
import { eventHubStrings } from "./event-hub-i18n";
import { eventMetaStrings } from "./event-meta-i18n";
import { nearbyStrings } from "./nearby-i18n";
import { compareSuggestLabels } from "./compare-suggest-i18n";
import { weatherRecordsHubDesc } from "./weather-records-hub-i18n";

const NON_LATIN = ["ar", "fa", "ja", "zh", "ko", "el", "ru", "uk", "bg"] as const;

const relevant = (s: unknown): s is string =>
  typeof s === "string" && s.replace(/\{[^}]*\}/g, "").replace(/[\s\d·—–:/,.%°|()-]/g, "").length >= 4;

// Argumente mit wiedererkennbarem Rumpf: taucht "AKTIVITAET" im Ergebnis auf, hat die
// Funktion ihr Argument eingesetzt und nicht verworfen.
const ARGS = ["AKTIVITAET", "ORTX", "9.9", "MONATX", "LANDX", "WERTX"];

/** Flacht einen Wertebaum ab und RUFT funktionswertige Felder auf. Was sie nicht lesen
 *  kann, landet in `skipped` — eine Sonde, die lautlos auslaesst, misst nichts. */
function deep(v: unknown, p: string, out: Map<string, string>, skipped: string[]): void {
  if (typeof v === "string") { out.set(p || "·", v); return; }
  if (v == null || typeof v === "number" || typeof v === "boolean") return;
  if (typeof v === "function") {
    const f = v as (...a: unknown[]) => unknown;
    for (const n of f.length > 0 ? [f.length] : [0, 1]) {
      try { deep(f(...ARGS.slice(0, n)), `${p}(${n})`, out, skipped); } catch { /* andere Signatur */ }
    }
    if (![...out.keys()].some((k) => k.startsWith(`${p}(`))) skipped.push(`${p} (Funktion/${f.length})`);
    return;
  }
  if (Array.isArray(v)) { v.forEach((x, i) => deep(x, `${p}[${i}]`, out, skipped)); return; }
  if (typeof v === "object") {
    for (const [k, x] of Object.entries(v as Record<string, unknown>)) deep(x, p ? `${p}.${k}` : k, out, skipped);
    return;
  }
  skipped.push(`${p} (${typeof v})`);
}

function flat(v: unknown): { m: Map<string, string>; skipped: string[] } {
  const m = new Map<string, string>();
  const skipped: string[] = [];
  deep(v, "", m, skipped);
  return { m, skipped };
}

const ACTS = ["hiking", "running", "cycling", "camping", "grilling"] as const;

const FAMS: Array<[string, (l: string) => unknown, number]> = [
  ["activityStrings", (l) => activityStrings(l), 24],
  ["activityName", (l) => ACTS.map((a) => activityName(l, a)), 5],
  ["climateChange", (l) => getClimateDict(l), 150],
  ["countriesHub", (l) => countriesHubStrings(l), 10],
  ["eventHub", (l) => eventHubStrings(l), 14],
  ["eventMeta", (l) => eventMetaStrings(l), 6],
  ["nearby", (l) => ["heading", "aria", "cityWeather", "allCities"].map((k) => (nearbyStrings(l) as (s: string) => string)(k)), 4],
  ["compareSuggest", (l) => compareSuggestLabels(l), 3],
  ["recordsHubDesc", (l) => weatherRecordsHubDesc(l), 1],
];

describe.each(FAMS)("%s", (name, f, min) => {
  const base = flat(f("en"));

  it("die Sonde laesst nichts aus", () => {
    expect(base.skipped, `${name}: uebersprungen`).toEqual([]);
  });

  it("findet den Quellvorrat", () => {
    const rel = [...base.m.values()].filter(relevant).length;
    expect(rel, `${name}: nur ${rel} relevante von ${base.m.size}`).toBeGreaterThanOrEqual(min);
  });

  // Der Funktionspfad koennte eine EN-Closure zurueckgeben und waere dann durchgehend
  // "uebersetzt" — gleich in allen Sprachen heisst hier: der Lookup laeuft gar nicht.
  it("der Pfad ist ueberhaupt sprachabhaengig", () => {
    const ja = flat(f("ja")).m;
    const anders = [...base.m].filter(([k, v]) => ja.get(k) !== v);
    expect(anders.length, `${name}: ja ist in KEINEM Schluessel anders als en`).toBeGreaterThan(0);
  });

  it("kein Etikett englisch in >= 3 nicht-lateinischen Sprachen", () => {
    const per = new Map(SEO_LANGS.map((l) => [l, flat(f(l)).m] as const));
    const lecks: string[] = [];
    for (const [k, v] of base.m) {
      if (!relevant(v)) continue;
      const nl = NON_LATIN.filter((l) => per.get(l)?.get(k) === v);
      if (nl.length >= 3) {
        const all = SEO_LANGS.filter((l) => per.get(l)?.get(k) === v);
        lecks.push(`${k} (${all.length}/${nl.length}nl): ${JSON.stringify(v).slice(0, 70)}`);
      }
    }
    expect(lecks, `${name}:\n  ${lecks.join("\n  ")}`).toEqual([]);
  });
});
