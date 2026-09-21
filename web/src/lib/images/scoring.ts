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
import { SCENE_WORDS, TITLE_BONUSES, TITLE_PENALTIES, TITLE_VETO } from "./queries";
import type { ImageCandidate } from "./types";

/** Darunter wird ein Kandidat nicht ausgeliefert — dann gilt der Wetterverlauf. */
export const MIN_QUALITY = 0.55;

/**
 * DIE VERSION DIESER REGELN. Hochzaehlen, wenn sich die Bewertung so aendert, dass ein frueher
 * angenommenes Bild heute durchfallen wuerde.
 *
 * Ohne sie erreicht eine Verschaerfung nur Orte, die NOCH NICHT aufgeloest sind — und das sind
 * die uninteressanten. Der Anlass: am 21.09.2026 stand als Hero von Kairo eine Ablaufgrafik
 * zum Verfassungsreferendum. Die neue Ortssignal-Regel weist sie ab; der bereits gespeicherte
 * Eintrag waere davon aber unberuehrt geblieben und haette weiter ausgeliefert, was die Regel
 * gerade verboten hat.
 *
 * 1 — Ausgangsstand (Format, Aufloesung, Titel, Entfernung).
 * 2 — Ortssignal fuer die Geosuche + Veto statt Abwertung fuer die Bildart.
 * 3 — Die Aufloesung wird am ORIGINAL gemessen, nicht am Vorschaubild. Bis dahin sah die
 *     Bewertung bei jedem Commons-Treffer dieselben 1880 px (weil wir genau die anfordern)
 *     und vergab durchgehend 0,57 von 1,0 — ein 2560er Original und ein 1300er waren
 *     ununterscheidbar. Das verschiebt Bewertungen nach OBEN, also muessen frueher
 *     abgelehnte Orte neu geprueft werden.
 */
export const SCORING_RULES_VERSION = 8;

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
 * Traegt der Titel ein Signal, das ihn an EINEN ORT bindet?
 *
 * Der Ortsname selbst zählt immer (diakritikafrei verglichen, damit "Zürich" auch "Zurich"
 * trifft). Ein blosses SZENENWORT zaehlt nur bei einem Treffer aus der GEOSUCHE.
 *
 * Der Unterschied ist gemessen, und zwar am Produktionsbau (21.09.2026): Nürnberg bekam als
 * Hero "Silent sunset over lake Champlain.jpg" — einen Sonnenuntergang in Vermont, 6.000 km
 * entfernt. Die Volltextsuche von Commons durchsucht auch Beschreibung und Kategorien, kann
 * also alles zurückgeben; "sunset" und "lake" sind beide Szenenwörter, und damit galt das
 * Bild als ortsgebunden.
 *
 * Die Szenenwort-Regel stammt aus der Zeit, als die Geosuche der EINZIGE Commons-Weg war.
 * Dort traegt sie: die KOORDINATE bindet das Bild an den Ort, das Szenenwort sagt nur, dass es
 * eine Ansicht ist und kein Wappen. In der Textsuche bindet nichts — dort muss der Name fallen.
 *
 * Geprüft wird deshalb nicht der Suchweg, sondern die BINDUNG selbst: hat der Kandidat eine
 * gemessene Entfernung? Das trifft jeden Geosuche-Treffer und zusätzlich jeden Textsuche-Treffer,
 * dessen Datei GPS-Daten trägt — und der ist genauso zu Recht gebunden. Liegt er zu weit weg,
 * fängt ihn ohnehin die Entfernungsregel darunter.
 */
function hatOrtssignal(
  title: string,
  place: string | undefined,
  ortsgebunden: boolean,
  aliases: readonly string[] = [],
): boolean {
  const t = fold(title);
  if (!t) return false;
  for (const name of [place, ...aliases]) {
    if (!name) continue;
    // Nur Namensteile ab vier Zeichen: "Bad", "Sankt", "Le" treffen sonst beliebig.
    for (const teil of fold(name).split(/[^a-z0-9]+/)) {
      if (teil.length >= 4 && t.includes(teil)) return true;
    }
  }
  return ortsgebunden && SCENE_WORDS.some((w) => t.includes(fold(w)));
}

/**
 * Das erste Veto-Wort im Titel, an WORTGRENZEN geprueft.
 *
 * Teilzeichenketten waeren hier falsch: "text" traefe "context", und "graph" traefe
 * "photograph" — also ausgerechnet ein Wort, das fuer einen Kandidaten spricht.
 */
function vetoWort(title: string): string | null {
  const woerter = new Set(fold(title).split(/[^a-z0-9]+/).filter(Boolean));
  for (const v of TITLE_VETO) if (woerter.has(v)) return v;
  return altesJahr(woerter);
}

