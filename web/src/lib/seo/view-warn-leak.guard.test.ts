// Die vier Familien, deren Rueckfall NICHT je Schluessel laeuft — und bei denen die Frage
// deshalb anders lauten muss als in den drei Schwesterdateien.
//
// 1. view-seo. Der Rueckfall gilt je ANSICHT: fehlt der Vorspann einer Sprache, bekommt sie
//    den englischen — und `isViewTranslated` schickt diese Seite dann per Canonical zurueck auf
//    die englische Adresse. Das ist richtig und kein Leck. Das Leck ist der andere Fall: das
//    Tor sagt "uebersetzt", die Seite ist also selbstkanonisch und indexierbar, und ein Satz
//    rendert trotzdem englisch. Genau diese Paarung wird hier geprueft, und mitgezaehlt wird,
//    wie oft das Tor ueberhaupt offen stand (sonst prueft eine gruene Null nichts).
//
// 2. pollen-product. `pp` mit einem Schluesselvorrat aus der PollenProdKey-Union.
//
// 3. city-page. `climateIntroLocalized` gibt fuer `en` mit Absicht null zurueck — das
//    Englische kommt aus `cityClimateIntro`. Ein Vergleich gegen die eigene en-Spalte haette
//    hier vier Schluessel gesehen und "sauber" gemeldet; verglichen wird gegen die englische
//    FUNKTION, und zwar in vier Klimazonen, weil der Vorspann je Zone andere Saetze zieht.
//
// 4. warn. `localizeWarning` gibt den Titel der Quelle unveraendert zurueck, wenn die Art
//    unbekannt ist — bei einer amtlichen Warnung in Landessprache ist das korrekt. Eine Sonde
//    ohne `kind` trifft nur diesen Zweig und meldete zwanzig Scheinlecks. Geprueft wird die
//    KIND-Tabelle, erreicht ueber `classifyWarnKind`, und mitgezaehlt, dass keine Probe als
//    "other" durchfaellt.
//
// Das Kriterium (gleich dem englischen UND in >= 3 nicht lateinisch schreibenden Sprachen) ist
// in locale-family-leak.guard.test.ts gegen zwei erfundene Familien belegt.
import { describe, expect, it } from "vitest";
import { SEO_LANGS } from "./i18n-seo";
import { VIEW_SEO, viewIntro, viewFaqItems, isViewTranslated } from "./view-seo";
import { pp } from "./pollen-product-locales";
import { climateIntroLocalized, provenanceText, localizedSummerMonths, localizedLatitude } from "./city-page-locales";
import { cityClimateIntro } from "./city-climate-intro";
import { classifyWarnKind, localizeWarning } from "@/lib/warn-i18n";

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

describe("view-seo", () => {
  const keys = Object.keys(VIEW_SEO);
  const gated = keys.reduce((n, key) => n + NON_LATIN.filter((l) => isViewTranslated(key, l)).length, 0);
  const strings = keys.reduce((n, key) => n + [...flat({ i: viewIntro(key, "en"), f: viewFaqItems(key, "en") }).values()].filter(relevant).length, 0);

  it("das Tor steht ueberhaupt offen (sonst prueft der Test darunter nichts)", () => {
    expect(keys.length, "Ansichten").toBeGreaterThanOrEqual(20);
    expect(strings, "englische Zeichenketten").toBeGreaterThanOrEqual(300);
    expect(gated, "Ansicht/Sprache-Paare mit offenem Tor").toBeGreaterThanOrEqual(150);
  });

  it("wo das Tor 'uebersetzt' sagt, ist kein Satz englisch geblieben", () => {
    const lecks: string[] = [];
    for (const key of keys) {
      const en = flat({ i: viewIntro(key, "en"), f: viewFaqItems(key, "en") });
      for (const [k, v] of en) {
        if (!relevant(v)) continue;
        const nl = NON_LATIN.filter((l) => isViewTranslated(key, l) && flat({ i: viewIntro(key, l), f: viewFaqItems(key, l) }).get(k) === v);
        if (nl.length >= SURE_AT) lecks.push(`${key}/${k} (${nl.length} nicht-lateinisch): ${JSON.stringify(v).slice(0, 56)}`);
      }
    }
    expect(lecks, `view-seo:\n  ${lecks.join("\n  ")}`).toEqual([]);
  });
});

