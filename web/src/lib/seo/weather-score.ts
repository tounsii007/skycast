// A pure, deterministic "good outdoor weather" score (0-100) for ranking
// destinations on the /best-weather pages. Rewards warm-but-comfortable, dry,
// clear conditions. Kept here (not coupled to the copilot's outdoor score) so it
// is independently unit-tested and stable.
//
// Seit 03.10.2026 steht hier AUCH, woraus die Zahl besteht und wie sie heißt.
//
// Der Vergleich zweier Orte zeigte sie als blanke Ziffer in einem Ring — „58" neben „81" — und
// sagte mit keinem Wort, ob 58 ein brauchbarer Tag ist. Die App hat für genau diese Spanne
// längst ein Vokabular (`score.excellent … score.poor`, lib/travel.ts scoreLabel, in allen
// 34 Sprachen gepflegt); es war hier nur nie angeschlossen. Dieselbe Zahl heißt damit auf der
// Reisewetter-Seite, am Strand und im Vergleich dasselbe.
//
// Und die Seite sagte nicht, WARUM die beiden Zahlen auseinandergehen. Die Rechnung mischt
// drei Teile mit sehr verschiedenem Gewicht (Temperatur 45 %, Trockenheit 35 %, Himmel 20 %);
// `weatherScoreParts` gibt sie einzeln heraus, zusammen mit dem GEWICHTETEN Bremsklotz — nicht
// dem kleinsten rohen Teilwert. Der Unterschied ist der Punkt: ein Himmelswert von 15 kostet
// 0,20 × 85 = 17 Punkte, eine Trockenheit von 45 dagegen 0,35 × 55 = 19.

export interface ScoreInput {
  tempMax: number;
  precipProbMax: number;
  weatherCode: number;
}

/** Die drei Teile, aus denen sich der Wert zusammensetzt. */
export type ScorePartKey = "temp" | "dry" | "sky";

/** Das Gewicht jedes Teils. Summe 1 — darauf verlässt sich `weatherScoreParts`. */
export const SCORE_PART_WEIGHTS: Readonly<Record<ScorePartKey, number>> = {
  temp: 0.45,
  dry: 0.35,
  sky: 0.2,
};

/** Die Teilwerte einer Vorhersage, roh und ungewichtet (je 0–100). */
export function weatherScoreParts(b: ScoreInput): Record<ScorePartKey, number> {
  // Comfort curve peaks at 24 °C, ~3.5 pts lost per °C away, floored at 0.
  const temp = Math.max(0, 100 - Math.abs(b.tempMax - 24) * 3.5);
  // Lower chance of rain is better.
  const dry = Math.max(0, 100 - b.precipProbMax);
  // Sky clarity from the WMO weather code: 0 clear → wet codes worst.
  const c = b.weatherCode;
  const sky = c <= 1 ? 100 : c <= 3 ? 75 : c < 50 ? 55 : c < 70 ? 30 : 15;
  return { temp, dry, sky };
}

export function weatherScore(b: ScoreInput): number {
  const p = weatherScoreParts(b);
  return Math.round(Math.max(0, Math.min(100, p.temp * 0.45 + p.dry * 0.35 + p.sky * 0.2)));
}

/**
 * Welcher Teil den Wert am stärksten drückt — als GEWICHTETER Verlust.
 *
 * Der kleinste rohe Teilwert ist die falsche Auskunft: an einem trockenen, kühlen Tag ist der
 * Himmel oft der kleinste Wert und kostet trotzdem am wenigsten. `loss` ist in Punkten des
 * GESAMTWERTS gerechnet, ist also unmittelbar vergleichbar mit der Zahl im Ring.
 */
