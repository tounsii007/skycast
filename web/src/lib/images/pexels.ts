import "server-only";
/**
 * PEXELS als primaere externe Fotoquelle (§7).
 *
 * Geprueft an der API-Doku am 20.09.2026:
 *   - Kontingent: 200 Anfragen/Stunde, 20.000/Monat im Standardschluessel.
 *   - Quellenangabe: ein gut sichtbarer Link auf Pexels UND, wo moeglich, der Fotograf
 *     ("Photo by John Doe on Pexels") mit Link auf die Fotoseite. Beides setzt
 *     LocationImageCredit um; §10 verbietet ausdruecklich, es zu entfernen.
 *   - Das Foto-Objekt traegt id, width, height, url, photographer, photographer_url,
 *     avg_color, alt und die `src`-Varianten (original/large2x/large/medium/…).
 *
 * Der Schluessel steht in PEXELS_API_KEY und ist SERVERSEITIG. Kein NEXT_PUBLIC_ (§48/§49):
 * dieses Modul traegt `server-only`, also bricht der Build, wenn es je in einer
 * Client-Komponente landet.
 */
import { noteFailure, takeBudget } from "./budget";
import type { ImageCandidate, ImageProviderId, LocationImageProvider, ImageRequest } from "./types";
import { searchQueries } from "./queries";
import { contextOf, pickBest } from "./scoring";

const API = "https://api.pexels.com/v1/search";
const TIMEOUT_MS = 6000;
/** Wie lange eine Suchantwort gilt. Siehe die Begruendung am fetch. */
const SEARCH_REVALIDATE_S = 3600;
/** Wie viele Treffer je Begriff bewertet werden. 15 ist der Anbieter-Standard und reicht:
 *  wenn unter fuenfzehn Treffern kein brauchbarer ist, ist der Begriff falsch, nicht die Menge. */
const PER_PAGE = 15;
/** Hoechstens so viele Begriffe je Ort — jeder kostet eine Anfrage aus dem Stundenbudget. */
export const MAX_QUERIES = 3;

function apiKey(): string {
  return (process.env.PEXELS_API_KEY ?? "").trim();
}

interface PexelsPhoto {
  id: number;
  width: number;
  height: number;
  url: string;
  photographer: string;
  photographer_url: string;
  avg_color: string | null;
  alt: string | null;
  src: Record<string, string>;
}

/**
 * Welche `src`-Variante gespeichert wird.
 *
 * NICHT `original`: das sind bei Pexels regelmaessig 5.000 px breite Dateien von mehreren
 * Megabyte, und §35 verlangt ausdruecklich, dass auf dem Telefon kein 4.000-px-Foto landet.
 * `large2x` ist auf 1880 px begrenzt und deckt jeden Hero bis zum 2x-Desktop ab; der Bildproxy
 * skaliert daraus die kleineren Breiten.
 */
function heroSrc(p: PexelsPhoto): string | null {
  return p.src?.large2x ?? p.src?.large ?? p.src?.original ?? null;
}

function toCandidate(p: PexelsPhoto): ImageCandidate | null {
  const imageUrl = heroSrc(p);
  if (!imageUrl) return null;
  return {
    provider: "pexels",
    providerImageId: String(p.id),
    imageUrl,
    photographer: p.photographer ?? "",
    photographerUrl: p.photographer_url ?? "",
    providerUrl: p.url ?? "",
    width: Number(p.width) || 0,
    height: Number(p.height) || 0,
    dominantColor: p.avg_color ?? undefined,
    // `alt` ist die einzige Inhaltsbeschreibung, die Pexels liefert — die Textquelle fuer
    // die Ausschlussregeln aus §9.
    title: p.alt ?? undefined,
  };
}

async function searchOnce(query: string): Promise<{ candidates: ImageCandidate[]; status: number }> {
  const key = apiKey();
  if (!key) return { candidates: [], status: 0 };

  const url = `${API}?query=${encodeURIComponent(query)}&per_page=${PER_PAGE}&orientation=landscape&size=large`;
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      headers: { authorization: key, accept: "application/json" },
      signal: ctl.signal,
      // Der Next-fetch-Cache darf hier NICHT greifen: die Antwort wird ohnehin dauerhaft in
      // der eigenen Ablage gespeichert, und ein zweiter Zwischenspeicher ueber einem Ergebnis,
      // das einmal im Jahr abgefragt wird, bringt nichts als Speicher.
      // NICHT `cache: "no-store"`. Dieser Aufruf startet zwar im Hintergrund, aber er startet
      // INNERHALB des Renderdurchlaufs der Ortsseite — und ein no-store-fetch in diesem
      // Zusammenhang nimmt die ganze Route aus der ISR heraus. Genau das haelt
      // lib/api/render-path-caching.test.ts fest. Eine Stunde Gueltigkeit ist hier ohnehin
      // richtig: dieselbe Suche liefert in dieser Zeit dasselbe Ergebnis, und ein gecachter
      // Fehlschlag kostet nichts, weil der Rueckzug ebenfalls eine Stunde laeuft.
      next: { revalidate: SEARCH_REVALIDATE_S },
    });
    if (!res.ok) {
      await noteFailure("pexels", res.status);
      return { candidates: [], status: res.status };
    }
    const json = (await res.json()) as { photos?: PexelsPhoto[] };
    const candidates = (json.photos ?? []).map(toCandidate).filter((c): c is ImageCandidate => c !== null);
    return { candidates, status: res.status };
  } catch {
    // Zeitueberschreitung oder Netzfehler — wie ein 5xx behandeln: kurzer Rueckzug, Fallback.
    await noteFailure("pexels", 503);
    return { candidates: [], status: 503 };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Der Anbieter.
 *
 * `search` probiert die Begriffe der Reihe nach und HOERT AUF, sobald einer einen Kandidaten
 * ueber der Qualitaetsschwelle liefert. Das ist der Unterschied zwischen einer und drei
 * Anfragen je Ort — bei einem Stundenbudget von 60 also zwischen 60 und 20 aufgeloesten Orten
 * je Stunde.
 */
export const PexelsProvider: LocationImageProvider = {
  id: "pexels" as ImageProviderId,

  available(): boolean {
    return apiKey().length > 0;
  },

  async search(req: ImageRequest): Promise<ImageCandidate[]> {
    if (!this.available()) return [];
    const queries = searchQueries(req).slice(0, MAX_QUERIES);
    const seen = new Set<string>();
    const all: ImageCandidate[] = [];

    for (const q of queries) {
      // BUDGET JE ANFRAGE. Der Resolver nahm frueher EINE Einheit je Ort und liess den
      // Anbieter danach bis zu MAX_QUERIES Begriffe stellen — bei 60 Einheiten also bis zu
      // 180 Anfragen gegen ein Kontingent von 200 je Stunde. Hier kostet jeder Begriff
      // genau eine Einheit, und der Zaehler heisst wieder, was er zaehlt.
      if (!(await takeBudget("pexels"))) break;
      const { candidates, status } = await searchOnce(q);
      // 429 oder 5xx: nicht den naechsten Begriff hinterherwerfen. Der Rueckzug steht schon.
      if (status === 429 || status >= 500) break;
      for (const c of candidates) {
        if (seen.has(c.providerImageId)) continue;
        seen.add(c.providerImageId);
        // Der Begriff, der zum Treffer gefuehrt hat, wandert in den Datensatz.
        all.push({ ...c, queryUsed: q });
      }
      // Genug: ein Treffer ueber der Schwelle beendet die Suche.
      if (pickBest(all, contextOf(req))) break;
    }
    return all;
  },
};
