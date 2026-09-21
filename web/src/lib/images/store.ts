import "server-only";
/**
 * ABLAGE der gefundenen Ortsbilder (§8).
 *
 * Drei Stufen, von schnell nach dauerhaft:
 *
 *   L0  kuratiert  — von Hand gepflegt, im Quelltext, schlaegt alles (curated.ts)
 *   L1  Prozess    — eine Map je Instanz, Millisekunden, ueberlebt keinen Neustart
 *   L2  Redis      — geteilt ueber alle Replikate, 180 Tage
 *   L3  Postgres   — ueber die Java-`api`, dauerhaft (lib/api/hero-images)
 *
 * WARUM NICHT DIREKT POSTGRES. ADR-0007: Next.js hat keine Datenbankverbindung, jede Abfrage
 * laeuft ueber die Java-`api`. Ein Zugriff dorthin kostet auf dem Renderpfad dieselbe
 * Groessenordnung wie die Wetterabfrage selbst — fuer einen Wert, der sich pro Ort einmal im
 * Jahr aendert. Redis davor ist deshalb nicht Bequemlichkeit, sondern die Bedingung dafuer,
 * dass der Hero die Seite nicht verlangsamt.
 *
 * WARUM L3 TROTZDEM. Redis ist ein Zwischenspeicher, kein Gedaechtnis: ein Neustart mit leerem
 * Datentraeger, ein FLUSHALL oder ein Instanzwechsel loescht alles. Ohne dauerhafte Stufe
 * saehe das so aus: ~232.000 Orte sind wieder unbekannt, und das Kontingent von 200 Anfragen
 * je Stunde braucht rechnerisch ueber einen Monat, um sie noch einmal durchzugehen. Die
 * Java-Tabelle ist der Boden; sie wird NUR bei einem Redis-Fehltreffer gelesen, also im
 * Normalbetrieb nie.
 *
 * Ein NEGATIVES Ergebnis wird ebenfalls gespeichert, und das ist der wichtigste Teil. Ohne es
 * fragt jeder Aufruf einer bildlosen Ortsseite erneut den Anbieter — bei ~232.000 Ortsseiten
 * und einem Kontingent von 200 Anfragen je Stunde heisst das: das Kontingent ist dauerhaft
 * leer, und die Orte, fuer die es ein Bild GAEBE, bekommen nie eines. Die Merkfrist ist
 * kuerzer als die positive (ein Ort kann spaeter ein Foto bekommen), aber sie ist da.
 */
import { cacheGet, cacheSet } from "@/lib/server/kv-cache";
import { deleteHeroImageRow, fetchHeroImage, putHeroImageRow, HERO_STORE_CONFIGURED } from "@/lib/api/hero-images";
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

const KEY = (key: string) => `img:hero:${key}`;

/** Der gespeicherte Eintrag. `null` im Wert heisst "nachgesehen, nichts gefunden". */
type Entry = { image: LocationHeroImage | null };

/**
 * L1 — ein kleiner, beschraenkter Prozessspeicher. Die Ortsseiten sind ISR-gecacht, also
 * trifft derselbe Ort denselben Prozess oft mehrmals kurz hintereinander.
 *
 * AM `globalThis` VERANKERT, und das ist kein Dev-Kniff, sondern eine Korrektur. Next buendelt
 * Server-Komponenten und Route-Handler getrennt; dieselbe Moduldatei kann damit ZWEIMAL
 * instanziiert werden, einmal im Baum der Seite und einmal im Baum der Route. Eine Map als
 * Modulvariable ist dann zwei Maps.
 *
 * Gemessen am 20.09.2026 im laufenden Dev-Server: die Ortsseite rendert
 * `<img src="/api/photo/de/marburg">`, weil IHRE Instanz das gefundene Bild kennt — und
 * derselbe Proxy antwortet auf genau diese Adresse 404, weil SEINE es nicht kennt. Mit Redis
 * faellt das nicht auf (beide lesen dieselbe Ablage), ohne Redis ist jedes Hero-Foto ein
 * toter Verweis. Die Auslieferung eines Bildes darf nicht davon abhaengen, ob ein
 * Zwischenspeicher konfiguriert ist.
 */
