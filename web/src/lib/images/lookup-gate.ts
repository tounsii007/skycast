/**
 * WER DARF EINE BILDSUCHE AUSLOESEN?
 *
 * Gemessen am 21.09.2026, vier Stunden nach dem ersten Deploy der Ortsbilder: das
 * Wikimedia-Stundenbudget (600 Anfragen) war um 19 Uhr UTC erschoepft, 7 von 20 Hauptstaedten und
 * Metropolen (Brasília, Neu-Delhi, Canberra, Ottawa, Rabat, New York, Buenos Aires) waren noch nie
 * gesucht worden. Die Seite bekommt ~44.000 Anfragen je Stunde, ueberwiegend von Crawlern auf
 * zufaelligen der ~230.000 Ortsseiten — und jeder unbekannte Ort loeste eine Suche aus, die 2-7
 * Anfragen kostet. Ein Dorf, das ein Crawler zufaellig aufrief, verbrauchte das Budget, das New
 * York gebraucht haette.
 *
 * DIE REGEL:
 *   - Menschen (ein Browser, der die Seite ansieht) duerfen immer suchen lassen.
 *   - Automaten (Crawler, Skripte, der serverseitige ISR-Render, der meist von einem Crawler
 *     ausgeloest wird) nur fuer Orte ab `LOOKUP_MIN_POP` Einwohnern.
 *   - Kleinere Orte werden im serverseitigen Render nicht gesucht, aber als "noch offen"
 *     ausgeliefert (`defer`): kommt ein Mensch, fragt SEIN Browser nach, und dann wird gesucht.
 *     Ein Automat, der nachfragt, bekommt den Wetterverlauf ohne Schleife (`never`).
 */

const clampInt = (raw: string | undefined, dflt: number, lo: number, hi: number): number => {
  const s = (raw ?? "").trim();
  if (s === "") return dflt;
  const n = Number(s);
  return Number.isFinite(n) ? Math.max(lo, Math.min(hi, Math.round(n))) : dflt;
};

/** Ab dieser Einwohnerzahl darf auch ein Automat eine Suche ausloesen. */
export const LOOKUP_MIN_POP = clampInt(process.env.IMAGE_LOOKUP_MIN_POP_UNATTENDED, 100_000, 0, 10_000_000);

/**
 * Erkennbare Automaten. Bewusst breit: ein Mensch mit einem exotischen Browser verliert hoechstens
 * eine sofortige Suche (er sieht den Wetterverlauf), ein uebersehener Crawler dagegen das Budget.
 * Ein LEERER User-Agent ist ein Automat — Browser schicken immer einen.
 */
const AUTOMAT =
  /bot\b|bot\/|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|quora link|whatsapp|telegram|headless|lighthouse|pagespeed|python|curl\/|wget|httpclient|java\/|go-http|axios|node-fetch|undici|scrapy|okhttp|libwww|feedfetcher|ahrefs|semrush|mj12|dataforseo|petalbot|yandex|baidu|bytespider|gptbot|claudebot|ccbot|amazonbot|applebot|google-inspectiontool|chrome-lighthouse/i;

export function isAutomatedAgent(ua: string | null | undefined): boolean {
  const s = (ua ?? "").trim();
  return s === "" || AUTOMAT.test(s);
}

export type LookupPolicy = "allow" | "defer" | "never";

/**
 * Die Entscheidung fuer EINE Anfrage.
 *
 * `automated: null` heisst "unbekannt, wer fragt" — der serverseitige Render. Er wird wie ein
 * Automat behandelt, aber mit `defer` statt `never`: die Seite geht als "noch offen" hinaus, damit
 * der Browser eines Menschen spaeter nachfragen kann.
 */
export function lookupPolicy(opts: { population?: number; automated: boolean | null }): LookupPolicy {
  if (opts.automated === false) return "allow";
  if ((opts.population ?? 0) >= LOOKUP_MIN_POP) return "allow";
  return opts.automated === null ? "defer" : "never";
}
