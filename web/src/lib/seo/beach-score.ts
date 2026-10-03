// Der Strand-Score — EINE Rechnung, EIN Urteilswort, EIN benannter Bremsklotz.
//
// Warum diese Datei entstanden ist: die Seite trug den Wert an DREI Stellen und rechnete ihn an
// ZWEI. Oben im Kopf stand eine 64-px-Scheibe mit der blanken Zahl (am 03.10.2026 in Tulum
// „66"), und knapp darunter begann der Fünf-Tage-Ausblick mit derselben Spalte „Sa" — also
// demselben Tag — und schrieb dort „69". Zwei Zahlen für einen Tag auf einer Seite, beide
// „Strand-Score" genannt, weil die Kopfzeile die VIER Teile mischt (Luft, Wasser, Sonne, Wellen)
// und der Ausblick nur zwei (Tageshöchstwert und Regenwahrscheinlichkeit). Keine der beiden war
// falsch; nebeneinander waren sie es.
//
// Und die Zahl stand ohne Wort da. „66" ist keine Aussage — ein Leser, der nicht weiß, dass 80
// die Schwelle für „ausgezeichnet" ist, liest aus 66 nichts heraus. Die Bänder hier geben ihr
// eines, und zwar GENAU das Vokabular, das die App für 0–100-Werte seit jeher ausliefert
// (lib/travel.ts scoreLabel → score.excellent … score.poor, in allen 34 Sprachen gepflegt).
// Dieselbe Zahl heißt damit auf der Reisewetter-Seite und am Strand dasselbe.

/* Die Token-Namen einmal, damit die Leitern unten lesbar bleiben. Token und nicht Hex: im
 * hellen Thema sind diese Farben abgedunkelt, damit sie auf weißem Glas AA halten. */
const ACCENT_GOOD = "var(--color-good)";
const ACCENT_MOD = "var(--color-mod)";
const ACCENT_WARN = "var(--color-warn)";
const ACCENT_BAD = "var(--color-bad)";

/** Die vier Teile, aus denen sich ein Strandtag zusammensetzt. */
export type BeachPartKey = "air" | "water" | "sun" | "waves";

/** Das Gewicht jedes Teils. Summe 1 — darauf verlässt sich `beachScoreParts`. */
export const BEACH_PART_WEIGHTS: Readonly<Record<BeachPartKey, number>> = {
  air: 0.3,
  water: 0.3,
  sun: 0.25,
  waves: 0.15,
};

/** Fünf Bänder, identisch geschnitten wie `scoreLabel` in lib/travel.ts. */
export type BeachVerdictKey = "excellent" | "great" | "good" | "fair" | "poor";

/** Die Schnitte, bestes Band zuerst — die Reihenfolge IST die Suchreihenfolge. */
export const BEACH_VERDICT_CUTS: ReadonlyArray<{ key: BeachVerdictKey; at: number }> = [
  { key: "excellent", at: 80 },
  { key: "great", at: 65 },
  { key: "good", at: 50 },
  { key: "fair", at: 35 },
  { key: "poor", at: -Infinity },
];

/** Farbe je Band. Token, nie Hex: die Literale wären die Dunkelmodus-Töne und stünden im
 *  hellen Thema unverändert auf weißem Glas (siehe lib/colors.ts). */
export const BEACH_VERDICT_COLOR: Readonly<Record<BeachVerdictKey, string>> = {
  excellent: "var(--color-good)",
  great: "color-mix(in srgb, var(--color-good) 55%, var(--color-mod))",
  good: "var(--color-mod)",
  fair: "var(--color-warn)",
  poor: "var(--color-bad)",
};

