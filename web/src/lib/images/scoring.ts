/**
 * BILDBEWERTUNG (§9) — "nicht automatisch das erste Suchergebnis verwenden".
 *
 * Der erste Treffer einer Bildsuche ist der beliebteste, nicht der passendste. Bei
 * "Marburg Germany old town" ist das oft ein Hochformat-Portrait vor einer Fachwerkwand: viele
 * Likes, als Hero unbrauchbar. Diese Datei ist der Filter dazwischen.
 *
 * Das Ergebnis ist eine Zahl zwischen 0 und 1 und eine BEGRUENDUNG. Die Begruendung ist nicht
 * Zierde — wenn spaeter jemand fragt, warum ein Ort den Wetterverlauf statt eines Fotos zeigt,
 * ist sie die Antwort, und sie steht im gespeicherten Datensatz.
 *
 * §51 ist der Massstab: "Wenn ein Bild qualitativ schlecht ist: Fallback verwenden." Lieber ein
 * gestalteter Wetterverlauf als ein schlechtes Foto — der Nutzer soll nie denken "hier fehlt ein
 * Foto", und ein falsches Foto ist schlimmer als keines.
 *
 * GEWICHTET, NICHT ADDIERT. Vier Merkmale tragen bei, aber eines davon — die Entfernung zum Ort
 * — kennt nur die Geosuche; Pexels liefert keine Koordinaten. Addiert man die Anteile, bekommt
 * jeder Pexels-Treffer die Naehe-Punkte geschenkt, ohne sie verdient zu haben: gemessen am
 * eigenen Test blieb ein 16:9-Foto mit dem Titel "Portrait of a woman smiling" dadurch bei
 * 0,58 und damit ueber der Schwelle. Der Durchschnitt ueber die ANWENDBAREN Merkmale gibt
 * dieselbe Zahl nur dort, wo sie gemessen wurde: derselbe Fall faellt jetzt auf 0,48.
 */
import { TITLE_BONUSES, TITLE_PENALTIES } from "./queries";
import type { ImageCandidate } from "./types";

/** Darunter wird ein Kandidat nicht ausgeliefert — dann gilt der Wetterverlauf. */
export const MIN_QUALITY = 0.55;

/** Hero-Seitenverhaeltnis: von 16:9 bis etwa 2,4:1 ist ideal (§9). */
const IDEAL_AR_MIN = 16 / 9; // 1.778
const IDEAL_AR_MAX = 2.4;
/** Darunter ist es kein Hero mehr, sondern ein Quadrat oder ein Hochformat. */
const HARD_AR_MIN = 1.25;
/** Unter dieser Breite reicht es nicht einmal fuer einen Telefon-Hero in 2x. */
const HARD_MIN_WIDTH = 1200;
/** Ab hier ist die Aufloesung fuer jeden Hero gut genug. */
const GOOD_WIDTH = 2400;

/**
 * Wie weit ein geosuchtes Bild vom Ort entfernt sein darf (§11).
 *
 * "Ein Foto 20 km entfernt darf nicht automatisch als Foto des Dorfes ausgegeben werden." Die
 * Commons-Geosuche laesst ohnehin hoechstens 10 km zu (gsradius, gemessen an der API-Hilfe am
 * 20.09.2026), aber auch darunter ist Naehe nicht gleich Zugehoerigkeit: bis 2 km voll, danach
 * faellt der Beitrag linear, ab 8 km zaehlt das Bild nicht mehr als Ortsbild.
 */
const DIST_FULL_M = 2_000;
const DIST_ZERO_M = 8_000;

/** Die Gewichte der vier Merkmale. Die Entfernung zaehlt nur mit, wenn sie bekannt ist. */
const W_ASPECT = 0.3;
const W_RESOLUTION = 0.25;
const W_TITLE = 0.25;
const W_DISTANCE = 0.2;

export interface Score {
  /** 0..1. */
  value: number;
  /** Warum. Kurz, englisch, maschinenlesbar genug fuer ein Log. */
  reasons: string[];
  /** Harte Ausschlussgruende — bei einem davon ist `value` 0. */
  rejected: string[];
}

function clamp01(n: number): number {
  return n < 0 ? 0 : n > 1 ? 1 : n;
}

/**
 * Bewertet einen Kandidaten.
 *
 * Harte Ausschluesse zuerst (Hochformat, zu klein, zu weit weg) — die sind keine Abzuege,
 * sondern ein Nein. Danach der gewichtete Durchschnitt der anwendbaren Merkmale.
 */
