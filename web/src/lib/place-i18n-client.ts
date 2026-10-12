/**
 * `localizedCity` / `localizedRegion` FUER DEN BROWSER — derselbe Weg wie auf dem Server, aber
 * ueber eine nach Sprache geschnittene Scheibe statt ueber 1,64 MB Quelltabellen.
 *
 * WARUM (gemessen 12.10.2026, docs/pagespeed-plan-2026-10-12.md B2). `place-i18n` zog ueber
 * `shell/TopBar`, `shell/Sidebar` und `shell/PageHeading` — den Rahmen JEDER Seite — ein
 * geteiltes Client-Chunk von 396 KB brotli / 1.269 KB roh in das HTML von 11 von 11 geprueften
 * Ansichten. Inhalt: 17 `function` auf 910.000 Zeichen, der Rest Staedtenamen in zehn
 * Schriftsystemen, weltweit.
 *
 * WARUM DAS HIER OHNE HYDRATIONSRISIKO GEHT, und das ist der Grund, warum es ueberhaupt faul
 * geladen werden DARF: die Shell rendert serverseitig und im ersten Client-Render gar keinen
 * echten Ortsnamen. `location-context` startet mit `resolved: false` und zeigt bis dahin
 * ausdruecklich einen Platzhalter statt des Vorgabeorts („never the SF default"); der echte Ort
 * kommt erst aus localStorage / IP / Geraetestandort, also NACH dem Mounten. Es gibt an dieser
 * Stelle also kein serverseitig gerendertes Markup, von dem der Client abweichen koennte.
 *
 * DIESES MODUL GEHOERT DESHALB NUR AN KOMPONENTEN, DIE IHREN ORT CLIENTSEITIG BEKOMMEN —
 * die Shell, der gespeicherte Ort des Besuchers, die Suche. Eine Komponente, die eine vom
 * SERVER gelieferte Liste rendert (Nachbarorte, Hubs, Verzeichnisse, Karte), rendert ihre Namen
 * schon im SSR-HTML; dort WAERE der Rueckfall auf den lateinischen Namen eine Abweichung. Solche
 * Listen bekommen ihre fertigen Beschriftungen vom Server, siehe den Plan, Schritt P0-2 (2).
 *
 * Solange die Scheibe nicht da ist, kommt der Name unveraendert zurueck — derselbe Rueckfall,
 * den `localizedCity` seit jeher fuer eine fehlende Zeile nimmt.
 */
import { useSyncExternalStore } from "react";
import {
  LOCATIVE,
  REGION_PREFIX,
  REGION_SUFFIX,
  base_lang,
  istJaGemeindeform,
  normKey,
} from "./place-i18n-pure";
import { langMatchesCountry } from "./seo/lang-country";
import type { PlaceNamesSlice, SliceRow } from "./place-i18n";

export type { PlaceNamesSlice };

// Die geladenen Scheiben, nach Basissprache. Modulebene (nicht React-State), weil
// `localizedCity` aus Renderfunktionen heraus synchron aufgerufen wird.
const SLICES = new Map<string, PlaceNamesSlice>();

