import "server-only";
/**
 * ANFRAGE-BUDGET UND RUECKZUG fuer die externen Bildanbieter (§36, §52).
 *
 * Pexels erlaubt im Standardkontingent 200 Anfragen je Stunde und 20.000 je Monat (Doku,
 * gelesen am 20.09.2026). Weathervio hat ~232.000 Ortsseiten. Eine Bildsuche je Seitenaufruf
 * waere das Kontingent nach acht Minuten Betrieb — und danach 429 fuer alles, auch fuer die
 * Orte, die noch gar kein Bild haben.
 *
 * Deshalb gilt: die Suche ist ein HINTERGRUNDVORGANG mit eigenem Budget, nie ein Schritt im
 * Rendern einer Seite. Dieses Modul haelt das Budget und den Rueckzug.
 *
 * Beides liegt im gemeinsamen Redis, nicht im Prozess. Der Grund ist derselbe wie bei
 * kv-cache: die Frontends laufen mehrfach. Ein Budget je Prozess waere bei drei Replikaten ein
 * dreifaches Budget, und ein Rueckzug je Prozess hiesse, dass zwei von drei Replikaten
 * weiterhin gegen eine 429-Wand laufen. Faellt Redis aus, greift der prozesslokale Rueckfall —
 * dann ist das Budget zu grosszuegig, aber die Seite laeuft, und das ist die richtige
 * Reihenfolge.
 */
import { cacheGet, cacheSet } from "@/lib/server/kv-cache";
import type { ImageProviderId } from "./types";

const clampInt = (raw: string | undefined, dflt: number, lo: number, hi: number): number => {
  const s = (raw ?? "").trim();
  if (s === "") return dflt;
  const n = Number(s);
  return Number.isFinite(n) ? Math.max(lo, Math.min(hi, Math.round(n))) : dflt;
};

/**
 * Wie viele Anbieter-Anfragen je Stunde. Deutlich unter den erlaubten 200: eine Aufloesung
 * kostet bis zu drei Suchbegriffe, und das Kontingent gilt fuer den ganzen Schluessel — also
 * auch fuer alles, was spaeter noch dazukommt.
 */
export const HOURLY_BUDGET = clampInt(process.env.IMAGE_LOOKUP_HOURLY_BUDGET, 60, 0, 190);

/**
 * DAS BUDGET FUER WIKIMEDIA — ein eigenes, und ein anderes.
 *
 * Die 60 oben stammen aus dem Kontingent von PEXELS (200 je Stunde, vertraglich). Sie galten
 * bis zum 21.09.2026 fuer ALLE Anbieter, also auch fuer Wikipedia und Commons — und die haben
 * gar kein Stundenkontingent, sondern eine Hoeflichkeitsregel: sprechende Kennung, keine
 * parallelen Anfragen, Rueckzug bei Fehlern (alles erfuellt, siehe wikimedia.ts). Mit 60 je
 * Stunde brauchte ein kaltes System fuer die Hauptstaedte der Welt einen halben Tag, und bis
 * dahin standen sie ohne Bild da.
 *
 * 600 je Stunde sind zehn Anfragen in der Minute — fuer die Wikimedia-API eine
 * verschwindende Last. Einstellbar ueber IMAGE_LOOKUP_HOURLY_BUDGET_WIKIMEDIA.
 */
export const HOURLY_BUDGET_WIKIMEDIA = clampInt(process.env.IMAGE_LOOKUP_HOURLY_BUDGET_WIKIMEDIA, 600, 0, 3600);

/** Das Stundenbudget eines Anbieters. */
function budgetFuer(provider: ImageProviderId): number {
  return provider === "wikimedia" ? HOURLY_BUDGET_WIKIMEDIA : HOURLY_BUDGET;
}

/** Wie lange nach einem 429 gar nicht mehr gefragt wird. */
const BACKOFF_429_S = clampInt(process.env.IMAGE_BACKOFF_429_S, 3600, 60, 86_400);
/** Wie lange nach einem 5xx / Netzfehler. Kuerzer — das ist meist voruebergehend. */
const BACKOFF_5XX_S = clampInt(process.env.IMAGE_BACKOFF_5XX_S, 300, 30, 86_400);

