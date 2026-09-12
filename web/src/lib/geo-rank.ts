/**
 * Reihenfolge der Treffer in der Ortssuche.
 *
 * ── Der Befund vom 31.08.2026 ─────────────────────────────────────────────────────────────
 * Standort Marburg, Eingabe „Marb“. Die zehn Treffer: Koronadal City (Philippinen), Marbella,
 * Marby (Frankreich), Marbū (Iran), Marby (Finnland), Embarembar (Indonesien), Marba
 * (Russland), Marba (Zentralafrika), Marbo (Tschad), Marba (Tschad). Marburg — der Ort, in
 * dem der Nutzer STEHT — war nicht dabei. Erst die vollständige Eingabe „Marburg“ setzte es
 * auf Platz 1.
 *
 * Zwei Ursachen, beide hier behoben:
 *
 * 1. TREFFERGÜTE fehlte. Der Geokodierer sucht auch über Zweitnamen: Koronadal City heißt
 *    auch „Marbel“, Embarembar enthält „marb“ in der Mitte. Solche Treffer standen
 *    gleichberechtigt neben denen, deren NAME mit der Eingabe beginnt. Ein Mensch, der vier
 *    Buchstaben tippt, meint fast immer einen Namensanfang.
 *
 * 2. NÄHE zählte nicht. Sortiert wurde allein nach Einwohnerzahl — Marbella (156.295) stand
 *    damit zwangsläufig über Marburg (78.895), egal wo der Nutzer ist. Für eine Wetter-App
 *    ist das die falsche Frage: nicht „welcher Ort ist größer“, sondern „welchen Ort meint
 *    dieser Mensch hier gerade".
 *
 * ── Wie sortiert wird ─────────────────────────────────────────────────────────────────────
 * Zuerst nach TREFFERGÜTE-STUFE, dann innerhalb der Stufe nach einer Punktzahl aus
 * Einwohnerzahl, Entfernung und Landeszugehörigkeit. Die Stufe ist eine harte Rangfolge und
 * keine Gewichtung: kein Zweitnamen-Treffer soll je einen Namensanfangs-Treffer verdrängen,
 * egal wie groß der Ort ist.
 *
 * Ohne bekannten Standort fällt alles auf „Einwohnerzahl innerhalb der Stufe“ zurück — also
 * genau auf das bisherige Verhalten, nur mit der Güte-Stufe davor.
 *
 * ── Warum das die Namensvarianten-Suche NICHT bricht ──────────────────────────────────────
 * Die Route fragt für „Roma“ zusätzlich unter „Rome“ nach und mischt die Ergebnisse. Würde
 * die Stufe nur gegen die getippten Zeichen gemessen, wäre „Rome“ nur ein Teiltreffer und
 * das 14.000-Seelen-Roma in Lesotho stünde über Rom. Deshalb nimmt {@link matchTier} eine
 * LISTE von Suchbegriffen (Eingabe + Namensvarianten) und wertet die BESTE Stufe.
 */

/** Ein Treffer, so weit die Reihenfolge ihn kennen muss. */
export interface RankableGeo {
  name: string;
  latitude?: number;
  longitude?: number;
  countryCode?: string;
  /** Einwohnerzahl NACH der Verwaltungssitz-Untergrenze (siehe ADMIN_POP_FLOOR in der Route). */
  effectivePopulation: number;
}

/** Der Standort, an dem der Suchende steht. */
export interface NearPoint {
  latitude: number;
  longitude: number;
  countryCode?: string;
}

/** Kleinbuchstaben, Akzente weg, Bindestriche und Apostrophe zu Leerzeichen.
 *  „Ma­rbū“ und „marbu“, „Saint-Étienne“ und „saint etienne“ sollen sich treffen. */
