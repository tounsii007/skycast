// Die gemeinsamen SCHWELLEN der Berg-Ansichten — eine Quelle fuer /mountain-weather (Ort) und
// /mountains/<slug> (benannter Gipfel), damit dieselbe Zahl auf beiden Seiten dasselbe heisst.
//
// Vorher stand jede Schwelle in genau einer der beiden Dateien: `windAloftColor` und `snowColor`
// als lokale Funktionen am Fuss von MountainWeather.tsx, die Gipfelseite ohne jede Schwelle
// (jeder Wind grau, jede Hoehenzeile dieselbe Farbe). Dieselbe Boee bekam deshalb auf der
// Ortsseite Rot und auf der Gipfelseite nichts.
//
// Dazu die HOEHENLEITER als reine Funktion. Sie ist der Grund, dass es diese Datei gibt:
// Die Gipfelseite baute ihre Leiter aus den Druckflaechen zwischen `gridElevationM + 150` und
// `summitM - 150` — dem MODELLGITTER, nicht dem Tal. Fuer einen Gipfel liegt die Gitterzelle
// aber fast auf dem Gipfel: am Mont Blanc 4.792 m gegen 4.806 m. Das Fenster war damit leer, und
// uebrig blieben zwei Zeilen, 14 m und 0,1 °C auseinander, von denen die untere „Tal" hiess —
// waehrend die Kachel darueber das echte Tal mit 1.035 m und 17 °C nannte. Gemessen am
// 03.10.2026: 16 von 16 gepruefen Gipfeln trugen genau diese zwei Zeilen (9 bis 158 m Abstand).
// Der Fuss der Leiter ist jetzt das KURATIERTE Tal (`valleyM`, bei 1.322 von 1.427 Gipfeln
// vorhanden), und erst dessen Fenster laesst die Druckflaechen wieder herein.

import { ACCENTS } from "@/lib/colors";

/** Frostblau — die Farbe aller Werte, die am Berg unter null liegen.
 *
 *  Als THEME-MARKE, nicht als Hex: `#7fb2ff` auf hellem Glas ergab fuer 10-px-Text 2,1:1
 *  (gemessen 04.10.2026). Siehe --color-frost in globals.css. */
export const FROST = "var(--color-frost)";

/** Halbe Breite der Temperaturachse der Leiter (± °C um die Nulllinie). */
export const TEMP_SCALE_C = 25;

/**
 * Wind auf Hoehe, km/h: ab 25 spuerbar, ab 40 anstrengend, ab 60 ist ein ausgesetzter Grat
 * kein Ort mehr zum Sein. Die Schnitte stehen hier, damit Ortsseite und Gipfelseite dieselben
 * nehmen.
 */
export const WIND_CUTS = [25, 40, 60] as const;

export function windAloftColor(kmh: number | null | undefined): string {
  if (kmh == null || !Number.isFinite(kmh)) return "var(--color-ink-dim)";
  if (kmh >= WIND_CUTS[2]) return ACCENTS.bad;
  if (kmh >= WIND_CUTS[1]) return ACCENTS.warn;
  if (kmh >= WIND_CUTS[0]) return ACCENTS.mod;
  return "var(--color-ink-dim)";
}

/** Neuschnee, cm: ab 5 fuer eine Tour relevant, ab 20 aendert es die Lage (Spuren, Lawine). */
export const SNOW_CUTS = [5, 20] as const;

export function snowColor(cm: number): string {
  if (cm >= SNOW_CUTS[1]) return "var(--color-snow-heavy)";
  if (cm >= SNOW_CUTS[0]) return "var(--color-snow-mid)";
  return "var(--color-snow-light)";
}

// ── Die Hoehenleiter ────────────────────────────────────────────────────────────────────────
export type LadderKind = "valley" | "mid" | "level" | "summit";

export interface LadderRow {
  altitudeM: number;
  tempC: number | null;
  windKmh: number | null;
  windDir: number | null;
  kind: LadderKind;
}

export interface LadderLevel {
  altitudeM: number | null;
  tempC: number | null;
  windKmh: number | null;
  windDir: number | null;
}

/** Mindestabstand zweier Sprossen — darunter sind es zwei Namen fuer dieselbe Hoehe. */
const MIN_GAP_M = 250;