describe("pollen-product", () => {
  const KEYS = ["strongestToday", "currentLoad", "dailyMax", "activeTypes", "peakToday", "lowestToday", "allDayLow", "ampelTitle", "ampelSub", "dayGood", "dayMod", "dayPoor", "bestOutdoor", "worstTime", "rainRelief", "rainNone", "doJog", "doWindows", "doLaundry", "doOutdoor", "lvlGood", "lvlMod", "lvlPoor", "q4"] as const;

  it("der Vorrat ist da", () => {
    const rel = KEYS.filter((k) => relevant(pp("en" as never, k as never))).length;
    expect(rel, `nur ${rel} relevante von ${KEYS.length}`).toBeGreaterThanOrEqual(22);
  });

  it("kein Etikett englisch", () => {
    const lecks: string[] = [];
    for (const k of KEYS) {
      const v = pp("en" as never, k as never);
      if (!relevant(v)) continue;
      const nl = NON_LATIN.filter((l) => pp(l as never, k as never) === v);
      if (nl.length >= SURE_AT) lecks.push(`${k} (${nl.length} nicht-lateinisch): ${v}`);
    }
    expect(lecks, `pollen-product:\n  ${lecks.join("\n  ")}`).toEqual([]);
  });
});

describe("city-page", () => {
  // Vier Klimazonen und beide Hemisphaeren: der Vorspann waehlt je Zone andere Saetze, eine
  // einzige Breite haette drei Viertel der Vorlage nie angefasst.
  const CASES: Array<[string, number, number]> = [["Nordtest", 48, 11], ["Tropentest", 4, 101], ["Suedtest", -34, 18], ["Polartest", 68, 15]];

  it("die lokalisierten Vorspaenne existieren ueberhaupt", () => {
    let n = 0;
    for (const [name, lat, lon] of CASES) for (const l of NON_LATIN) if (climateIntroLocalized(l as never, name, "Testland", lat, lon)) n++;
    expect(n, `nur ${n} nicht-leere Vorspaenne in nicht-lateinischer Schrift`).toBeGreaterThanOrEqual(30);
  });

  it("der Vorspann ist nicht das englische cityClimateIntro", () => {
    const lecks: string[] = [];
    for (const [name, lat, lon] of CASES) {
      const en = cityClimateIntro(name, "Testland", lat, lon);
      const nl = NON_LATIN.filter((l) => climateIntroLocalized(l as never, name, "Testland", lat, lon) === en);
      if (nl.length >= SURE_AT) lecks.push(`${name} (${nl.length} nicht-lateinisch): ${JSON.stringify(en).slice(0, 56)}`);
    }
    expect(lecks, `city-page:\n  ${lecks.join("\n  ")}`).toEqual([]);
  });

  it("Herkunftszeile, Sommermonate und Breitenangabe", () => {
    const lecks: string[] = [];
    let geprueft = 0;
    for (const [nm, f] of [
      ["provenance", (l: string) => provenanceText(l as never, "Testort")],
      ["summerMonths", (l: string) => localizedSummerMonths(l as never, 48)],
      ["latitude", (l: string) => localizedLatitude(l as never, 48.1)],
    ] as const) {
      const en = f("en");
      if (!relevant(en)) continue;
      geprueft++;
      const nl = NON_LATIN.filter((l) => f(l) === en);
      if (nl.length >= SURE_AT) lecks.push(`${nm} (${nl.length} nicht-lateinisch): ${JSON.stringify(en).slice(0, 56)}`);
    }
    expect(geprueft, "keine der drei Zeilen hatte englischen Text").toBeGreaterThanOrEqual(2);
    expect(lecks, `city-page:\n  ${lecks.join("\n  ")}`).toEqual([]);
  });
});

describe("warn", () => {
  const SAMPLES = ["Severe thunderstorm warning", "Heavy rain warning", "Gale warning", "Heat warning", "Snow and ice warning", "Flood warning", "Fog advisory", "Wildfire danger", "Frost warning", "Coastal flooding", "Avalanche danger"];
  const of = (s: string) => ({ kind: classifyWarnKind(s), severity: "warning", title: s, detail: s, area: "Testgebiet" }) as never;

  it("jede Probe trifft eine Art — keine faellt auf den Quelltitel zurueck", () => {
    const kinds = SAMPLES.map(classifyWarnKind);
    expect(kinds.filter((k) => k === "other"), "als 'other' eingeordnet").toEqual([]);
    expect(new Set(kinds).size, "verschiedene Arten").toBeGreaterThanOrEqual(10);
    expect(SEO_LANGS.length).toBeGreaterThanOrEqual(30);
  });

  it("kein Warnungstitel englisch", () => {
    const lecks: string[] = [];
    for (const s of SAMPLES) {
      const w = of(s);
      const en = localizeWarning(w, "en").title;
      if (!relevant(en)) continue;
      const nl = NON_LATIN.filter((l) => localizeWarning(w, l).title === en);
      if (nl.length >= SURE_AT) lecks.push(`${s} -> ${classifyWarnKind(s)} (${nl.length} nicht-lateinisch): ${en}`);
    }
    expect(lecks, `warn:\n  ${lecks.join("\n  ")}`).toEqual([]);
  });
});