// Damit eine Komponente neu zeichnet, SOBALD die Scheibe liegt. `useSyncExternalStore` ist
// hier das Hausmuster (so lesen `pagePlaceStore` und die Plattformerkennung in `shell/TopBar`
// ihre Werte): React nimmt waehrend der Hydration den SERVER-Schnappschuss und wechselt
// unmittelbar danach auf den des Clients, also gibt es keine Hydrationsabweichung und kein
// setState im Effekt.
let version = 0;
const listeners = new Set<() => void>();
export const placeNamesStore = {
  subscribe: (fn: () => void) => {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  get: () => version,
  server: () => 0,
};

/** Eine fertig geholte Scheibe einhaengen und alle Leser neu zeichnen lassen. */
export function installPlaceNames(slice: PlaceNamesSlice): void {
  SLICES.set(base_lang(slice.lang), slice);
  version += 1;
  for (const fn of listeners) fn();
}

/** Ist die Scheibe dieser Sprache schon da? */
export function hasPlaceNames(locale: string): boolean {
  return SLICES.has(base_lang(locale));
}

function sliceOf(locale: string): PlaceNamesSlice | undefined {
  return SLICES.get(base_lang(locale));
}

function rowName(row: SliceRow): string {
  return typeof row === "string" ? row : row[0];
}
function rowHome(row: SliceRow): string {
  return typeof row === "string" ? "" : row[1];
}
function rowLangs(row: SliceRow): string {
  return typeof row === "string" ? "" : row[2];
}

/** `appliesIn` der Serverfassung, auf der Scheibenzeile. */
function appliesIn(row: SliceRow, cc: string | undefined): boolean {
  if (!cc) return true;
  const home = rowHome(row);
  return !home || home.split(" ").includes(cc.toUpperCase());
}

/** `faltungVerlaesstDasSprachgebiet` der Serverfassung, auf der Scheibenzeile. */
function faltungVerlaesstDasSprachgebiet(row: SliceRow, cc: string | undefined): boolean {
  const langs = rowLangs(row);
  if (!langs || !cc) return false;
  for (const lang of langs.split(" ")) {
    if (langMatchesCountry(lang, cc)) return false;
  }
  return true;
}

/**
 * Wie `localizedCity` in `place-i18n` (der Serverfassung), nur ueber die Scheibe. Die Reihenfolge der
 * Griffe ist Zeile fuer Zeile dieselbe — Land zuerst, dann exakt, dann der abgestreifte
 * Lokativ, zuletzt die Faltung mit ihrem Vier-Zeichen-Boden und der Sprachgebietsschranke.
 */
export function localizedCity(name: string | undefined, locale: string, cc?: string): string {
  const raw = (name || "").trim();
  if (!raw) return raw;
  const slice = sliceOf(locale);
  if (!slice) return raw;

  if (cc) {
    // `!== undefined`, nicht `if (own)`: ein TREFFER zaehlt, nicht ein nicht-leerer Wert. Die
    // Serverfassung kehrt bei einem Treffer sofort zurueck und faellt auf `raw` zurueck, statt
    // weiter in die Staedtetabelle zu gehen — siehe den Bauer in place-i18n.
    const own = slice.cc[`${raw.toLowerCase()}|${cc.toUpperCase()}`];
    if (own !== undefined) return own || raw;
  }
  const entry = slice.city[raw.toLowerCase()];
  // `rowName(entry) || raw` spiegelt das `?? raw` der Serverfassung: ein Treffer ohne Wert
  // kehrt zurueck, statt in den Lokativ- und Faltungspfad weiterzufallen.
  if (entry !== undefined) return appliesIn(entry, cc) ? rowName(entry) || raw : raw;

  const base = raw.replace(LOCATIVE, "").trim();
  if (base && base.toLowerCase() !== raw.toLowerCase()) {
    const baseEntry = slice.city[base.toLowerCase()];
    if (baseEntry !== undefined && appliesIn(baseEntry, cc)) {
      const whole = slice.qual[raw.toLowerCase()];
      if (whole) return whole;
      const localizedBase = rowName(baseEntry) || base;
      const m = raw.match(LOCATIVE);
      const qualifier = m ? m[0].trim() : "";
      return qualifier ? `${localizedBase} ${qualifier}` : localizedBase;
    }
  }

  const key = normKey(raw);
  if (key.length >= 4 && /[a-zß-ɏ]/.test(key)) {
    const norm = slice.norm[key];
    if (norm !== undefined && appliesIn(norm, cc) && !faltungVerlaesstDasSprachgebiet(norm, cc)) {
      return rowName(norm) || raw;
    }
  }
  return raw;
}

/** Wie `localizedRegion` in `place-i18n` (der Serverfassung), nur ueber die Scheibe. */
export function localizedRegion(name: string | undefined, locale: string, cc?: string): string {
  const raw = (name || "").trim();
  if (!raw) return raw;
  const slice = sliceOf(locale);
  if (!slice) return raw;

  // Die Serverfassung verwirft hier einen Wert, der noch das Verwaltungswort traegt
  // („State of Berlin"); die Scheibe hat ihn gar nicht erst aufgenommen.
  const entry = slice.region[raw.toLowerCase()] ?? slice.region[normKey(raw)];
  if (entry) return entry;

  const base = raw.replace(REGION_PREFIX, "").replace(REGION_SUFFIX, "").trim();
  if (base && base.toLowerCase() !== raw.toLowerCase()) {
    const stripped = slice.region[base.toLowerCase()];
    if (stripped) return stripped;
    const c = localizedCity(base, locale, cc);
    if (c !== base && !istJaGemeindeform(c, locale, cc)) return c;
    return base;
  }
  const c2 = localizedCity(raw, locale, cc);
  if (c2 !== raw && !istJaGemeindeform(c2, locale, cc)) return c2;
  return raw;
}

/** Wie `regionIfNotCity` in `place-i18n` (der Serverfassung), nur ueber die Scheibe. */
export function regionIfNotCity(
  admin1: string | undefined,
  displayCity: string,
  locale: string,
  cc?: string,
): string {
  const region = localizedRegion(admin1, locale, cc);
  if (!region) return "";
  return region.trim().toLowerCase() === (displayCity || "").trim().toLowerCase() ? "" : region;
}

// Die tabellenfreien Funktionen kommen unveraendert aus `place-i18n-pure`, damit eine
// Client-Komponente EINEN Importpfad hat und nicht zwei.
export {
  localizedCountry,
  canonicalCityName,
  shortCityName,
  looksReversedArabic,
  placeContext,
} from "./place-i18n-pure";

/**
 * Eine Komponente an die Scheibe haengen: sie zeichnet neu, sobald die Scheibe der aktiven
 * Sprache geladen ist. Jede Komponente, die hier `localizedCity`/`localizedRegion` aufruft,
 * muss das aufrufen — sonst zeigt sie den Namen, der beim ersten Render gegolten hat.
 */
export function usePlaceNames(): number {
  return useSyncExternalStore(placeNamesStore.subscribe, placeNamesStore.get, placeNamesStore.server);
}