/**
 * Ab wie viel Relief der kuratierte Talboden eine eigene Zeile bekommt.
 *
 * Niedrig, weil der Datensatz niedrige Berge wirklich fuehrt: 54 der 1.445 Gipfel mit `valleyM`
 * haben unter 700 m Relief, 25 unter 500, und der Holterberg steigt 50 m aus seinem Tal
 * (gemessen 03.10.2026). Zwei Zeilen mit derselben Temperatur sind dort die richtige Auskunft —
 * auf 60 m Hoehenunterschied GIBT es keinen Temperaturunterschied.
 */
const FOOT_MIN_RELIEF_M = 50;

/**
 * Ab wie viel Abstand die MODELLGITTERZELLE als Fuss eintritt, wenn kein Tal kuratiert ist.
 *
 * Deutlich hoeher: eine Zelle, die 9 m unter dem Gipfel liegt (Mount Washington 1.917/1.908),
 * ist kein Tal, und genau diese Zeile hiess vorher so.
 */
const GRID_MIN_RELIEF_M = 400;

/**
 * Baut die Leiter Tal → Gipfel.
 *
 * `valleyM` ist der kuratierte Talboden des Gipfels; fehlt er, tritt die Gitterhoehe ein, und
 * fehlt auch die oder liegt sie zu dicht unter dem Gipfel, hat die Leiter keinen Fuss und
 * beginnt 3.000 m unter dem Gipfel — dann traegt sie nur Druckflaechen und den Gipfel, aber
 * nennt KEINE davon „Tal".
 *
 * Sprossen sind zuerst die echten Druckflaechen im Fenster. Bleiben davon weniger als zwei und
 * ist das Relief gross genug, treten abgeleitete Zwischenstufen ein (gleichmaessig geteilt,
 * Temperatur und Wind aus der Interpolation des Aufrufers) — besser eine gerechnete Stufe als
 * eine Leiter mit zwei Zeilen.
 */
export function altitudeLadder(input: {
  summitM: number;
  summitTempC: number | null;
  summitWindKmh: number | null;
  summitWindDir: number | null;
  /** Kuratierter Talboden (mountains-data `valleyM`). */
  valleyM?: number | null;
  /** Hoehe der Modellgitterzelle und ihre 2-m-Temperatur. */
  gridElevationM?: number | null;
  gridTempC?: number | null;
  levels: LadderLevel[];
  /** Temperatur auf beliebiger Hoehe (Aufrufer interpoliert ueber die Druckflaechen). */
  tempAt: (altM: number) => number | null;
  /** Wind auf beliebiger Hoehe; fehlt er, bleibt die abgeleitete Stufe ohne Windzahl. */
  windAt?: (altM: number) => number | null;
}): LadderRow[] {
  const { summitM, levels, tempAt } = input;
  const valley = num(input.valleyM);
  const grid = num(input.gridElevationM);

  // Der Fuss: das kuratierte Tal, sonst die Gitterzelle — aber nur, wenn sie wirklich UNTEN
  // liegt. Eine Gitterzelle 14 m unter dem Gipfel ist kein Tal.
  const footM = valley != null && summitM - valley >= FOOT_MIN_RELIEF_M
    ? valley
    : grid != null && summitM - grid >= GRID_MIN_RELIEF_M
      ? grid
      : null;
  const footTempC = footM == null ? null : footM === grid ? (num(input.gridTempC) ?? tempAt(footM)) : tempAt(footM);

  const lowBound = (footM ?? Math.max(0, summitM - 3000)) + MIN_GAP_M;
  const highBound = summitM - MIN_GAP_M;

  const rungs: LadderRow[] = levels
    .filter((L): L is LadderLevel & { altitudeM: number } => num(L.altitudeM) != null)
    .filter((L) => L.altitudeM > lowBound && L.altitudeM < highBound)
    .map((L) => ({ altitudeM: Math.round(L.altitudeM), tempC: L.tempC, windKmh: L.windKmh, windDir: L.windDir, kind: "level" as const }))
    .sort((a, b) => a.altitudeM - b.altitudeM);

  // GAR KEINE echte Sprosse, aber Relief, das eine verdient: EINE gerechnete Zwischenstufe.
  //
  // Vorher hiess die Bedingung `rungs.length < 2` und setzte bis zu ZWEI Stufen. Zwei Folgen,
  // beide am 04.10.2026 am Matterhorn gemessen: die Leiter trug zwei Zeilen mit demselben
  // Etikett ("Mittelstation" auf 3.525 m UND auf 2.573 m), und an der Zugspitze verdraengte
  // eine gerechnete Stufe auf 1.454 m die ECHTE Druckflaeche auf 1.460 m, weil der
  // Mindestabstand von 250 m die naeher stehende der beiden wegwarf. Eine gerechnete Stufe darf
  // eine gemessene nicht ersetzen — sie ist der Ersatz fuer NICHTS.
  const relief = footM == null ? 0 : summitM - footM;
  if (rungs.length === 0 && relief >= 700 && footM != null) {
    const alt = Math.round(footM + relief / 2);
    rungs.push({ altitudeM: alt, tempC: tempAt(alt), windKmh: input.windAt?.(alt) ?? null, windDir: null, kind: "mid" });
  }

  const out: LadderRow[] = [];
  if (footM != null) out.push({ altitudeM: Math.round(footM), tempC: footTempC, windKmh: null, windDir: null, kind: "valley" });
  for (const r of rungs) {
    const prev = out[out.length - 1];
    if (prev && r.altitudeM - prev.altitudeM < MIN_GAP_M) continue;
    out.push(r);
  }
  const top: LadderRow = { altitudeM: Math.round(summitM), tempC: input.summitTempC, windKmh: input.summitWindKmh, windDir: input.summitWindDir, kind: "summit" };
  // Die oberste SPROSSE weicht dem Gipfel, wenn sie ihm zu nah kommt — der Gipfel ist der Grund
  // der Seite und darf nie wegfallen. Der Talboden weicht nicht: beim Holterberg (60 m Gipfel,
  // 10 m Tal) ist er nur 50 m entfernt, und dass es auf 50 m keinen Unterschied gibt, ist genau
  // die Auskunft dieser Leiter.
  while (out.length && out[out.length - 1].kind !== "valley" && summitM - out[out.length - 1].altitudeM < MIN_GAP_M) out.pop();
  out.push(top);
  return out;
}

