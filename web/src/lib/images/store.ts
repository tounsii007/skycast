import "server-only";
/**
 * ABLAGE der gefundenen Ortsbilder (§8).
 *
 * Drei Stufen, von schnell nach dauerhaft:
 *
 *   L0  kuratiert  — von Hand gepflegt, im Quelltext, schlaegt alles (curated.ts)
 *   L1  Prozess    — eine Map je Instanz, Millisekunden, ueberlebt keinen Neustart
 *   L2  Redis      — geteilt ueber alle Replikate, 180 Tage
 *   L3  Postgres   — ueber die Java-`api`, dauerhaft (siehe hero-store.ts)
 *
 * WARUM NICHT DIREKT POSTGRES. ADR-0007: Next.js hat keine Datenbankverbindung, jede Abfrage
 * laeuft ueber die Java-`api`. Ein Zugriff dorthin kostet auf dem Renderpfad dieselbe
 * Groessenordnung wie die Wetterabfrage selbst — fuer einen Wert, der sich pro Ort einmal im
 * Jahr aendert. Redis davor ist deshalb nicht Bequemlichkeit, sondern die Bedingung dafuer,
 * dass der Hero die Seite nicht verlangsamt.
 *
 * Ein NEGATIVES Ergebnis wird ebenfalls gespeichert, und das ist der wichtigste Teil. Ohne es
 * fragt jeder Aufruf einer bildlosen Ortsseite erneut den Anbieter — bei ~232.000 Ortsseiten
 * und einem Kontingent von 200 Anfragen je Stunde heisst das: das Kontingent ist dauerhaft
 * leer, und die Orte, fuer die es ein Bild GAEBE, bekommen nie eines. Die Merkfrist ist
 * kuerzer als die positive (ein Ort kann spaeter ein Foto bekommen), aber sie ist da.
 */
import { cacheGet, cacheSet } from "@/lib/server/kv-cache";
import { curatedHero } from "./curated";
import type { LocationHeroImage } from "./types";

const clampInt = (raw: string | undefined, dflt: number, lo: number, hi: number): number => {
  const s = (raw ?? "").trim();
  if (s === "") return dflt;
  const n = Number(s);
  return Number.isFinite(n) ? Math.max(lo, Math.min(hi, Math.round(n))) : dflt;
};

const DAY_S = 86_400;
/** Wie lange ein gefundenes Bild gilt. Lang: ein Stadtbild veraltet nicht. */
const HIT_TTL_S = clampInt(process.env.HERO_IMAGE_TTL_S, 180 * DAY_S, DAY_S, 400 * DAY_S);
/** Wie lange ein "kein Bild gefunden" gilt, bevor erneut gesucht werden darf. */
const MISS_TTL_S = clampInt(process.env.HERO_IMAGE_MISS_TTL_S, 30 * DAY_S, 3600, 400 * DAY_S);

const KEY = (id: number) => `img:hero:${id}`;

/** Der gespeicherte Eintrag. `null` im Wert heisst "nachgesehen, nichts gefunden". */
type Entry = { image: LocationHeroImage | null };

// L1: ein kleiner, beschraenkter Prozessspeicher. Die Ortsseiten sind ISR-gecacht, also
// trifft derselbe Ort denselben Prozess oft mehrmals kurz hintereinander.
const L1 = new Map<number, { entry: Entry; exp: number }>();
const L1_MAX = 5_000;
const L1_TTL_MS = 10 * 60_000;

function l1Get(id: number): Entry | undefined {
  const hit = L1.get(id);
  if (!hit) return undefined;
  if (hit.exp <= Date.now()) {
    L1.delete(id);
    return undefined;
  }
  return hit.entry;
}

function l1Set(id: number, entry: Entry): void {
  if (L1.size >= L1_MAX) {
    const oldest = L1.keys().next().value;
    if (oldest !== undefined) L1.delete(oldest);
  }
  L1.set(id, { entry, exp: Date.now() + L1_TTL_MS });
}

/**
 * Das gespeicherte Bild eines Ortes.
 *
 * Drei moegliche Antworten, und der Unterschied zwischen den letzten beiden ist der Kern
 * dieser Datei:
 *   - ein Bild            → anzeigen
 *   - `null` + `known`    → nachgesehen, es gibt keins. NICHT erneut suchen.
 *   - `null` + `!known`   → noch nie nachgesehen. Suche anstossen (im Hintergrund).
 */
export async function getHeroImage(
  locationId: number | undefined,
): Promise<{ image: LocationHeroImage | null; known: boolean }> {
  const curated = curatedHero(locationId);
  if (curated) return { image: curated, known: true };
  if (!locationId) return { image: null, known: true }; // ohne Id kein Eintrag, kein Suchen

  const l1 = l1Get(locationId);
  if (l1) return { image: l1.image, known: true };

  const l2 = await cacheGet<Entry>(KEY(locationId));
  if (l2) {
    l1Set(locationId, l2);
    return { image: l2.image, known: true };
  }
  return { image: null, known: false };
}

/** Ein gefundenes Bild ablegen. */
export async function putHeroImage(image: LocationHeroImage): Promise<void> {
  const entry: Entry = { image };
  l1Set(image.locationId, entry);
  await cacheSet(KEY(image.locationId), entry, HIT_TTL_S);
}

/** Merken, dass fuer diesen Ort nichts Brauchbares gefunden wurde. */
export async function putHeroMiss(locationId: number): Promise<void> {
  const entry: Entry = { image: null };
  l1Set(locationId, entry);
  await cacheSet(KEY(locationId), entry, MISS_TTL_S);
}

/**
 * Einen Eintrag fuer ungueltig erklaeren — "wenn Bild URL nicht mehr gueltig ist: invalid
 * markieren und spaeter neu aufloesen" (§36). Der Bildproxy ruft das, wenn der Anbieter 404
 * auf eine gespeicherte Adresse antwortet.
 */
export async function invalidateHeroImage(locationId: number): Promise<void> {
  L1.delete(locationId);
  // Als KURZEN Fehltreffer ablegen, nicht loeschen: sonst sucht der naechste Aufruf sofort
  // wieder, und wenn der Anbieter gerade Adressen umstellt, laeuft das Budget leer.
  await cacheSet(KEY(locationId), { image: null } satisfies Entry, 3600);
}

/** TEST ONLY. */
export function __clearHeroL1(): void {
  L1.clear();
}
