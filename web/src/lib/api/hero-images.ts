import "server-only";
/**
 * Der Client fuer die dauerhafte Ortsbilder-Ablage in der Java-`api`
 * ({@code /api/v1/hero-images/<cc>/<slug>}).
 *
 * ADR-0007: Next.js hat keine Datenbankverbindung; jede Abfrage laeuft hier durch. Wie alle
 * Clients dieses Verzeichnisses ist er BEST EFFORT — jeder Fehlerweg endet in `null` bzw.
 * einem stillen Nein, und der Aufrufer faellt auf Redis und am Ende auf den Wetterverlauf
 * zurueck. Ein nicht erreichbares Backend darf den Hero nicht kosten.
 *
 * KURZE FRISTEN. Diese Aufrufe liegen im Renderpfad der meistbesuchten Seitengattung des
 * Hauses; drei Sekunden sind hier schon viel fuer ein Foto, das nur Schmuck ist. Der Schreibweg
 * laeuft ohnehin im Hintergrund und darf noch weniger kosten.
 */
import { INTERNAL_ACCEPT_HEADERS, INTERNAL_JSON_HEADERS, INTERNAL_API_CONFIGURED } from "./internal-auth";
import type { LocationHeroImage } from "@/lib/images/types";

const BASE = (process.env.WEATHERVIO_BACKEND_ORIGIN ?? "").trim().replace(/\/+$/, "");
const ROOT = BASE && INTERNAL_API_CONFIGURED ? `${BASE}/api/v1/hero-images` : "";

const READ_TIMEOUT_MS = 2500;
/** Wie lange eine gelesene Zeile gilt. Siehe die Begruendung am fetch. */
const READ_REVALIDATE_S = 300;
const WRITE_TIMEOUT_MS = 3000;

/** Ist die dauerhafte Ablage ueberhaupt konfiguriert? */
export const HERO_STORE_CONFIGURED = ROOT.length > 0;

/** Die Zeilenform, wie die Java-Seite sie liefert. */
interface HeroImageRowJson extends Omit<LocationHeroImage, "placeKey"> {
  placeKey: string;
}

function pathOf(placeKey: string): string | null {
  const [cc, ...rest] = placeKey.split(":");
  const slug = rest.join(":");
  if (!/^[a-z]{2}$/.test(cc) || !/^[a-z0-9-]{1,120}$/.test(slug)) return null;
  return `${ROOT}/${cc}/${slug}`;
}

/**
 * Der gespeicherte Eintrag, oder `null`.
 *
 * DREI ANTWORTEN, und die dritte ist der Grund fuer die Form:
 *   - eine Zeile mit Bild        → anzeigen
 *   - eine Zeile OHNE Bild       → nachgesehen, es gibt keins. Nicht erneut suchen.
 *   - `null` (404 oder Ausfall)  → nichts bekannt. Suche anstossen.
 *
 * Der zweite Fall ist eine ZEILE mit leerem `imageUrl`, nicht `null` — deshalb reicht diese
 * Funktion die Zeile durch, statt sie zu einem Bild-oder-nichts zu flachen.
 */
export async function fetchHeroImage(placeKey: string): Promise<LocationHeroImage | null> {
  const url = pathOf(placeKey);
  if (!url) return null;
  try {
    const res = await fetch(url, {
      headers: INTERNAL_ACCEPT_HEADERS,
      signal: AbortSignal.timeout(READ_TIMEOUT_MS),
      // EIGENER CACHE-SCHLUESSEL statt `cache: "no-store"`. Ein erster Entwurf stand hier mit
      // no-store und der Begruendung, diese Route liege nicht im Renderpfad — das ist falsch:
      // `getHeroImage` wird aus `resolveLocationHero` gerufen, und das steht mitten im Render
      // der Ortsseite. Ein no-store-fetch dort nimmt die ganze Route aus der ISR heraus, fuer
      // ~232.000 Stadtseiten. lib/api/render-path-caching.test.ts haelt das fest und hat es
      // gefangen.
      //
      // Fuenf Minuten sind hier folgenlos: gelesen wird diese Stufe nur beim Redis-Fehltreffer,
      // und derselbe Aufruf schreibt das Ergebnis sofort nach Redis zurueck.
      next: { revalidate: READ_REVALIDATE_S },
    });
    if (!res.ok) return null;
    const j = (await res.json()) as HeroImageRowJson;
    return j?.placeKey ? (j as LocationHeroImage) : null;
  } catch {
    return null;
  }
}

/** Einen Eintrag dauerhaft ablegen. Still — ein Schreibfehler kostet nur den naechsten
 *  Kaltstart, nicht die Seite. */
export async function putHeroImageRow(image: LocationHeroImage): Promise<void> {
  const url = pathOf(image.placeKey);
  if (!url) return;
  try {
    await fetch(url, {
      method: "PUT",
      headers: INTERNAL_JSON_HEADERS,
      body: JSON.stringify(image),
      // Kein `cache`-Feld: ein PUT wird von Next nie zwischengespeichert, und die Angabe waere
      // ausserdem dieselbe Zeichenkette, die der Waechter oben verbietet.
      signal: AbortSignal.timeout(WRITE_TIMEOUT_MS),
    });
  } catch {
    /* best effort */
  }
}

/** Einen ungueltig gewordenen Eintrag loeschen. */
export async function deleteHeroImageRow(placeKey: string): Promise<void> {
  const url = pathOf(placeKey);
  if (!url) return;
  try {
    await fetch(url, {
      method: "DELETE",
      headers: INTERNAL_ACCEPT_HEADERS,
      signal: AbortSignal.timeout(WRITE_TIMEOUT_MS),
    });
  } catch {
    /* best effort */
  }
}