const num = (v: number | null | undefined): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);

// ── Temperatur auf einer Hoehe UNTER der tiefsten Stuetzstelle ──────────────────────────────
/** Standardgradient der freien Atmosphaere, Grad je 1.000 m. Dieselbe Zahl nennt der
 *  Fliesstext der Gipfelseiten (summit-context.ts) mit 6,5. */
export const LAPSE_C_PER_KM = 6.5;

/** Trockenadiabatischer Gradient — die physikalische Obergrenze fuer ein Absinken. */
export const DRY_ADIABAT_C_PER_KM = 9.8;

/**
 * Temperatur auf `targetM`, aus der Bodenmessung und den Druckflaechen.
 *
 * DER UNTERSCHIED ZU `interpToAltitude`: unter der tiefsten Stuetzstelle wird NICHT mit dem
 * Gradienten der Schicht darueber weitergerechnet. Fuer einen Gipfel ist die tiefste
 * Stuetzstelle die Modellgitterzelle, und die liegt oft fast auf dem Gipfel — liegt darueber
 * eine Inversion, verlaengert die alte Rechnung sie nach unten und macht das Tal KAELTER als
 * den Gipfel. Gemessen am 03.10.2026: 2 von 36 Querschnitten behaupteten genau das (Snowdon
 * Tal 0 Grad auf 100 m gegen Gipfel 5 Grad auf 1.085 m; Table Mountain Tal 9 gegen Gipfel 11).
 *
 * Unterhalb gilt deshalb der STANDARDGRADIENT, immer. Nicht nur bei einer Inversion: die
 * beiden tiefsten Punkte sind die 2-m-Messung am Boden und die Druckflaeche darueber, und die
 * Luft direkt ueber einer Bergkuppe ist von ihr entkoppelt — diesen Gradienten ueber mehr als
 * einen Kilometer nach unten zu verlaengern ist nicht genauer als die Lehrbuchzahl, nur
 * unruhiger. Am Ben Nevis ergab er 0,75 Grad je Kilometer und damit ein Tal auf Meereshoehe,
 * das nur ein Grad waermer war als der Gipfel 1.345 m darueber.
 *
 * Nebenwirkung, und ein Grund mehr: der Fliesstext derselben Seite rechnet den Hoehenunterschied
 * schon mit 6,5 Grad je Kilometer vor ("entspricht etwa 24,5 Grad zwischen Talboden und Gipfel").
 * Jetzt sagen Kachel und Satz dasselbe.
 *
 * Oberhalb bleibt alles, wie es war — dort stuetzt sich die Rechnung auf echte Messpunkte.
 */