/**
 * Dieselben fünf Bänder, aber als FESTE Farben für den Kopfbereich.
 *
 * Der Kopf ist die eine Stelle der App, an der Design-Token das falsche Werkzeug sind: die
 * Strandszene darunter ist eine Illustration mit festen Hexwerten (Himmel #4db6e6, Sand
 * #f4e0a8) und wechselt NICHT mit hell/dunkel — nur mit Tag/Nacht. `var(--color-good)` ist im
 * hellen Thema ein abgedunkeltes Grün, damit es auf weißem Glas lesbar bleibt; genau dieses
 * Grün steht hier dann auf einem dunklen Schleier über einem hellen Himmel und verschwindet.
 *
 * Diese fünf sind deshalb für den dunklen Schleier (`bg-black/45`) gewählt und halten dort
 * durchgängig über 7:1 — in beiden Themen gleich, weil der Untergrund in beiden gleich ist.
 */
export const BEACH_VERDICT_HERO_COLOR: Readonly<Record<BeachVerdictKey, string>> = {
  excellent: "#4ade80",
  great: "#bef264",
  good: "#fcd34d",
  fair: "#fdba74",
  poor: "#fca5a5",
};

/** Band + Farbe für einen 0–100-Wert. */
export function beachVerdict(score: number): { key: BeachVerdictKey; color: string } {
  const key = (BEACH_VERDICT_CUTS.find((b) => score >= b.at) ?? BEACH_VERDICT_CUTS[4]).key;
  return { key, color: BEACH_VERDICT_COLOR[key] };
}

/** 100 innerhalb des Wohlfühlfensters, darunter/darüber linear abfallend mit `fallPerDeg`. */
export function comfortBand(v: number, lo: number, hi: number, fallPerDeg: number): number {
  if (v >= lo && v <= hi) return 100;
  return Math.max(0, 100 - (v < lo ? lo - v : v - hi) * fallPerDeg);
}

export interface BeachScoreInput {
  /** Lufttemperatur in °C. */
  airC: number;
  /** Wassertemperatur in °C, oder null, wo das Meeresgitter den Punkt nicht abdeckt. */
  waterC: number | null;
  /** Bewölkung in Prozent. */
  cloudPct: number;
  /** Signifikante Wellenhöhe in Metern, oder null ohne Meeresmodell. */
  waveM: number | null;
}

export interface BeachScoreParts {
  air: number;
  water: number;
  sun: number;
  waves: number;
  /** Der gewichtete Gesamtwert, gerundet auf 0–100. */
  score: number;
  /** Wahr, wenn das Wasser aus der Luft geschätzt wurde (kein Meeresgitter an diesem Punkt). */
  waterEstimated: boolean;
  /** Der Teil, der den Wert am stärksten drückt — gewichteter Verlust, nicht roher Wert. */
  limiting: BeachPartKey;
  /** Wie viele Punkte dieser Teil dem Gesamtwert kostet (0–100 × Gewicht). */
  limitingLoss: number;
}

/**
 * Die Teilwerte und der Gesamtwert eines Strandtags.
 *
 * Die Fenster sind die, die vorher inline in BeachView standen, unverändert: Luft 24–32 °C,
 * Wasser 22–28 °C, je 6 Punkte Abzug pro Grad daneben. Sonne ist die Gegenzahl der Bewölkung,
 * Wellen fallen mit 40 Punkten je Meter.
 *
 * `limiting` ist der GEWICHTETE Verlust, nicht der kleinste Teilwert. Das ist der Unterschied
 * zwischen einer nützlichen und einer irreführenden Aussage: ein Sonnenwert von 7 kostet
 * 0,25 × 93 = 23 Punkte, eine Wellenruhe von 50 nur 0,15 × 50 = 7,5. Wer den kleinsten ROHEN
 * Teilwert nennt, nennt an einem windstillen, bedeckten Tag die Wellen.
 */