export function normalizeName(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[’'`´\-–—_.]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Treffergüte für EINEN Namen gegen EINEN Suchbegriff. Kleiner ist besser:
 *
 *   0  Der Name IST der Suchbegriff.                       „Rome“ ← „Rome“
 *   1  Der Name BEGINNT mit dem Suchbegriff.               „Marburg“ ← „Marb“
 *   2  Ein WORT im Namen beginnt mit dem Suchbegriff.      „Bad Marburg“ ← „Marb“
 *   3  Alles andere — Treffer über einen Zweitnamen oder
 *      mitten im Wort, den wir hier nicht sehen können.    „Koronadal City“ ← „Marb“
 */
export function matchTierFor(name: string, term: string): number {
  const n = normalizeName(name);
  const q = normalizeName(term);
  if (!q) return 3;
  if (n === q) return 0;
  if (n.startsWith(q)) return 1;
  if (n.split(" ").some((w) => w.startsWith(q))) return 2;
  return 3;
}

/** Beste (kleinste) Stufe über alle Suchbegriffe — Eingabe UND Namensvarianten. */
export function matchTier(name: string, terms: readonly string[]): number {
  let best = 3;
  for (const t of terms) {
    const tier = matchTierFor(name, t);
    if (tier < best) best = tier;
    if (best === 0) break;
  }
  return best;
}

/** Großkreis-Entfernung in Kilometern (Haversine). */
export function distanceKm(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const R = 6371;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(bLat - aLat);
  const dLon = rad(bLon - aLon);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(aLat)) * Math.cos(rad(bLat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Wie stark die Nähe höchstens zählt. 3,0 entspricht dem Abstand von 1.000 zu 1.000.000
 *  Einwohnern (drei Zehnerpotenzen) — ein Ort direkt vor der Tür darf also eine Stadt
 *  überholen, die tausendmal größer ist, aber keine, die millionenfach größer ist. */
const NEAR_WEIGHT = 3;
/** Halbwertsbreite der Nähe in km. Bei 250 km ist der Bonus auf 1/e gefallen: die eigene
 *  Region trägt voll, das Nachbarland kaum noch, ein anderer Kontinent gar nicht. */
const NEAR_SCALE_KM = 250;
/** Zuschlag für „steht im selben Land“. Trägt auch dann, wenn der Ort weit weg ist —
 *  jemand in Deutschland sucht viel eher ein deutsches Dorf als ein gleichnamiges in Chile. */
const SAME_COUNTRY_BONUS = 0.6;

/**
 * Punktzahl INNERHALB einer Treffergüte-Stufe. Größer ist besser.
 *
 * Grundlage ist der Zehnerlogarithmus der Einwohnerzahl — dieselbe Größe, nach der bisher
 * allein sortiert wurde, nur auf eine Skala gebracht, auf der sich ein Nähe-Zuschlag
 * sinnvoll addieren lässt (zwischen einem Dorf und einer Millionenstadt liegen so etwa
 * drei Punkte, nicht eine Million).
 */
export function proximityScore(row: RankableGeo, near?: NearPoint | null): number {
  let score = Math.log10(Math.max(1, row.effectivePopulation) + 10);
  if (!near) return score;
  if (row.latitude != null && row.longitude != null) {
    const d = distanceKm(near.latitude, near.longitude, row.latitude, row.longitude);
    score += NEAR_WEIGHT * Math.exp(-d / NEAR_SCALE_KM);
  }
  if (near.countryCode && row.countryCode && near.countryCode.toUpperCase() === row.countryCode.toUpperCase()) {
    score += SAME_COUNTRY_BONUS;
  }
  return score;
}

/** Zuschlag für einen EXAKTEN Namenstreffer innerhalb der Namensanfangs-Stufe. Eine
 *  Zehnerpotenz Einwohner: das exakte „Roma“ in Lesotho (14.000) schlägt damit einen
 *  gleich großen Präfixtreffer, aber nicht Berlin (3,4 Mio.) auf die Eingabe „Berl“. */
const EXACT_BONUS = 1;

/**
 * Die Treffer in die Reihenfolge bringen, die ein Mensch erwartet.
 *
 * Exakter Treffer (Stufe 0) und Namensanfang (Stufe 1) bilden EINE Stufe; der exakte Treffer
 * bekommt nur {@link EXACT_BONUS}. Als harte Stufen standen „Berl“ (ein Dorf in NRW) und zwei
 * gleichnamige indische Weiler auf die Eingabe „Berl“ VOR Berlin — gemessen live am 12.09.2026.
 * Wer vier Buchstaben tippt, hat das Wort noch nicht zu Ende geschrieben; ein zufällig gleich
 * kurzer Ortsname ist kein Beleg dafür, dass er gemeint ist.
 *
 * Stabil: bei gleicher Stufe UND gleicher Punktzahl bleibt die Reihenfolge des Geokodierers
 * erhalten (der ursprüngliche Index ist der letzte Vergleich). Ohne diesen Anker wechselte
 * die Trefferliste bei jedem Tastendruck ihre Reihenfolge, sobald zwei Orte gleich bewertet
 * sind — für eine Vorschlagsliste unter dem Cursor unbrauchbar.
 */
export function rankGeoResults<T extends RankableGeo>(
  rows: readonly T[],
  terms: readonly string[],
  near?: NearPoint | null,
): T[] {
  return rows
    .map((row, i) => {
      const tier = matchTier(row.name, terms);
      return {
        row,
        i,
        tier: tier <= 1 ? 1 : tier,
        score: proximityScore(row, near) + (tier === 0 ? EXACT_BONUS : 0),
      };
    })
    .sort((a, b) => a.tier - b.tier || b.score - a.score || a.i - b.i)
    .map((x) => x.row);
}

/** Ein Treffer, so weit das Zusammenlegen von Dubletten ihn kennen muss. */
export interface DedupableGeo {
  name: string;
  latitude?: number;
  longitude?: number;
  countryCode?: string;
  admin1?: string;
}

/** Wie nah zwei gleichnamige Treffer derselben Region liegen dürfen, um als DERSELBE Ort zu
 *  gelten. 50 km: die beiden „Berl“ in Himachal Pradesh, die live untereinander standen, liegen
 *  38 km auseinander; Frankfurt am Main und Frankfurt (Oder) 440 km. */
const SAME_PLACE_KM = 50;

/**
 * Gleichnamige Treffer im selben Land und derselben Region, die weniger als
 * {@link SAME_PLACE_KM} auseinander liegen, auf den ersten (= besser gerankten) zusammenlegen.
 *
 * Der Geokodierer führt Ortsteile und Nachbarweiler oft als eigene Zeilen mit identischem Namen:
 * „Berl, Himachal Pradesh, Indien“ stand live zweimal untereinander, ebenso „St. Moritz-Bad“.
 * Für den Suchenden sind das zwei gleich aussehende Zeilen, von denen er keine unterscheiden kann.
 */
export function dedupeNearby<T extends DedupableGeo>(rows: readonly T[]): T[] {
  const kept: T[] = [];
  for (const row of rows) {
    const n = normalizeName(row.name);
    const dup = kept.some((k) => {
      if (normalizeName(k.name) !== n) return false;
      if ((k.countryCode || "").toUpperCase() !== (row.countryCode || "").toUpperCase()) return false;
      if ((k.admin1 || "") !== (row.admin1 || "") && k.admin1 && row.admin1) return false;
      if (k.latitude == null || k.longitude == null || row.latitude == null || row.longitude == null) return false;
      return distanceKm(k.latitude, k.longitude, row.latitude, row.longitude) < SAME_PLACE_KM;
    });
    if (!dup) kept.push(row);
  }
  return kept;
}

/** `near=52.1,8.7` → Punkt, oder null bei fehlendem/unsinnigem Wert. Der Ländercode kommt
 *  getrennt, weil er aus einer anderen Quelle stammt (dem gespeicherten Ort des Nutzers). */
export function parseNear(value: string | null, countryCode?: string | null): NearPoint | null {
  if (!value) return null;
  const m = /^(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)$/.exec(value.trim());
  if (!m) return null;
  const latitude = Number(m[1]);
  const longitude = Number(m[2]);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) return null;
  return { latitude, longitude, countryCode: countryCode?.trim().slice(0, 2).toUpperCase() || undefined };
}
