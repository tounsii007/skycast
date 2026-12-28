// Wo ein Messwert des Vergleichs in seinem eigenen Bereich steht — und welche der beiden Seiten
// die günstigere ist.
//
// Zwei Befunde aus dem Vergleich London/Paris vom 03.10.2026 haben diese Datei nötig gemacht.
//
// ERSTENS sagte der Balken das Gegenteil der Zeile daneben. Die Zeile „Regenrisiko 55 % … 10 %"
// färbte die 10 % grün (der günstigere Wert) und gab gleichzeitig dem 55-%-Balken die volle
// Farbe plus Schein, dem 10-%-Balken dreißig Prozent Deckkraft — weil die Betonung am GRÖSSEREN
// Wert hing, nicht am besseren. Zwei Signale in einer Zeile, die auf verschiedene Seiten zeigen.
//
// ZWEITENS trug kein Messwert eine Einstufung. „18 km/h" ist eine Tatsache; ob das viel ist,
// stand nirgends — obwohl die Strandseite dieselbe Größe seit v1.36.25 in vier Stufen zeigt.
//
// Beides hat dieselbe Wurzel: die Zeile kannte nur die beiden Zahlen, nicht ihre Bedeutung. Hier
// steht sie. Jede Größe bringt ihre Schnitte, ihre Farbleiter und — getrennt davon — ihre
// RANGFOLGE mit: welcher der beiden Werte günstiger ist. Die beiden sind absichtlich nicht
// dasselbe: 14 °C und 20 °C liegen in verschiedenen Bändern, und welches das bessere ist, sagt
// nicht das Band, sondern die Komfortkurve, die auch den Gesamtwert der Seite rechnet.
//
// KEIN neues Vokabular. Die Leitern sind Grafik (BandScale, aria-hidden); acht bis zwanzig kurze
// Etiketten in 34 Sprachen wären mehrere hundert neue Zeichenketten für eine Auskunft, die die
// Farbe und die Zahl daneben schon geben. Dieselbe Entscheidung wie bei Wellen und Wind am
// Strand (lib/seo/beach-score.ts, Abschnitt „Bänder der einzelnen Messwerte").
import { ACCENTS } from "@/lib/colors";
import { UV_COLORS } from "@/lib/units";
import { uvBandIndexOf } from "@/lib/weather/uv-scale";
import { bandIndexOf, WIND_CUTS } from "./beach-score";

/** Die Größen, für die die Vergleichstabelle eine Einstufung kennt. */
export type CompareMetricKey = "temp" | "rain" | "wind" | "humidity" | "uv" | "cloud";

/** Eine Leiter: die Schnitte (aufsteigend) und eine Farbe je Stufe. */
export interface MetricBand {
  /** Die Farbleiter, eine Farbe je Stufe — `cuts.length + 1` Einträge. */
  ramp: readonly string[];
  /** Index der Stufe für einen Wert, oder null ohne Messung. */
  indexOf: (v: number | null | undefined) => number | null;
}

/* ── Temperatur ───────────────────────────────────────────────────────────────
 * Fünf physische Stufen: kalt, kühl, mild, warm, heiß. Die Schnitte sind die der App —
 * 33 °C ist dieselbe Schwelle, ab der die Tabelle einen Wert schon immer als Hitze markiert
 * (`aHot`/`bHot` in CompareView), und die Komfortkurve des Gesamtwerts hat ihren Scheitel bei
 * 24 °C, also mitten im Band „warm". */
const TEMP_CUTS = [5, 15, 22, 33] as const;
const TEMP_RAMP = [ACCENTS.cold, ACCENTS.info, ACCENTS.good, ACCENTS.mod, ACCENTS.bad] as const;

/* ── Regenwahrscheinlichkeit ──────────────────────────────────────────────────
 * Vier Stufen. Die Schnitte folgen dem, was die App anderswo als Regenrisiko ausweist:
 * unter 20 % plant niemand um, ab 70 % ist der Schirm die Standardantwort. */
const RAIN_CUTS = [20, 40, 70] as const;
const RAIN_RAMP = [ACCENTS.good, ACCENTS.mod, ACCENTS.warn, ACCENTS.bad] as const;

/* ── Wind ─────────────────────────────────────────────────────────────────────
 * Dieselben vier Stufen wie am Strand (still / Brise / frisch / stark), aus beach-score
 * importiert statt neu geschnitten: zwei Leitern für dieselbe Größe wären zwei Aussagen. */
const WIND_RAMP = [ACCENTS.good, ACCENTS.mod, ACCENTS.warn, ACCENTS.bad] as const;

/* ── Luftfeuchtigkeit ─────────────────────────────────────────────────────────
 * Hier ist die Leiter NICHT monoton: zu trocken ist so unangenehm wie zu feucht. Vier Stufen
 * mit dem Wohlfühlfenster in der Mitte — trocken (<30), angenehm (30–60), feucht (60–80),
 * schwül (>80). Die Farben spiegeln das: die mittlere Stufe ist die gute. */
const HUM_CUTS = [30, 60, 80] as const;
const HUM_RAMP = [ACCENTS.mod, ACCENTS.good, ACCENTS.mod, ACCENTS.warn] as const;