export function weatherScoreLimiting(b: ScoreInput): { key: ScorePartKey; loss: number } {
  const p = weatherScoreParts(b);
  let key: ScorePartKey = "temp";
  let loss = -1;
  // Feste Reihenfolge, damit ein Gleichstand immer dasselbe Ergebnis liefert.
  for (const k of ["temp", "dry", "sky"] as const) {
    const l = (100 - p[k]) * SCORE_PART_WEIGHTS[k];
    if (l > loss) {
      loss = l;
      key = k;
    }
  }
  return { key, loss };
}

/* ─────────────────────────── Das Urteilswort ──────────────────────────────── */

/** Fünf Bänder, identisch geschnitten wie `scoreLabel` in lib/travel.ts. */
export type ScoreVerdictKey = "excellent" | "great" | "good" | "fair" | "poor";

/** Die Schnitte, bestes Band zuerst — die Reihenfolge IST die Suchreihenfolge. */
export const SCORE_VERDICT_CUTS: ReadonlyArray<{ key: ScoreVerdictKey; at: number }> = [
  { key: "excellent", at: 80 },
  { key: "great", at: 65 },
  { key: "good", at: 50 },
  { key: "fair", at: 35 },
  { key: "poor", at: -Infinity },
];

/** Farbe je Band. Token, nie Hex — die Literale wären die Dunkelmodus-Töne und stünden im
 *  hellen Thema unverändert auf weißem Glas (siehe lib/colors.ts). */
export const SCORE_VERDICT_COLOR: Readonly<Record<ScoreVerdictKey, string>> = {
  excellent: "var(--color-good)",
  great: "color-mix(in srgb, var(--color-good) 55%, var(--color-mod))",
  good: "var(--color-mod)",
  fair: "var(--color-warn)",
  poor: "var(--color-bad)",
};

/** Band, Farbe und der i18n-Schlüssel des Urteilsworts für einen 0–100-Wert. */
export function scoreVerdict(score: number): { key: ScoreVerdictKey; color: string; labelKey: string } {
  const key = (SCORE_VERDICT_CUTS.find((b) => score >= b.at) ?? SCORE_VERDICT_CUTS[4]).key;
  return { key, color: SCORE_VERDICT_COLOR[key], labelKey: `score.${key}` };
}

/* ─────────────────────────── Der Abstand zweier Orte ──────────────────────── */

/**
 * Ab wie vielen Punkten zwei Orte überhaupt als unterschiedlich gelten.
 *
 * Die Schwelle stand an ZWEI Stellen — in CompareView und in CompareDetailView, letztere mit
 * dem Kommentar „has to stay in step with it" daneben. Ein Kommentar kann das nicht halten,
 * und die beiden entscheiden, ob die Seite einen Sieger nennt und ob ihr FAQPage-Knoten
 * denselben nennt. Jetzt eine Zahl.
 */
export const SCORE_TIE_MAX = 4;

/** Wie deutlich der Abstand ist. `tie` heißt: die Seite nennt keinen Sieger. */
export type ScoreMarginKey = "tie" | "slight" | "clear" | "decisive";

/**
 * Der Abstand zweier Werte als Stufe.
 *
 * Die Schnitte sind an der Rechnung selbst abgelesen, nicht gewählt: 4 Punkte Unterschied sind
 * eine knappe Temperaturdifferenz von gut 2,5 K (0,45 × 3,5 je Grad) — darunter beschreibt die
 * Zahl eher ihre eigene Rundung als das Wetter. Ein ganzes Band (15 Punkte) weiter ist der
 * Unterschied so groß, dass die beiden nicht mehr dasselbe Urteilswort tragen können.
 */
export function scoreMargin(a: number, b: number): { key: ScoreMarginKey; diff: number } {
  const diff = Math.abs(a - b);
  const key: ScoreMarginKey = diff < SCORE_TIE_MAX ? "tie" : diff < 15 ? "slight" : diff < 30 ? "clear" : "decisive";
  return { key, diff };
}

export function scoreLabel(s: number): string {
  return s >= 80 ? "Excellent" : s >= 65 ? "Great" : s >= 50 ? "Good" : s >= 35 ? "Fair" : "Poor";
}