type HeroL1 = Map<string, { entry: Entry; exp: number }>;
const GLOBAL_L1 = Symbol.for("weathervio.images.heroL1");
const g = globalThis as unknown as Record<symbol, HeroL1 | undefined>;
const L1: HeroL1 = (g[GLOBAL_L1] ??= new Map());
const L1_MAX = 5_000;
/**
 * Wie lange ein L1-Eintrag gilt.
 *
 * Mit Redis ist L1 nur die schnelle Vorstufe — zehn Minuten reichen, danach liefert Redis
 * denselben Wert. OHNE Redis ist L1 die EINZIGE Ablage; dann muss es so lange halten wie der
 * Eintrag selbst, sonst sucht ein Ort alle zehn Minuten neu und das Anfragebudget ist weg.
 */
const HAS_REDIS = (process.env.REDIS_URL ?? "").trim().length > 0;

function l1Get(key: string): Entry | undefined {
  const hit = L1.get(key);
  if (!hit) return undefined;
  if (hit.exp <= Date.now()) {
    L1.delete(key);
    return undefined;
  }
  return hit.entry;
}

function l1Set(key: string, entry: Entry, ttlS: number): void {
  if (L1.size >= L1_MAX) {
    const oldest = L1.keys().next().value;
    if (oldest !== undefined) L1.delete(oldest);
  }
  const ms = (HAS_REDIS ? Math.min(ttlS, 600) : ttlS) * 1000;
  L1.set(key, { entry, exp: Date.now() + ms });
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
  placeKey: string | undefined,
): Promise<{ image: LocationHeroImage | null; known: boolean }> {
  const curated = curatedHero(placeKey);
  if (curated) return { image: curated, known: true };
  if (!placeKey) return { image: null, known: true }; // ohne Schluessel kein Eintrag, kein Suchen

  const l1 = l1Get(placeKey);
  if (l1) return { image: l1.image, known: true };

  const l2 = await cacheGet<Entry>(KEY(placeKey));
  if (l2) {
    l1Set(placeKey, l2, l2.image ? HIT_TTL_S : MISS_TTL_S);
    return { image: l2.image, known: true };
  }

  // L3 — nur beim Redis-Fehltreffer, also nach einem Neustart oder einem geleerten
  // Zwischenspeicher. Im Normalbetrieb wird dieser Zweig nie erreicht.
  if (HERO_STORE_CONFIGURED) {
    const row = await fetchHeroImage(placeKey);
    if (row) {
      // Eine Zeile OHNE Bildadresse ist der gemerkte Fehltreffer, kein Fehler: sie heisst
      // "nachgesehen, nichts gefunden" und muss genauso nach oben durchgereicht werden wie
      // ein Treffer. Sonst sucht die Anwendung nach jedem Neustart genau die Orte neu, fuer
      // die es ohnehin nichts gibt — und das ist die Mehrheit.
      const entry: Entry = { image: row.imageUrl ? row : null };
      l1Set(placeKey, entry, entry.image ? HIT_TTL_S : MISS_TTL_S);
      await cacheSet(KEY(placeKey), entry, entry.image ? HIT_TTL_S : MISS_TTL_S);
      return { image: entry.image, known: true };
    }
  }

  return { image: null, known: false };
}

