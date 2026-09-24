/**
 * Wind auf Flugniveau, aus Sicht eines frei fliegenden Piloten.
 *
 * Die Ansicht zeigte drei Zahlen — Boden, 925 hPa, 850 hPa — und ueberliess die Einordnung dem
 * Leser. Fuer einen Gleitschirm entscheidet aber genau diese Einordnung, ob der Tag fliegbar ist:
 * bei 12 km/h startet man, bei 30 raeumt man den Startplatz. Dieselbe Zahl heisst fuer einen
 * Segelflieger etwas anderes — deshalb steht hier die konservativere Lesart, und die Seite sagt
 * dazu, worauf sie sich bezieht.
 *
 * Die Schwellen sind die gaengigen Faustwerte der Ausbildung: bis etwa 15 km/h unkritisch,
 * darueber bis 25 km/h Erfahrungssache, ab 25 km/h (≈7 m/s) jenseits dessen, was die meisten
 * Schirme am Startplatz noch sicher machen.
 */
import type { AirVerdict } from "./air-guidance";

const LIMIT_KMH = 15;
const AVOID_KMH = 25;

/** Einstufung einer Windgeschwindigkeit (km/h) fuers Fliegen. `null` bleibt `null`. */
export function flightWindVerdict(kmh: number | null): AirVerdict | null {
  if (kmh == null || !Number.isFinite(kmh)) return null;
  if (kmh >= AVOID_KMH) return "avoid";
  if (kmh >= LIMIT_KMH) return "limit";
  return "ok";
}

/**
 * Nimmt der Wind mit der Hoehe so stark zu, dass es die Thermik zerreisst und den Versatz gross
 * macht? Wahr, wenn oben mindestens doppelt so viel weht wie unten UND oben die Grenze erreicht
 * ist — eine Verdopplung von 3 auf 6 km/h ist keine Scherung, die jemanden interessiert.
 */
export function strongShear(surfaceKmh: number | null, aloftKmh: number | null): boolean {
  if (surfaceKmh == null || aloftKmh == null) return false;
  if (aloftKmh < AVOID_KMH) return false;
  return aloftKmh >= Math.max(1, surfaceKmh) * 2;
}
