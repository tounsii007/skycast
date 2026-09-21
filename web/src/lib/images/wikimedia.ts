import "server-only";
/**
 * WIKIMEDIA COMMONS als Rueckfallquelle (§11).
 *
 * ZWEI WEGE, in dieser Reihenfolge:
 *
 *   1. TEXTSUCHE mit denselben klugen Begriffen wie bei Pexels ("<Ort> <Land> skyline").
 *   2. GEOSUCHE nach Koordinaten, mit wachsendem Radius.
 *
 * Die Reihenfolge hat einen gemessenen Grund (21.09.2026). Fuer eine Metropole ist die Geosuche
 * die schwache Quelle: sie liefert ALLES, was in der Naehe hochgeladen wurde, und fuer Kairo
 * waren das eine Ablaufgrafik zum Verfassungsreferendum und ein Foto einer Versammlung auf dem
 * Tahrir-Platz. Dieselbe Datenbank ueber die TEXTsuche gefragt, mit "Cairo Egypt skyline",
 * antwortet mit "Cairo cityscape. Egypt, North Africa" und "Cairo skyline" — echten
 * Stadtansichten, 4000 px breit.
 *
 * Die Geosuche bleibt trotzdem, und sie ist der Grund, warum Commons ueberhaupt hier steht: zu
 * "Kleinwalsertal Austria village" hat kein Stockdienst etwas, aber irgendwer hat das Dorf
 * fotografiert und die Aufnahme mit Koordinaten hochgeladen. Sie ist der Weg fuer die kleinen
 * Orte (§11), nicht fuer die grossen.
 *
 * Geprueft an der API-Hilfe am 20.09.2026 (action=help&modules=query+geosearch):
 *   - `gsradius` ist auf 10 bis 10.000 Meter begrenzt. Die Sorge aus §11, ein Foto koenne
 *     "20 km entfernt" stammen, kann ueber diese Schnittstelle gar nicht eintreten — aber auch
 *     innerhalb der 10 km gilt Naehe nicht als Zugehoerigkeit, deshalb bewertet scoring.ts die
 *     Entfernung zusaetzlich und weist ab 8 km ganz ab.
 *   - `gslimit` 1..500, `gsnamespace` 6 ist der Dateinamensraum.
 *
 * NUTZERKENNUNG. Die Wikimedia-Foundation verlangt eine sprechende User-Agent-Zeile mit
 * Kontaktmoeglichkeit; generische Kennungen ("curl", ein nachgeahmter Browser) werden "ohne
 * Vorwarnung gesperrt" (User-Agent-Policy, gelesen am 20.09.2026). Die Zeile unten folgt dem
 * dort vorgegebenen Format und ist dieselbe Bauart wie RADAR_UA in lib/radar/frames-server.
 */
import { noteFailure, takeBudget } from "./budget";
import type { ImageCandidate, ImageProviderId, ImageRequest, LocationImageProvider } from "./types";
import { contextOf, pickBest } from "./scoring";
import { searchQueries } from "./queries";

const API = "https://commons.wikimedia.org/w/api.php";
const TIMEOUT_MS = 6000;
/** Wie lange eine Suchantwort gilt. Siehe die Begruendung am fetch. */
const SEARCH_REVALIDATE_S = 3600;

/** Format: <Name>/<Version> (<Kontakt>). Siehe Docblock. */
const COMMONS_UA = "WeathervioBot/1.0 (https://weathervio.com/contact; info@weathervio.com)";

/**
 * Die Radien, in denen gesucht wird — "beginne mit kleinem Radius, wenn nichts gefunden:
 * Radius schrittweise erhoehen" (§11). Der letzte Wert ist die Obergrenze der Schnittstelle.
 */
const RADII_M = [1_500, 5_000, 10_000] as const;
/** Hoechstens so viele TEXT-Begriffe je Ort. Jeder kostet eine Anfrage. */
const MAX_TEXT_QUERIES = 2;
const LIMIT = 30;
/** Breite, in der Commons das Vorschaubild rendert — dieselbe Ueberlegung wie bei Pexels. */
const THUMB_W = 1880;