/** Ein gefundenes Bild ablegen. */
export async function putHeroImage(image: LocationHeroImage): Promise<void> {
  const entry: Entry = { image };
  l1Set(image.placeKey, entry, HIT_TTL_S);
  await cacheSet(KEY(image.placeKey), entry, HIT_TTL_S);
  // Dauerhaft, damit ein geleerter Zwischenspeicher die Suche nicht von vorn beginnen laesst.
  // `void`: der Schreibweg laeuft ohnehin im Hintergrund und darf den Aufrufer nicht warten
  // lassen; ein Fehlschlag kostet nur den naechsten Kaltstart.
  if (HERO_STORE_CONFIGURED) void putHeroImageRow(image);
}

/** Merken, dass fuer diesen Ort nichts Brauchbares gefunden wurde. */
export async function putHeroMiss(placeKey: string): Promise<void> {
  // EIN VORHANDENES BILD WIRD NIE DURCH EINEN FEHLTREFFER ERSETZT.
  //
  // Der Fehltreffer entsteht auch bei einer NACHPRUEFUNG (Regelstand erhoeht), und eine
  // Nachpruefung kann aus Gruenden leer ausgehen, die mit dem Ort nichts zu tun haben:
  // Budget alle, Anbieter im Rueckzug, Netz weg. Ein Bild, das gestern gut war, ist heute
  // nicht schlechter, nur weil niemand nachsehen konnte — und der Fehltreffer haelt
  // MISS_TTL_S lang jede weitere Suche ab, macht sich also selbst dauerhaft.
  //
  // Der Aufrufer prueft das ebenfalls (resolver.ts: `gefragt`); hier steht die zweite,
  // datennaehere Haelfte derselben Regel, weil `putHeroMiss` auch von anderen Wegen
  // erreichbar ist.
  const vorhanden = await getHeroImage(placeKey);
  if (vorhanden.image) return;

  const entry: Entry = { image: null };
  l1Set(placeKey, entry, MISS_TTL_S);
  await cacheSet(KEY(placeKey), entry, MISS_TTL_S);
  // Der Fehltreffer wird ebenfalls dauerhaft gemerkt — als Zeile mit leerer Bildadresse.
  // Das ist der wichtigere der beiden Schreibwege: die Orte OHNE Bild sind die Mehrheit, und
  // sie sind es, die das Anfragebudget aufbrauchen wuerden.
  if (HERO_STORE_CONFIGURED) {
    void putHeroImageRow({
      placeKey,
      provider: "pexels",
      providerImageId: "",
      imageUrl: "",
      photographer: "",
      photographerUrl: "",
      providerUrl: "",
      width: 0,
      height: 0,
      dominantColor: "",
      objectPosition: "center",
      queryUsed: "",
      qualityScore: 0,
      verified: false,
      lastCheckedAt: new Date().toISOString(),
      place: "",
    });
  }
}

/**
 * Einen Eintrag fuer ungueltig erklaeren — "wenn Bild URL nicht mehr gueltig ist: invalid
 * markieren und spaeter neu aufloesen" (§36). Der Bildproxy ruft das, wenn der Anbieter 404
 * auf eine gespeicherte Adresse antwortet.
 */
export async function invalidateHeroImage(placeKey: string): Promise<void> {
  L1.delete(placeKey);
  l1Set(placeKey, { image: null }, 3600);
  // Als KURZEN Fehltreffer ablegen, nicht loeschen: sonst sucht der naechste Aufruf sofort
  // wieder, und wenn der Anbieter gerade Adressen umstellt, laeuft das Budget leer.
  await cacheSet(KEY(placeKey), { image: null } satisfies Entry, 3600);
  // In der dauerhaften Ablage dagegen GELOESCHT, nicht als Fehltreffer gemerkt: der Ort hat
  // ja moeglicherweise ein Bild, nur diese Adresse trug es nicht mehr. Ein gemerkter
  // Fehltreffer wuerde ihn fuer dreissig Tage von jeder neuen Suche ausschliessen.
  if (HERO_STORE_CONFIGURED) void deleteHeroImageRow(placeKey);
}

/** TEST ONLY. */
export function __clearHeroL1(): void {
  L1.clear();
}