/**
 * Das erste ALTE JAHR im Titel — die zweite Haelfte der Reproduktions-Regel.
 *
 * Die Wortliste faengt, was sich selbst benennt ("engraving", "postcard"). Sie faengt nicht
 * "Village around Cairo 1880 II", und genau so heissen die meisten: der Titel nennt den Ort
 * und das Jahr, nicht die Technik. Ein Ortsbild, das ein Jahr vor 1970 traegt, zeigt den Ort
 * nicht so, wie ihn der Besucher heute vor dem Fenster hat — ob es nun ein Gemaelde oder eine
 * echte Aufnahme von 1955 ist, macht fuer einen Wetter-Hero keinen Unterschied.
 *
 * Die Untergrenze 1500 haelt Hausnummern, Postleitzahlen und Bildkennungen heraus: eine
 * vierstellige Zahl darunter ist fast nie eine Jahreszahl. Nach oben endet die Regel 1969,
 * damit ein modernes Foto, dessen Dateiname eine Aufnahmezeit traegt ("… 2019"), bleibt.
 */
const JAHR_VON = 1500;
const JAHR_BIS = 1969;

function altesJahr(woerter: Set<string>): string | null {
  for (const w of woerter) {
    if (w.length !== 4) continue;
    const n = Number(w);
    if (Number.isInteger(n) && n >= JAHR_VON && n <= JAHR_BIS) return w;
  }
  return null;
}

/**
 * Alles, was ueber das Motiv Auskunft gibt: Beschreibung UND Dateiname.
 *
 * Beide, nicht eines von beiden. Die Beschreibung ist der bessere Text, wenn es sie gibt — aber
 * sie steht in der Sprache dessen, der sie geschrieben hat, und eine Sperrliste kann nicht in
 * 300 Sprachen gefuehrt werden. Der Dateiname ist knapper und oft englisch, und er traegt die
 * Jahreszahl. Der Kairo-Fall vom 21.09.2026 lief genau durch diese Luecke: Beschreibung
 * niederlaendisch, Dateiname "Village around Cairo 1880 II".
 */
function signalflaeche(c: ImageCandidate): string {
  const a = c.title ?? "";
  const b = c.fileName ?? "";
  return b && b !== a ? `${a} ${b}` : a;
}

/** Kleinschreibung ohne Diakritika — "Zürich" und "Zurich" sollen sich treffen. */
function fold(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

/** Was der Bewerter ueber den gesuchten Ort weiss. */
export interface ScoreContext {
  /** Der Ortsname, lateinisch — fuer die Ortssignal-Pruefung. */
  place?: string;
  /** Weitere Schreibweisen desselben Ortes (Endonym, lokalisierte Form). */
  aliases?: string[];
}

/** Der Bewertungszusammenhang eines Ortes — damit Anbieter und Resolver denselben benutzen. */
export function contextOf(req: { name: string; nameAliases?: string[] }): ScoreContext {
  return { place: req.name, aliases: req.nameAliases };
}

/**
 * Bewertet einen Kandidaten.
 *
 * Harte Ausschluesse zuerst (Hochformat, zu klein, zu weit weg, kein Ortssignal) — die sind
 * keine Abzuege, sondern ein Nein. Danach der gewichtete Durchschnitt der anwendbaren Merkmale.
 */
export function scoreCandidate(c: ImageCandidate, ctx: ScoreContext = {}): Score {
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
  /**
   * NUR fuer die Geosuche: ohne Ortssignal im Titel raus.
   *
   * Die Geosuche liefert alles, was in der Naehe hochgeladen wurde, und Commons ist ein
   * Medienarchiv. Gemessen am 21.09.2026 stand als Hero von Kairo
   * "2011 Egyptian Constitutional Referendum process in Arabic" — eine Ablaufgrafik zum
   * Verfassungsreferendum, auf einer Wetterseite. Format (2,11 : 1) und Aufloesung waren
   * einwandfrei, und kein Wort ihres Namens stand im Sieb.
   *
   * Eine Sperrliste allein bleibt dagegen Flickwerk: man kann nicht alle Dinge aufzaehlen,
   * die ein Bild NICHT sein soll. Die positive Bedingung dreht es um — der Titel muss den
   * Ort oder eine Szene benennen, sonst kommt das Bild nicht in Frage. Wo nichts qualifiziert,
   * steht der Wetterverlauf, und §51 sagt genau das: "Wenn ein Bild qualitativ schlecht ist:
   * Fallback verwenden."
   *
   * Bei Pexels gilt sie NICHT: dort wurde bereits nach "<Ort> <Land> <Bildart>" gesucht, der
   * Ortsbezug steckt also schon in der Anfrage.
   */
  if (
    c.provider === "wikimedia" &&
    !hatOrtssignal(signalflaeche(c), ctx.place, Number.isFinite(c.distanceM), ctx.aliases ?? [])
  ) {
    rejected.push("no-place-signal");
  }
  // Der Titel sagt, was das Bild IST — und es ist kein Ortsfoto. Siehe TITLE_VETO: eine
  // Abwertung reicht hier nicht, weil Format und Aufloesung zusammen schwerer wiegen als der
  // Titel je kann.
  const veto = vetoWort(signalflaeche(c));
  if (veto) rejected.push(`kind-${veto}`);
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
export function pickBest(cands: ImageCandidate[], ctx: ScoreContext = {}): { candidate: ImageCandidate; score: Score } | null {
  let best: { candidate: ImageCandidate; score: Score } | null = null;
  for (const c of cands) {
    const score = scoreCandidate(c, ctx);
    if (score.value < MIN_QUALITY) continue;
    if (!best || score.value > best.score.value) best = { candidate: c, score };
  }
  return best;
}
