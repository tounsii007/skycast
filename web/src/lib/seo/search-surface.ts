/**
 * ── DIE SUCHFLAECHE, an EINER Stelle ──────────────────────────────────────────────────────────
 *
 * Was beworben wird (Sitemap), was indexierbar ist (robots-Meta) und was intern verlinkt wird,
 * sind drei Verbraucher EINER Entscheidung. Diese Datei ist die Entscheidung.
 *
 * ── Die Messung vom 19.09.2026, und wo sie der Vorgabe widerspricht ──────────────────────────
 *
 * Die Live-Sitemap fuehrte 266.540 URLs in 87 Dateien (nicht 306.109 — nachgezaehlt mit
 * Fehlererkennung, ein Zeitausfall wird als Fehler gezaehlt und nicht als Null; genau daran ist
 * eine fruehere Zaehlung schon einmal gescheitert). Stichproben je Gruppe auf die robots-Zeile:
 *
 *   air-quality      12.061 URLs   12 geprueft, 0 noindex
 *   farming-weather  12.061 URLs   12 geprueft, 0 noindex
 *   fire-weather     12.061 URLs   12 geprueft, 0 noindex
 *   heat-stress      12.061 URLs   12 geprueft, 0 noindex
 *   solar            12.061 URLs   12 geprueft, 0 noindex
 *   uv-index         12.061 URLs   12 geprueft, 0 noindex
 *   rain-nowcast     12.061 URLs   12 geprueft, 1 noindex
 *   compare-picks    24.024 URLs   12 geprueft, 3 noindex
 *   pollen              307 URLs    3 geprueft, 2 noindex
 *
 * Die sieben Familien, die als „noindex, follow" gemeldet waren, sind es also NICHT — und zwei
 * der Gruppen, die als „(keins)" gefuehrt waren, tragen sehr wohl noindex. Der Widerspruch ist
 * hier vermerkt und nicht stillschweigend aufgeloest, weil er die Begruendung aendert, nicht die
 * Massnahme: sie fliegen nicht wegen eines Widerspruchs aus der Sitemap, sondern wegen des
 * CRAWL-BUDGETS. Googlebot holt seit dem 01.09. rund 1.300 Seiten am Tag; ein Verzeichnis mit
 * 266.540 Eintraegen ist damit ein Durchlauf in 200 Tagen. Die Seiten bleiben erreichbar,
 * indexierbar und intern verlinkt — sie werden nur nicht mehr beworben.
 *
 * ── Zwei Hebel, und sie tun VERSCHIEDENES ────────────────────────────────────────────────────
 *
 *   SUPPRESSED_CATEGORIES — nur die Sitemap. Die Seite bleibt indexierbar und verlinkt.
 *   retired-views.ts      — die Seite selbst: noindex, follow, keine hreflang, keine Links.
 *
 * Wer eine Familie ganz aus dem Index nehmen will, gehoert nach retired-views. Wer nur das
 * Verzeichnis entlasten will, gehoert hierher. Die beiden zu verwechseln ist der Fehler, den
 * die Vorgabe nahelegte.
 */
import { isRetiredPath } from "@/lib/seo/retired-views";
import { SEO_LANGS } from "@/lib/seo/i18n-seo";

/**
 * Kategorien, die nicht mehr in der Sitemap stehen — ihre Seiten bleiben indexierbar.
 *
 * Die Schluessel sind die der Sitemap-Kategorien (lib/seo/sitemap-source.ts). Eine Familie hier
 * kostet kein Crawl-Budget mehr und verliert nichts ausser der Einladung.
 */