export function tempAtAltitude(o: {
  /** Hoehe der Bodenmessung (Modellgitterzelle). */
  surfaceM: number | null;
  surfaceTempC: number | null;
  /** Die Druckflaechen, Hoehe und Temperatur. */
  levels: Array<{ altM: number | null; val: number | null }>;
  targetM: number;
  /** Interpolation fuer alles ab der tiefsten Stuetzstelle — in der Regel `interpToAltitude`. */
  interp: (surfaceM: number, surfaceVal: number | null, levels: Array<{ altM: number | null; val: number | null }>, targetM: number) => number | null;
}): number | null {
  const pts = [{ altM: o.surfaceM, val: o.surfaceTempC }, ...o.levels]
    .filter((p): p is { altM: number; val: number } => typeof p.altM === "number" && Number.isFinite(p.altM) && typeof p.val === "number" && Number.isFinite(p.val))
    .sort((a, b) => a.altM - b.altM);
  if (pts.length === 0) return null;
  if (o.targetM >= pts[0].altM || pts.length < 2) {
    if (pts.length < 2 && o.targetM < pts[0].altM) {
      return round1(pts[0].val + (LAPSE_C_PER_KM / 1000) * (pts[0].altM - o.targetM));
    }
    return o.interp(o.surfaceM ?? o.targetM, o.surfaceTempC, o.levels, o.targetM);
  }
  const p0 = pts[0];
  return round1(p0.val + (LAPSE_C_PER_KM / 1000) * (p0.altM - o.targetM));
}

const round1 = (v: number): number => Math.round(v * 10) / 10;

// ── Die Gipfeltemperatur als Band ───────────────────────────────────────────────────────────
/** Harter Frost — die Stufe, auf der sich am Berg die Ausruestung aendert. */
export const FROST_HARD = "var(--color-frost-hard)";

/** Schnitte der Gipfeltemperatur in Grad: unter -15 harter Frost, unter 0 Frost, darueber nichts. */
export const SUMMIT_TEMP_CUTS = [-15, 0] as const;

/**
 * Farbe einer Gipfeltemperatur, oder `null` fuer "keine Auszeichnung".
 *
 * Auf den Sammel- und Regions-Hubs stand jede Zahl in derselben Tintenfarbe: -22 Grad am
 * Gipfel und +12 Grad am naechsten sahen gleich aus, obwohl das der Unterschied zwischen
 * Steigeisen und Turnschuh ist. Dieselben Farben wie auf der Detailseite, damit die Farbe hier
 * und dort dasselbe heisst.
 *
 * `null` oberhalb von null Grad ist Absicht: eine Auszeichnung fuer "nicht kalt" waere eine
 * Aussage ohne Inhalt, und die Reihe soll nicht bunt werden, sondern die Frostgrenze zeigen.
 *
 * EINGESTUFT WIRD DIE ANGEZEIGTE ZAHL, nicht die gemessene. Die Ansichten drucken ganze Grade
 * (`fmtTemp`), und am Mont Blanc standen deshalb am 04.10.2026 zwei Nachbargipfel mit demselben
 * "0 Grad" in VERSCHIEDENEN Farben nebeneinander — der eine hatte -0,2, der andere +0,4. Wer
 * zwei gleiche Zahlen in zwei Farben sieht, haelt es fuer einen Fehler, und hat recht. Dieselbe
 * Lehre wie beim Spannensatz am Strand: die Rechnung muss der Anzeige folgen.
 */
export function summitTempColor(c: number | null | undefined): string | null {
  if (c == null || !Number.isFinite(c)) return null;
  const shown = Math.round(c);
  if (shown <= SUMMIT_TEMP_CUTS[0]) return FROST_HARD;
  if (shown <= SUMMIT_TEMP_CUTS[1]) return FROST;
  return null;
}