export function beachScoreParts(i: BeachScoreInput): BeachScoreParts {
  const air = comfortBand(i.airC, 24, 32, 6);
  // Ohne Meeresgitter tritt die Luft an die Stelle des Wassers — so stand es schon vorher in
  // der Ansicht, und die Kachelbeschriftung sagt es („Wasser (geschätzt)").
  const waterEstimated = i.waterC == null;
  const water = i.waterC != null ? comfortBand(i.waterC, 22, 28, 6) : air;
  const sun = Math.max(0, 100 - i.cloudPct);
  // 80 statt 100 ohne Wellenmodell: eine fehlende Messung ist kein spiegelglattes Meer.
  const waves = i.waveM != null ? Math.max(0, 100 - i.waveM * 40) : 80;

  const parts: Record<BeachPartKey, number> = { air, water, sun, waves };
  const score = Math.round(
    Math.max(0, Math.min(100, (Object.keys(parts) as BeachPartKey[]).reduce((s, k) => s + parts[k] * BEACH_PART_WEIGHTS[k], 0))),
  );

  let limiting: BeachPartKey = "air";
  let limitingLoss = -1;
  // Feste Reihenfolge, damit ein Gleichstand immer dasselbe Ergebnis liefert.
  for (const k of ["air", "water", "sun", "waves"] as const) {
    const loss = (100 - parts[k]) * BEACH_PART_WEIGHTS[k];
    if (loss > limitingLoss) {
      limitingLoss = loss;
      limiting = k;
    }
  }

  return { air, water, sun, waves, score, waterEstimated, limiting, limitingLoss };
}

/* ───────────────────────── Bänder der einzelnen Messwerte ─────────────────────────────────
 *
 * Wassertemperatur und UV tragen ihre Einstufung längst als WORT (lib/seo/sea-comfort,
 * lib/units uvBand) — Wellenhöhe und Wind nicht. Für die beiden gibt es hier bewusst nur
 * Schnitte und Farben, kein Vokabular: acht kurze Etiketten in 34 Sprachen wären 272 neue
 * Zeichenketten, und die Zahl daneben sagt die Tatsache ohnehin. Was fehlte, war WO die Zahl
 * in ihrem Bereich steht, und das zeigt eine Skala besser als ein Wort.
 *
 * Die Schnitte sind die, die auch in den Erklärtexten der Seite stehen (tipWaves, tipWind) —
 * sie sind also schon in allen 34 Sprachen begründet, nur nicht als Etikett.
 */

/** Wellenhöhe in Metern → Index 0–3 (ruhig, leicht, kabbelig, grob). */
export const WAVE_CUTS = [0.5, 1, 2] as const;
/** Windgeschwindigkeit in km/h → Index 0–3 (still, Brise, frisch, stark). */
export const WIND_CUTS = [12, 25, 40] as const;

/** Farbleiter der Wellen- und Windskala — von „gut zum Schwimmen" nach „lieber zusehen". */
export const SEA_STATE_RAMP = [ACCENT_GOOD, ACCENT_MOD, ACCENT_WARN, ACCENT_BAD] as const;

/** Index in einer aufsteigenden Schnittliste; `null` ohne Messung. */
export function bandIndexOf(v: number | null | undefined, cuts: readonly number[]): number | null {
  if (v == null || !Number.isFinite(v)) return null;
  let i = 0;
  while (i < cuts.length && v >= cuts[i]) i++;
  return i;
}

/**
 * Ab wann es sich lohnt, den Bremsklotz zu NENNEN.
 *
 * An einem Tag mit 94 Punkten ist der schwächste Teil immer noch gut, und ein Satz „was heute
 * bremst: die Wellen" wäre ein erfundenes Problem. Die Schwelle ist in Punkten des
 * GESAMTWERTS gedacht: unter 6 verlorenen Punkten sagt der Satz nichts, was die Zahl nicht
 * schon sagt.
 */
export const LIMITING_MIN_LOSS = 6;

/** Ob der Bremsklotz-Satz auf der Seite stehen soll. */
export function showsLimiting(p: BeachScoreParts): boolean {
  return p.limitingLoss >= LIMITING_MIN_LOSS;
}