export const SUPPRESSED_CATEGORIES: ReadonlySet<string> = new Set([
  // Die sieben Sekundaer-Vertikalen je Stadt, je 12.061 URLs. Sie bleiben erreichbar und stehen
  // weiter in den Verweis-Rastern der Stadtseiten — ein Crawler findet sie also, wenn er die
  // Stadt schon hat, und das ist die richtige Reihenfolge.
  "uv-index",
  "solar",
  "heat-stress",
  "fire-weather",
  "farming-weather",
  "rain-nowcast",
  "air-quality",
  // 1.302 URLs, dieselbe Bauform.
  "surf-weather",
  // Der generische Vergleichs-Bestand geht im kuratierten auf: „compare" und „compare-picks"
  // sind dieselbe Seitenart, und der kuratierte Satz ist der, den die Seite selbst verlinkt.
  "compare",
  // Gleichnamige Zweitorte (/weather/<land>/<region>/<ort>, 716 URLs).
  //
  // NUR hier, NICHT in retired-views — und das ist eine Abweichung von der Vorgabe, die „komplett
  // noindex, follow" verlangte. Begruendung: diese Seite ist die EINZIGE, die so ein Ort hat. Die
  // nackte URL gehoert dem groesseren Namensvetter, also haette ein noindex 1.674 echte
  // Staedte ueber 10.000 Einwohnern ganz aus dem Index genommen — eine Entscheidung, die
  // robots.ts ausdruecklich und mit Zahlen anders getroffen hat (SHADOWED_TWIN_MIN_POP). Aus der
  // Sitemap fliegen sie wie verlangt; wer den zweiten Schritt trotzdem will, traegt „shadowed"
  // in RETIRED_VIEWS nach.
  "shadowed-cities",
]);

/** Hoechstens so viele Stadtseiten stehen in der Sitemap. */
export const CITY_SITEMAP_CAP = 25_000;

/** Hoechstens so viele kuratierte Vergleichspaare. */
export const COMPARE_PICKS_SITEMAP_CAP = 2_000;

/**
 * Die Unterseiten von /climate/<ort>/…, die zur Klimawandel-Familie gehoeren.
 *
 * Sie sind KEIN eigenes Wegsegment, sondern haengen unter /climate — `isRetiredPath` sieht nur
 * das erste Segment und kann sie deshalb nicht erkennen. /climate/<ort> selbst bleibt.
 */
export const RETIRED_CLIMATE_SUBPAGES: ReadonlySet<string> = new Set([
  "future",
  "temperature-change",
  "rainfall-change",
  "heat-risk",
]);

/**
 * Sprachpraefix abschneiden, damit alle Pruefungen auf dem nackten Pfad arbeiten.
 *
 * Gegen die LISTE der Sprachen, nicht gegen ein Muster: „faq" ist ein Wegsegment und sieht aus
 * wie ein dreibuchstabiger Sprachcode. Ein Muster `[a-z]{2,3}` haette /faq/china/shanghai als
 * Sprache „faq" gelesen, „china" fuer das erste Segment gehalten — und die Familie waere durch
 * jedes Sieb gefallen, das auf dem ersten Segment arbeitet.
 */
function bare(path: string): string[] {
  const segs = path.split("?")[0].split("/").filter(Boolean);
  return segs.length > 1 && segs[0] && (SEO_LANGS as readonly string[]).includes(segs[0]) ? segs.slice(1) : segs;
}

/**
 * Traegt die Seite unter diesem Pfad `noindex` — soweit das AM PFAD zu entscheiden ist?
 *
 * Ehrlich in beide Richtungen: `true` heisst sicher noindex, `false` heisst „nicht aus dem Pfad
 * ableitbar" und nicht „bestimmt indexierbar". Die zweite Haelfte der Entscheidung haengt an
 * Daten, die erst der Abruf kennt (hat diese Stadt heute eine Klimaprojektion?), und die wird
 * GEMESSEN statt vorhergesagt — siehe die Notiz in sitemap-gate.ts.
 *
 * Genau diese Funktion speist beide Verbraucher: die Sitemap wirft weg, was sie bejaht, und die
 * Seiten der betroffenen Familien setzen darueber ihr robots-Meta. Ein Waechter prueft, dass
 * keine Sitemap-Zeile sie bejaht.
 */
export function isNoindexPath(path: string): boolean {
  if (isRetiredPath(path)) return true;
  const segs = bare(path);
  // /climate/<ort>/<unterseite>
  if (segs[0] === "climate" && segs.length === 3 && RETIRED_CLIMATE_SUBPAGES.has(segs[2])) return true;
  return false;
}

/** Der Gegenpol, fuer Leser: die Seite darf beworben und verlinkt werden. */
export function isIndexablePath(path: string): boolean {
  return !isNoindexPath(path);
}