const BUDGET_KEY = (p: ImageProviderId, hour: string) => `img:budget:${p}:${hour}`;
const BACKOFF_KEY = (p: ImageProviderId) => `img:backoff:${p}`;

/** Der aktuelle Stundenschlitz, als YYYY-MM-DDTHH. Der Zaehler laeuft mit ihm ab. */
function hourSlot(now = Date.now()): string {
  return new Date(now).toISOString().slice(0, 13);
}

/**
 * Prozesslokaler Rueckfall, wenn Redis fehlt. Bewusst simpel: ein Zaehler je Stundenschlitz,
 * der beim Wechsel zurueckgesetzt wird.
 */
const localCount = new Map<string, number>();

/** Liegt fuer diesen Anbieter gerade ein Rueckzug an? */
export async function inBackoff(provider: ImageProviderId, now = Date.now()): Promise<boolean> {
  const until = await cacheGet<number>(BACKOFF_KEY(provider));
  return typeof until === "number" && until > now;
}

/**
 * Nach einer abgelehnten Antwort den Rueckzug setzen.
 *
 * "Wenn Pexels HTTP 429 liefert: NICHT wiederholt sofort versuchen" (§36). Ein 429 heisst,
 * dass das Kontingent fuer diese Stunde weg ist — jede weitere Anfrage ist verschenkt und
 * verlaengert bei manchen Anbietern die Sperre.
 */
export async function noteFailure(provider: ImageProviderId, status: number, now = Date.now()): Promise<void> {
  const seconds = status === 429 ? BACKOFF_429_S : BACKOFF_5XX_S;
  await cacheSet(BACKOFF_KEY(provider), now + seconds * 1000, seconds);
}

/**
 * Eine Anfrage aus dem Budget nehmen. `false` heisst: diese Stunde nicht mehr.
 *
 * Der Zaehler ist absichtlich nicht atomar (kv-cache kennt kein INCR). Bei drei Replikaten,
 * die gleichzeitig lesen, kann er um wenige Anfragen danebenliegen — bei einem Budget von 60
 * gegen ein Limit von 200 ist das ohne Folgen, und ein exakter Zaehler waere eine eigene
 * Redis-Schnittstelle fuer nichts.
 */
export async function takeBudget(provider: ImageProviderId, now = Date.now()): Promise<boolean> {
  const budget = budgetFuer(provider);
  if (budget <= 0) return false;
  if (await inBackoff(provider, now)) return false;

  const slot = hourSlot(now);
  const key = BUDGET_KEY(provider, slot);
  const used = (await cacheGet<number>(key)) ?? localCount.get(key) ?? 0;
  if (used >= budget) return false;

  // Zwei Stunden Lebensdauer, damit ein Schlitz an der Stundengrenze nicht verschwindet,
  // bevor er abgelaufen ist.
  await cacheSet(key, used + 1, 7200);
  localCount.set(key, used + 1);
  // Alte Schlitze aus dem prozesslokalen Rueckfall werfen (die Karte waechst sonst ewig).
  for (const k of localCount.keys()) if (!k.endsWith(slot)) localCount.delete(k);
  return true;
}

/**
 * Duerfte dieser Anbieter jetzt UEBERHAUPT fragen? Lesend, verbraucht nichts.
 *
 * Der Unterschied zu `takeBudget` ist der Grund, warum es diese Funktion gibt: der Aufrufer
 * muss unterscheiden koennen zwischen "gesucht und nichts gefunden" und "gar nicht erst
 * gefragt". Nur das erste darf als Fehltreffer abgelegt werden — siehe resolver.ts.
 */
export async function canAsk(provider: ImageProviderId, now = Date.now()): Promise<boolean> {
  const budget = budgetFuer(provider);
  if (budget <= 0) return false;
  if (await inBackoff(provider, now)) return false;
  const key = BUDGET_KEY(provider, hourSlot(now));
  const used = (await cacheGet<number>(key)) ?? localCount.get(key) ?? 0;
  return used < budget;
}

/** TEST ONLY: den prozesslokalen Zaehler leeren. */
export function __clearLocalBudget(): void {
  localCount.clear();
}