/** Dateiendungen, die als Hero taugen. SVG, GIF, TIFF und Video fallen raus. */
const OK_EXT = /\.(jpe?g|png|webp)$/i;
/**
 * Commons ist ein Medienarchiv, kein Bildarchiv: unter den georeferenzierten Dateien eines
 * Ortes stehen Wappen, Karten, Grundrisse, Diagramme und Portraits von Ortsvorstehern. Die
 * treffen alle den Radius und keines davon ist ein Ortsbild.
 */
const REJECT_NAME = /(coat[_ ]of[_ ]arms|wappen|\bmap\b|karte|plan|diagram|logo|seal|flag|blason|stolperstein|grave|grab|portrait|signature)/i;

interface CommonsPage {
  title?: string;
  imageinfo?: Array<{
    url?: string;
    descriptionurl?: string;
    thumburl?: string;
    thumbwidth?: number;
    thumbheight?: number;
    width?: number;
    height?: number;
    extmetadata?: Record<string, { value?: string }>;
  }>;
}

/** Entfernung in Metern (Haversine). Commons liefert sie in der Geosuche nicht je Datei mit,
 *  wenn man den Generator benutzt — also selbst rechnen. */
function distanceM(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const R = 6_371_000;
  const dLat = ((bLat - aLat) * Math.PI) / 180;
  const dLon = ((bLon - aLon) * Math.PI) / 180;
  const la1 = (aLat * Math.PI) / 180;
  const la2 = (bLat * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** HTML aus einem extmetadata-Feld entfernen — "Artist" kommt als `<a href=…>Name</a>`. */
function stripHtml(raw: string | undefined): string {
  if (!raw) return "";
  return raw.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}

function toCandidate(page: CommonsPage, req: ImageRequest, queryUsed: string): ImageCandidate | null {
  const info = page.imageinfo?.[0];
  const title = page.title ?? "";
  if (!info || !title) return null;
  const file = title.replace(/^File:/i, "");
  if (!OK_EXT.test(file) || REJECT_NAME.test(file)) return null;

  const url = info.thumburl ?? info.url;
  if (!url) return null;

  const meta = info.extmetadata ?? {};
  const lat = Number(meta.GPSLatitude?.value);
  const lon = Number(meta.GPSLongitude?.value);
  const dist =
    Number.isFinite(lat) && Number.isFinite(lon) ? distanceM(req.lat, req.lon, lat, lon) : undefined;

  return {
    provider: "wikimedia",
    providerImageId: file,
    imageUrl: url,
    photographer: stripHtml(meta.Artist?.value) || "Wikimedia Commons",
    photographerUrl: info.descriptionurl ?? "",
    providerUrl: info.descriptionurl ?? `https://commons.wikimedia.org/wiki/${encodeURIComponent(title)}`,
    // DIE MASSE DER ORIGINALDATEI, nicht die des Vorschaubildes.
    //
    // `iiurlwidth=1880` heisst, dass JEDES Vorschaubild 1880 breit zurueckkommt — die
    // Bewertung sah damit bei jedem Commons-Treffer dieselbe Aufloesung und vergab
    // durchgehend 0,57 von 1,0 fuer dieses Merkmal. Ein 2560 px breites Original und ein
    // 1300 px breites waren ununterscheidbar, und in der Summe fiel dadurch fast jeder
    // Kandidat unter die Schwelle (gemessen am 21.09.2026 fuer Marburg: 28 Kandidaten,
    // keiner darueber).
    //
    // Das Seitenverhaeltnis ist bei beiden dasselbe, es bleibt also unveraendert; was sich
    // aendert, ist die Frage "wie gross ist das Bild WIRKLICH".
    width: Number(info.width ?? info.thumbwidth) || 0,
    height: Number(info.height ?? info.thumbheight) || 0,
    // Der Dateiname IST bei Commons die Beschreibung ("Marburg Schloss von Süden.jpg").
    // Unterstriche raus, sonst greift kein einziges Wort der Titelregeln.
    title: stripHtml(meta.ImageDescription?.value) || file.replace(/[_-]+/g, " ").replace(OK_EXT, ""),
    // COMMONS SAGT SELBST, WAS DIE DATEI IST — man muss nur danach fragen.
    //
    // Gemessen am 21.09.2026 an einer Stichprobe ueber dreissig Orte: Passau bekam
    // "Wenceslas Hollar - Passau.jpg" (ein Kupferstich des 17. Jahrhunderts), Hobart
    // "John Glover - Mount Wellington and Hobart Town" (ein Gemaelde von 1834). Beide tragen
    // weder eine Jahreszahl noch ein Kunstwort im Titel — nur den Namen des Kuenstlers, und
    // den kennt keine Sperrliste.
    //
    // In den Kategorien steht es dagegen klar: `PD-old-100-expired`, `PD-Art`,
    // "Landscape paintings of Australia". `PD-old` heisst "der Urheber ist seit 70+ Jahren
    // tot" — ein Bild, das diese Marke traegt, zeigt nicht das Wetter von heute.
    provenance: [meta.Categories?.value, meta.DateTimeOriginal?.value].filter(Boolean).join(" | "),
    // Der Dateiname WANDERT MIT, auch wenn `title` die Beschreibung traegt. Siehe
    // ImageCandidate.fileName: die Beschreibung ist oft nicht englisch, der Dateiname fast
    // immer — und er ist es, der "1880" oder "engraving" enthaelt.
    fileName: file.replace(OK_EXT, "").replace(/[_-]+/g, " "),
    distanceM: dist,
    queryUsed,
  };
}

/** Ein Abruf gegen die Commons-API, mit der gemeinsamen Fehler- und Rueckzugsbehandlung. */
async function ask(
  params: URLSearchParams,
  req: ImageRequest,
  queryUsed: string,
): Promise<{ candidates: ImageCandidate[]; status: number }> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${API}?${params}`, {
      headers: { "user-agent": COMMONS_UA, accept: "application/json" },
      signal: ctl.signal,
      // NICHT `cache: "no-store"`. Dieser Aufruf startet zwar im Hintergrund, aber er startet
      // INNERHALB des Renderdurchlaufs der Ortsseite — und ein no-store-fetch in diesem
      // Zusammenhang nimmt die ganze Route aus der ISR heraus. Genau das haelt
      // lib/api/render-path-caching.test.ts fest. Eine Stunde Gueltigkeit ist hier ohnehin
      // richtig: dieselbe Suche liefert in dieser Zeit dasselbe Ergebnis, und ein gecachter
      // Fehlschlag kostet nichts, weil der Rueckzug ebenfalls eine Stunde laeuft.
      next: { revalidate: SEARCH_REVALIDATE_S },
    });
    if (!res.ok) {
      await noteFailure("wikimedia", res.status);
      return { candidates: [], status: res.status };
    }
    const json = (await res.json()) as { query?: { pages?: CommonsPage[] } };
    const pages = json.query?.pages ?? [];
    const candidates = pages
      .map((p) => toCandidate(p, req, queryUsed))
      .filter((c): c is ImageCandidate => c !== null);
    return { candidates, status: res.status };
  } catch {
    await noteFailure("wikimedia", 503);
    return { candidates: [], status: 503 };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Die TEXTsuche — dieselben Begriffe, die auch an Pexels gehen.
 *
 * `filetype:bitmap` haelt SVG, Karten als Vektor und PDF draussen, bevor sie ueberhaupt
 * bewertet werden; der Namensraum 6 ist der Dateibereich.
 */
async function textSearch(
  req: ImageRequest,
  query: string,
): Promise<{ candidates: ImageCandidate[]; status: number }> {
  return ask(
    new URLSearchParams({
      action: "query",
      format: "json",
      formatversion: "2",
      generator: "search",
      gsrsearch: `filetype:bitmap ${query}`,
      gsrnamespace: "6",
      gsrlimit: String(LIMIT),
      prop: "imageinfo",
      iiprop: "url|size|extmetadata",
      iiurlwidth: String(THUMB_W),
      iiextmetadatafilter: "Artist|LicenseShortName|LicenseUrl|ImageDescription|GPSLatitude|GPSLongitude|Categories|DateTimeOriginal",
    }),
    req,
    query,
  );
}

async function geoSearch(req: ImageRequest, radius: number): Promise<{ candidates: ImageCandidate[]; status: number }> {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    generator: "geosearch",
    ggscoord: `${req.lat}|${req.lon}`,
    ggsradius: String(radius),
    ggslimit: String(LIMIT),
    ggsnamespace: "6", // Dateien
    prop: "imageinfo",
    iiprop: "url|size|extmetadata",
    iiurlwidth: String(THUMB_W),
    // Nur die Felder, die gebraucht werden — die vollstaendige extmetadata ist je Datei
    // mehrere Kilobyte Lizenztext. `Categories` und `DateTimeOriginal` sind dazugekommen:
    // Commons sagt darin selbst, ob eine Datei ein altes Kunstwerk ist (siehe toCandidate).
    iiextmetadatafilter: "Artist|LicenseShortName|LicenseUrl|ImageDescription|GPSLatitude|GPSLongitude|Categories|DateTimeOriginal",
  });
  return ask(params, req, `geosearch:${radius}m`);
}

/** Die Lizenz eines Commons-Bildes, fuer die Quellenangabe. */
export function commonsLicense(meta: Record<string, { value?: string }> | undefined): {
  license?: string;
  licenseUrl?: string;
} {
  return {
    license: stripHtml(meta?.LicenseShortName?.value) || undefined,
    licenseUrl: meta?.LicenseUrl?.value || undefined,
  };
}

/**
 * Der Anbieter.
 *
 * Kein Schluessel noetig, also immer "verfuegbar" — die Bremse ist allein das gemeinsame
 * Anfragebudget und der Rueckzug.
 */
export const WikimediaProvider: LocationImageProvider = {
  id: "wikimedia" as ImageProviderId,

  available(): boolean {
    return true;
  },

  async search(req: ImageRequest): Promise<ImageCandidate[]> {
    const seen = new Set<string>();
    const all: ImageCandidate[] = [];
    const ctx = contextOf(req);

    /** Ein Abruf, wenn das Budget ihn hergibt. `false` heisst: aufhoeren. */
    const versuch = async (
      f: () => Promise<{ candidates: ImageCandidate[]; status: number }>,
    ): Promise<boolean> => {
      // BUDGET JE ANFRAGE, nicht je Ort. Frueher nahm der Resolver EINE Einheit je
      // Aufloesung, und der Anbieter stellte danach bis zu drei Anfragen — bei einem Budget
      // von 60 also bis zu 180 gegen ein Kontingent von 200. Der Zaehler hiess "Anfragen"
      // und zaehlte etwas anderes.
      if (!(await takeBudget("wikimedia"))) return false;
      const { candidates, status } = await f();
      if (status === 429 || status >= 500) return false;
      for (const c of candidates) {
        if (seen.has(c.providerImageId)) continue;
        seen.add(c.providerImageId);
        all.push(c);
      }
      // Ein Treffer ueber der Schwelle beendet die Suche — jeder weitere Abruf ist bezahlt.
      return !pickBest(all, ctx);
    };

    // 1 — Textsuche mit den klugen Begriffen. Fuer eine Stadt die bessere Quelle.
    for (const q of searchQueries(req).slice(0, MAX_TEXT_QUERIES)) {
      if (!(await versuch(() => textSearch(req, q)))) return all;
    }

    // 2 — Geosuche, wachsender Radius. Der Weg fuer die kleinen Orte (§11).
    if (Number.isFinite(req.lat) && Number.isFinite(req.lon)) {
      for (const radius of RADII_M) {
        if (!(await versuch(() => geoSearch(req, radius)))) return all;
      }
    }
    return all;
  },
};