/* ── Bewoelkung ───────────────────────────────────────────────────────────────
 * Vier Stufen nach der Oktas-Einteilung, die jeder Wetterdienst benutzt: heiter bis 25 %,
 * leicht bewoelkt bis 50, stark bewoelkt bis 85, bedeckt darueber. Weniger ist sonniger —
 * dieselbe Richtung, die auch der Himmelsteil des Gesamtwerts annimmt. */
const CLOUD_CUTS = [25, 50, 85] as const;
const CLOUD_RAMP = [ACCENTS.good, ACCENTS.mod, ACCENTS.warn, ACCENTS.bad] as const;

export const COMPARE_METRIC_BANDS: Readonly<Record<CompareMetricKey, MetricBand>> = {
  cloud: { ramp: CLOUD_RAMP, indexOf: (v) => bandIndexOf(v, CLOUD_CUTS) },
  temp: { ramp: TEMP_RAMP, indexOf: (v) => bandIndexOf(v, TEMP_CUTS) },
  rain: { ramp: RAIN_RAMP, indexOf: (v) => bandIndexOf(v, RAIN_CUTS) },
  wind: { ramp: WIND_RAMP, indexOf: (v) => bandIndexOf(v, WIND_CUTS) },
  humidity: { ramp: HUM_RAMP, indexOf: (v) => bandIndexOf(v, HUM_CUTS) },
  // Der UV-Index trägt seine Leiter längst (lib/weather/uv-scale + UV_COLORS); sie hier noch
  // einmal zu schneiden hiesse, dieselbe Größe auf zwei Seiten der App verschieden einzustufen.
  uv: { ramp: UV_COLORS, indexOf: (v) => (v == null || !Number.isFinite(v) ? null : uvBandIndexOf(v, 0)) },
};

/** Farbe eines Werts in seiner Leiter; `null`, wo es keine Messung gibt. */
export function metricBandColor(key: CompareMetricKey, v: number | null | undefined): string | null {
  const band = COMPARE_METRIC_BANDS[key];
  const i = band.indexOf(v);
  return i == null ? null : band.ramp[Math.min(i, band.ramp.length - 1)];
}

/**
 * Wie GÜNSTIG ein Wert ist, 0–100 — die Rangfolge, nicht die Einstufung.
 *
 * Getrennt von den Bändern oben, weil die beiden verschiedene Fragen beantworten. „20 °C" liegt
 * im Band „mild" und „31 °C" im Band „warm"; welches der beiden der angenehmere Tag ist, sagt
 * keins von beiden, sondern die Kurve. Für Temperatur ist es genau die Kurve, die auch den
 * Gesamtwert der Seite rechnet (Scheitel 24 °C) — sonst könnte die Tabelle eine Seite
 * bevorzugen, die der Ring daneben abstraft.
 */
/** 0–100, beidseitig. Nach OBEN zu kappen ist nicht Zierde: ein negativer Messwert — den keine
 *  dieser Größen kennen sollte, den eine kaputte Quelle aber liefern kann — ergäbe sonst eine
 *  Gunst über 100, und `metricBetter` vergliche zwei Zahlen außerhalb der Skala, auf der seine
 *  Gleichstandsschwelle gedacht ist. Ein Unit-Test hat genau das gefunden (Wind bei −40). */
const clamp01 = (n: number) => Math.max(0, Math.min(100, n));

export function metricFavour(key: CompareMetricKey, v: number): number {
  switch (key) {
    // Dieselbe Komfortkurve wie seo/weather-score: Scheitel 24 °C, 3,5 Punkte je Grad daneben.
    case "temp":
      return clamp01(100 - Math.abs(v - 24) * 3.5);
    // Weniger ist besser.
    case "rain":
      return 100 - clamp01(v);
    case "wind":
      return clamp01(100 - v * 2);
    // Weniger Wolken ist sonniger — dieselbe Richtung wie der Himmelsteil des Gesamtwerts.
    case "cloud":
      return 100 - clamp01(v);
    case "uv":
      return clamp01(100 - v * 9);
    // Das Wohlfühlfenster liegt in der Mitte: 45 % ist angenehmer als 20 % und als 90 %.
    case "humidity":
      return clamp01(100 - Math.abs(v - 45) * 2.2);
  }
}

/**
 * Welche der beiden Seiten günstiger ist — oder keine.
 *
 * `eps` ist in der EINHEIT der Größe gedacht, nicht in Gunstpunkten: zwei Werte, die sich um
 * weniger als die Auflösung der Vorhersage unterscheiden, sind ein Gleichstand, egal wie steil
 * die Gunstkurve an der Stelle verläuft.
 */
export function metricBetter(key: CompareMetricKey, a: number, b: number, eps: number): "a" | "b" | "none" {
  if (Math.abs(a - b) < eps) return "none";
  const fa = metricFavour(key, a);
  const fb = metricFavour(key, b);
  // Gleich günstig trotz verschiedener Werte: 18 °C und 30 °C liegen gleich weit vom Scheitel.
  if (Math.abs(fa - fb) < 0.5) return "none";
  return fa > fb ? "a" : "b";
}