export function scoreCandidate(c: ImageCandidate): Score {
  const reasons: string[] = [];
  const rejected: string[] = [];

  const w = Number(c.width) || 0;
  const h = Number(c.height) || 0;
  const ar = h > 0 ? w / h : 0;

  // ── Harte Ausschluesse ──────────────────────────────────────────────────────
  if (!w || !h) rejected.push("no-dimensions");
  // "Portrait-Bilder nicht als Desktop Hero verwenden" (§9). Ein Hochformat in einen
  // 2:1-Rahmen zu schneiden heisst, 60 % des Bildes wegzuwerfen — und der Rest ist dann fast
  // immer ein Ausschnitt, der nichts mehr zeigt.
  else if (ar < HARD_AR_MIN) rejected.push(`aspect-${ar.toFixed(2)}`);
  if (w && w < HARD_MIN_WIDTH) rejected.push(`width-${w}`);
  if (typeof c.distanceM === "number" && c.distanceM > DIST_ZERO_M) {
    rejected.push(`distance-${Math.round(c.distanceM)}m`);
  }
  if (rejected.length) return { value: 0, reasons, rejected };

  // ── Seitenverhaeltnis ───────────────────────────────────────────────────────
  let aspect: number;
  if (ar >= IDEAL_AR_MIN && ar <= IDEAL_AR_MAX) {
    aspect = 1;
    reasons.push("aspect-ideal");
  } else if (ar < IDEAL_AR_MIN) {
    aspect = (ar - HARD_AR_MIN) / (IDEAL_AR_MIN - HARD_AR_MIN);
    reasons.push("aspect-narrow");
  } else {
    // Sehr breite Panoramen (3:1 und mehr) sind als Hero auch nicht ideal — sie werden
    // vertikal beschnitten, bis nur noch ein Streifen Himmel bleibt.
    aspect = clamp01(1 - (ar - IDEAL_AR_MAX) / 1.6);
    reasons.push("aspect-wide");
  }

  // ── Aufloesung ──────────────────────────────────────────────────────────────
  const resolution = clamp01((w - HARD_MIN_WIDTH) / (GOOD_WIDTH - HARD_MIN_WIDTH));
  if (w >= GOOD_WIDTH) reasons.push("resolution-high");

  // ── Titel ───────────────────────────────────────────────────────────────────
  // Der Titel ist das einzige Signal, das etwas ueber den INHALT sagt. Er ist schwach — viele
  // Fotos haben keinen —, deshalb ist die Grundlage ein neutrales 0,5 und der Titel verschiebt
  // nur. Ein Abzug wiegt schwerer als ein Bonus: "portrait" ist ein zuverlaessigeres Nein,
  // als "landmark" ein Ja ist.
  const title = (c.title ?? "").toLowerCase();
  let titleScore = 0.5;
  if (title) {
    const bad = TITLE_PENALTIES.filter((p) => title.includes(p));
    const good = TITLE_BONUSES.filter((p) => title.includes(p));
    if (bad.length) {
      titleScore -= Math.min(0.6, 0.3 * bad.length);
      reasons.push(`title-penalty:${bad.join("+")}`);
    }
    if (good.length) {
      titleScore += Math.min(0.4, 0.2 * good.length);
      reasons.push(`title-bonus:${good.join("+")}`);
    }
  } else {
    reasons.push("title-none");
  }
  titleScore = clamp01(titleScore);

  // ── Naehe (nur bei Geosuche) ────────────────────────────────────────────────
  let weightSum = W_ASPECT + W_RESOLUTION + W_TITLE;
  let sum = W_ASPECT * aspect + W_RESOLUTION * resolution + W_TITLE * titleScore;
  if (typeof c.distanceM === "number") {
    let distance = 1;
    if (c.distanceM <= DIST_FULL_M) {
      reasons.push("distance-close");
    } else {
      distance = clamp01(1 - (c.distanceM - DIST_FULL_M) / (DIST_ZERO_M - DIST_FULL_M));
      reasons.push(`distance-${Math.round(c.distanceM)}m`);
    }
    sum += W_DISTANCE * distance;
    weightSum += W_DISTANCE;
  }

  return { value: clamp01(sum / weightSum), reasons, rejected };
}

/**
 * Der beste Kandidat — oder keiner.
 *
 * "Keiner" ist ein gueltiges, gutes Ergebnis: dann steht der Wetterverlauf, und der ist
 * gestaltet, kein Fehlerzustand (§12).
 */
export function pickBest(cands: ImageCandidate[]): { candidate: ImageCandidate; score: Score } | null {
  let best: { candidate: ImageCandidate; score: Score } | null = null;
  for (const c of cands) {
    const score = scoreCandidate(c);
    if (score.value < MIN_QUALITY) continue;
    if (!best || score.value > best.score.value) best = { candidate: c, score };
  }
  return best;
}
