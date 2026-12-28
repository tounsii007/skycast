// Der Fliesstext der SAMMEL-Hubs — Straende, Skigebiete, Gipfel, Surfspots je Land und je
// Kontinent.
//
// Warum es das gibt (gemessen 18.09.2026, live): die Laender-Hubs trugen auf ALLEN Laendern
// byte-gleiche Prosa. /de/beach-weather/country/spain 187 Woerter Fliesstext,
// /country/greece 187, /ski-weather/country/austria 144, /country/switzerland 144,
// /surf-spots/country/portugal 118, /country/france 118 — dieselbe Zahl heisst dieselben
// Saetze mit getauschtem Ländernamen. Das ist die Bauform, die eine Anzeigen-Pruefung als
// „skalierte Inhalte" liest, und sie ist auch schlicht nutzlos: wer /country/greece oeffnet,
// erfaehrt nichts ueber Griechenland.
//
// Die Antwort ist NICHT „mehr Text", sondern Text aus den Daten DIESER Seite: wie weit die
// Liste reicht, wo es heute am waermsten ist, wie gross der Unterschied innerhalb des Landes
// ist, wie viele Orte trocken bleiben. Das variiert je Land (andere Orte), je Werte (andere
// Zahlen, andere Fakten schlagen an) und stuendlich — und es beschreibt DIESE Seite, nicht
// die Detailseite dahinter.
//
// ── Warum die Vorlagen GETEILT sind ─────────────────────────────────────────────────────
// Die wertgetriebenen Saetze nennen ORTE, nicht die Gattung: „Am waermsten ist es gerade in
// {name} mit {temp}" funktioniert fuer einen Strand wie fuer einen Gipfel. Damit teilen sich
// alle vier Vertikalen eine Tabelle, und die Falle aus der Stadtnamen-Kampagne bleibt zu:
// eine Gattung („Straende") in eine Vorlage zu SETZEN heisst, sie in 34 Sprachen ungebeugt
// zu setzen, und das geht in den slawischen und semitischen Sprachen schief. Die wenigen
// Saetze, die die Gattung WIRKLICH brauchen (die Zaehlung), stehen deshalb je Vertikale in
// ihrer eigenen Tabelle, wo sie fertig gebeugt geschrieben werden koennen.
import { stableHash } from "./stable-hash";
import type { CurrentBrief } from "@/lib/open-meteo";
import { frInterpolate } from "./fr-liaison";

/** Ein Eintrag der Sammlung — so viel, wie alle vier Vertikalen gemeinsam haben. */
export interface CollectionEntry {
  /** Bereits in der Seitensprache. */
  name: string;
  lat: number;
  lon: number;
  /** Live-Werte, index-gleich geholt (getBriefsSparse); `null`, wo die Quelle nichts lieferte. */
  brief?: CurrentBrief | null;
  /** Nur Gipfel und Skigebiete: Hoehe in Metern. */
  elevationM?: number;
  /** Nur Straende und Surfspots: Wassertemperatur in °C, wo gemessen. */
  seaTempC?: number | null;
}

export interface CollFact {
  /** Schluessel in die Vorlagentabelle. */
  kind: string;
  /** Wie viel dieser Satz ueber DIESE Seite verraet — hoeher gewinnt. */
  salience: number;
  /** Nur EIN Satz je Familie: zwei Temperatur-Saetze nebeneinander sind eine Wiederholung. */
  family: string;
  vars: Record<string, string>;
}

/** Die Familien, aus denen je hoechstens ein Satz in den Absatz kommt. */
const FAMILY: Record<string, string> = {
  spanNS: "geo",
  highest: "geo",
  spread: "temp",
  warmest: "temp",
  seaSpread: "temp",
  dryCount: "rain",
  wetOne: "rain",
  uvTop: "uv",
  windTop: "wind",
  seaTop: "sea",
};

/** Die Familiennamen selbst — damit eine Seite, die ihr Thema benennt (`prefer` in
 *  `composeCollectionProse`), sich nicht vertippen kann und ein Waechter es merkt. */
export const FACT_FAMILIES: readonly string[] = Object.freeze([...new Set(Object.values(FAMILY))].sort());

/** Ab hier lohnt der Satz. Unter diesen Schwellen sagt die Zahl nichts, was der Leser nicht
 *  ohnehin annimmt — „1 K Unterschied zwischen zwei Straenden" ist kein Fakt, sondern Rauschen. */
const MIN_SPREAD_K = 4;
const HIGH_UV = 6;
const STRONG_WIND_KMH = 25;
const WET_PROB = 60;
const DRY_PROB = 20;

export interface FactOptions {
  /**
   * Welche Temperatur DIESE Seite fuehrt. Eine Seite fuehrt genau EINE: am Strand das Wasser,
   * am Berg die Luft.
   *
   * Der Grund ist ein Lesefehler, der beim Nachlesen der ersten Fassung auffiel — „Das
   * waermste Wasser meldet Palma mit 27°. Wer heute die Waerme sucht, ist in Almería mit 25°
   * richtig" mischte in zwei aufeinanderfolgenden Saetzen Wasser und Luft, ohne die zweite
   * Zahl zu benennen. Zwei Temperaturen ohne Etikett nebeneinander sind schlechter als eine.
   */
  sea: boolean;
  /**
   * Die VOLLE Liste der Seite, falls `entries` nur die gemessene Stichprobe ist.
   *
   * Nur die Geometrie nutzt sie (Nord-Sued-Spanne, hoechster Punkt) — die kostet keinen Abruf
   * und darf deshalb nicht von zwoelf Stichproben abhaengen. Alles Uebrige bleibt auf den
   * gemessenen Eintraegen.
   */
  geoAll?: CollectionEntry[];
  /** Formatierer der aufrufenden Seite — Zahlen kommen fertig mit Einheit herein. */
  temp: (c: number) => string;
  len: (m: number) => string;
  wind: (kmh: number) => string;
  num: (n: number) => string;
  pct: (n: number) => string;
}

/**
 * Die Fakten dieser Sammlung, ungeordnet und ungefiltert. Was die Daten nicht hergeben,
 * entsteht hier auch nicht: jeder Fakt haengt an einem Wert, den die Seite wirklich hat.
 */
export function collectionFacts(entries: CollectionEntry[], o: FactOptions): CollFact[] {
  const out: CollFact[] = [];
  if (entries.length < 2) return out;

  // ── Geografie (immer da, auch ohne Live-Werte) ─────────────────────────────────────────
  //
  // Bewusst ueber `o.geoAll`, wo vorhanden: die Einstiegsseiten MESSEN nur eine Stichprobe von
  // zwoelf Eintraegen, LISTEN aber alle. Aus der Stichprobe gerechnet behauptete der Satz
  // „María la Gorda und Castara Bay markieren die beiden Enden dieser Seite – rund 1.170 km",
  // waehrend die Seite 2.405 Straende ueber die ganze Welt fuehrt. Nord-Sued-Spanne und
  // groesste Hoehe sind reine Geometrie und kosten keinen Abruf — sie gehoeren ueber die
  // VOLLE Liste gerechnet, auch wenn die Messwerte aus der Stichprobe kommen.
  const geo = o.geoAll ?? entries;
  const byLat = [...geo].sort((a, b) => b.lat - a.lat);
  const north = byLat[0];
  const south = byLat[byLat.length - 1];
  // Erst ab einem echten Abstand: bei zwei Straenden derselben Bucht ist „von … bis" albern.
  const latKm = Math.round((north.lat - south.lat) * 111);
  if (latKm >= 120 && north.name !== south.name) {
    out.push({
      kind: "spanNS",
      salience: Math.min(1, 0.45 + latKm / 4000),
      family: FAMILY.spanNS,
      vars: { north: north.name, south: south.name, km: o.num(latKm) },
    });
  }

  const withEl = geo.filter((e) => typeof e.elevationM === "number") as Array<CollectionEntry & { elevationM: number }>;
  if (withEl.length >= 2) {
    const top = withEl.reduce((a, b) => (b.elevationM > a.elevationM ? b : a));
    out.push({
      kind: "highest",
      salience: 0.62,
      family: FAMILY.highest,
      vars: { name: top.name, m: o.len(top.elevationM) },
    });
  }

  // ── Live ──────────────────────────────────────────────────────────────────────────────
  const live = entries.filter((e) => e.brief) as Array<CollectionEntry & { brief: CurrentBrief }>;

  // Die gefuehrte Temperatur: Wasser, wo die Seite vom Wasser handelt, sonst Luft.
  const tempPool = o.sea
    ? (entries.filter((e) => typeof e.seaTempC === "number") as Array<CollectionEntry & { seaTempC: number }>)
        .map((e) => ({ name: e.name, t: e.seaTempC }))
    : live.map((e) => ({ name: e.name, t: e.brief.temperature }));

  if (tempPool.length >= 2) {
    const warm = tempPool.reduce((a, b) => (b.t > a.t ? b : a));
    const cool = tempPool.reduce((a, b) => (b.t < a.t ? b : a));
    // DIE DIFFERENZ DER ANGEZEIGTEN ZAHLEN, nicht der gemessenen. `o.temp()` rundet jeden
    // Endpunkt auf eine ganze Zahl (fmtTemp), die Differenz wurde aber aus den Rohwerten
    // gebildet. Auf /de/beach-weather/country/spain stand dadurch am 03.10.2026: „Menorca
    // meldet 26°, Playa de Rodas nur 16° – 11° Unterschied." 26 minus 16 ist 10; der Leser
    // rechnet mit, und der Satz widerspricht sich selbst. (26,4 − 15,6 = 10,8 → 11.)
    const delta = Math.round(warm.t) - Math.round(cool.t);

    if (delta >= MIN_SPREAD_K && warm.name !== cool.name) {
      // Der Spannungs-Satz ist der staerkste, den eine Landesliste hat: er sagt etwas, das auf
      // KEINER Ortsseite steht — dass das Land heute in zwei Lagen zerfaellt.
      out.push({
        kind: o.sea ? "seaSpread" : "spread",
        salience: Math.min(1, 0.6 + delta / 40),
        family: FAMILY.spread,
        vars: {
          warm: warm.name, warmT: o.temp(warm.t),
          cool: cool.name, coolT: o.temp(cool.t),
          delta: o.temp(delta),
        },
      });
    } else {
      out.push({
        kind: o.sea ? "seaTop" : "warmest",
        salience: 0.5,
        family: FAMILY.warmest,
        vars: { name: warm.name, temp: o.temp(warm.t), sea: o.temp(warm.t) },
      });
    }
  }

  if (live.length >= 2) {

    const dry = live.filter((e) => e.brief.precipProbMax <= DRY_PROB).length;
    const wet = live.filter((e) => e.brief.precipProbMax >= WET_PROB);
    if (wet.length && wet.length <= Math.max(1, Math.round(live.length / 3))) {
      // Wenige nasse Orte in einer sonst trockenen Liste — das ist die brauchbare Auskunft.
      const worst = wet.reduce((a, b) => (b.brief.precipProbMax > a.brief.precipProbMax ? b : a));
      out.push({
        kind: "wetOne",
        salience: 0.58,
        family: FAMILY.wetOne,
        vars: { name: worst.name, prob: o.pct(Math.round(worst.brief.precipProbMax)) },
      });
    } else if (dry >= Math.ceil(live.length * 0.6)) {
      out.push({
        kind: "dryCount",
        salience: 0.44,
        family: FAMILY.dryCount,
        vars: { dry: o.num(dry), total: o.num(live.length) },
      });
    }

    const uv = live.reduce((a, b) => (b.brief.uvIndexMax > a.brief.uvIndexMax ? b : a));
    if (uv.brief.uvIndexMax >= HIGH_UV) {
      out.push({
        kind: "uvTop",
        salience: Math.min(0.75, 0.4 + uv.brief.uvIndexMax / 20),
        family: FAMILY.uvTop,
        vars: { name: uv.name, uv: o.num(Math.round(uv.brief.uvIndexMax)) },
      });
    }

    const windy = live.reduce((a, b) => (b.brief.windSpeed > a.brief.windSpeed ? b : a));
    if (windy.brief.windSpeed >= STRONG_WIND_KMH) {
      out.push({
        kind: "windTop",
        salience: Math.min(0.72, 0.35 + windy.brief.windSpeed / 90),
        family: FAMILY.windTop,
        vars: { name: windy.name, wind: o.wind(Math.round(windy.brief.windSpeed)) },
      });
    }
  }

  return out;
}

const fill = (tpl: string, vars: Record<string, string>, lang?: string) =>
  // French contracts the word in front of the slot with the name that lands in it —
  // "au-dessus de {city}" has to come out "au-dessus d'Amsterdam". See fr-liaison.
  lang === "fr"
    ? frInterpolate(tpl, vars, false)
    : tpl.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");

/**
 * Die Reihenfolge, in der die Aussagen beim REIHUM-Verfahren weiterruecken (siehe
 * `pickPhrasing`). Nur ein Versatz, damit nicht jede Seite bei allen ihren Saetzen auf
 * derselben Variantennummer landet — der Inhalt haengt nicht daran.
 *
 * Die Liste ist eingefroren und wird von einem Waechter gegen `FAMILY` geprueft: eine neue
 * Aussage, die hier fehlt, bekaeme stillschweigend Versatz 0 und damit auf JEDER Ansicht
 * dieselbe Variante — genau der Defekt, den das Verfahren beseitigen soll.
 */
export const PHRASING_ORDER: readonly string[] = Object.freeze([
  "spanNS", "highest", "spread", "warmest", "seaSpread", "dryCount", "wetOne", "uvTop", "windTop", "seaTop",
]);

/**
 * Waehlt unter den Formulierungen EINER Aussage. Vorlagen heissen `kind`, `kind.2`, `kind.3`.
 *
 * ZWEI Verfahren, und welches richtig ist, haengt an der GROESSE der Menge:
 *
 *  - Ohne `slot` entscheidet der Seitenschluessel per Hash. Das ist richtig fuer die
 *    Laender- und Kontinent-Hubs: dort gibt es Hunderte Seiten, und ein Hash verteilt ueber
 *    Hunderte sauber.
 *
 *  - Mit `slot` wird REIHUM vergeben. Das ist richtig fuer eine kleine, bekannte, aufzaehlbare
 *    Menge — die neun Ansichts-Hubs (/flood-risk, /rain-nowcast, /travel-weather …), die sich
 *    EINE Vorlagentabelle und EINEN Staedtepool teilen.
 *
 * Warum nicht einfach ein besserer Hash: `stableHash` rechnet mit 31, und 31 ≡ 1 (mod 3), also
 * ist `% 3` dort die Quersumme — der bekannte Entartungsfall. Nur: ein lowbias32-Finalizer
 * davorzusetzen hilft hier NICHT. Nachgemessen ueber die neun Ansichten und elf Aussagen war
 * der groesste Topf vorher 6 von 9, mit Finalizer 7 von 9 (Mittel 5,45 → 5,55). Bei NEUN Seeds
 * ist jeder Hash eine Ziehung, und Ziehungen klumpen; da hilft keine bessere Mischung, sondern
 * nur, das Raten zu lassen. Reihum trifft jeden Topf exakt (3/9 bei drei Formen, 5/9 bei zwei,
 * Mittel 4,45) — und das ist das Optimum, nicht bloss eine Verbesserung.
 *
 * Belegt: /flood-risk und /ski-weather trugen am 01.10.2026 beide „… are {delta} apart today"
 * (`spread.2`), und Googles AdSense-Pruefung las die Sammel-Hubs als skalierte Inhalte.
 */
export function pickPhrasing(
  dict: Record<string, string>,
  kind: string,
  seedKey: string,
  skip?: ReadonlySet<string>,
  slot?: number,
): string | null {
  const keys = [kind, `${kind}.2`, `${kind}.3`].filter((k) => !skip?.has(k));
  const forms = keys.map((k) => dict[k]).filter(Boolean) as string[];
  if (!forms.length) return null;
  if (slot === undefined) return forms[stableHash(seedKey, kind) % forms.length];
  // `% forms.length` zweimal, damit ein negativer oder riesiger `slot` nicht daneben greift.
  const step = PHRASING_ORDER.indexOf(kind);
  const i = (((slot + (step < 0 ? 0 : step)) % forms.length) + forms.length) % forms.length;
  return forms[i];
}

/**
 * Der Absatz: die `limit` aussagekraeftigsten Fakten, hoechstens einer je Familie, in einer
 * Reihenfolge, die je Seite leicht anders ausfaellt.
 *
 * Das Zittern (`jitter`) ist bewusst KLEINER als die Abstaende zwischen den Aussagekraeften:
 * es tauscht benachbarte Fakten, aber es stellt keinen Nebensatz vor die Hauptaussage.
 */
export function composeCollectionProse(
  dict: Record<string, string>,
  facts: CollFact[],
  seedKey: string,
  limit = 3,
  /**
   * Was zwischen zwei Saetzen steht. Im Japanischen und Chinesischen NICHTS: das „。" traegt
   * den Abstand schon in sich, ein Leerzeichen dahinter ist ein sichtbarer Fremdkoerper
   * („546。 今日"). Dieselbe Unterscheidung macht wind-site-facts.ts seit jeher.
   */
  glue = " ",
  /** Nur fuer die franzoesische Verschmelzung vor dem Platzhalter noetig — siehe fr-liaison. */
  lang = "en",
  /**
   * Formulierungen, die diese Seite NICHT nehmen darf — volle Variantenschluessel wie
   * `uvTop.2`.
   *
   * Der Grund ist Grammatik, nicht Geschmack: ein Teil der Vorlagen setzt eine
   * ORTSPRAEPOSITION vor den Platzhalter, weil sie fuer Staedte geschrieben wurden. Auf einer
   * Gipfelseite kommt daraus "In Mount Everest steigt der UV-Index" und "Am windigsten ist es
   * in Glittertind" — im Deutschen falsch (am Everest, auf dem Glittertind), und in jeder
   * Sprache mit Kasus oder Artikel ebenso. Die Vorlagen, deren Platzhalter im Subjekt oder
   * hinter dem Nomen steht, tragen dasselbe ohne diese Annahme.
   */
  skip?: ReadonlySet<string>,
  /** Platz dieser Seite in einer kleinen, aufzaehlbaren Menge — siehe `pickPhrasing`. */
  slot?: number,
  /**
   * Die Familie(n), mit denen DIESE Seite fuehren soll — ihr eigenes Thema.
   *
   * Warum: die Aussagekraft allein kennt das Thema der Seite nicht. /flood-risk fuehrte damit
   * am 01.10.2026 mit einem Temperatur-Satz („Denver at 29° and London at 13° are 16° apart
   * today") und sagte ueber Hochwasser kein Wort — auf einer Seite, die Hochwasserrisiko
   * heisst. Dieselbe Mechanik setzte auf /ski-weather und /weather-news denselben Satztyp an
   * den Anfang, weil die Fakten aus EINEM Topf kommen.
   *
   * Es ist bewusst eine REIHENFOLGE und kein Filter: hat die Seite heute keinen Fakt ihrer
   * Familie (es regnet nirgends), tritt der naechststarke an — lieber ein Satz ueber die
   * Temperatur als gar keiner. Nur stehen darf er dann nicht mehr an erster Stelle, wenn ein
   * eigener da ist.
   */
  prefer?: readonly string[],
): string {
  const usable = facts.filter((f) => [f.kind, `${f.kind}.2`, `${f.kind}.3`].some((k) => !skip?.has(k) && dict[k]));
  if (!usable.length) return "";
  const seed = stableHash(seedKey);
  const pref = new Set(prefer ?? []);
  const ranked = usable
    .map((f, i) => ({ f, jitter: ((seed >>> (i % 8)) & 0xff) / 4096 }))
    .sort((x, y) => {
      // Erst das Thema der Seite, dann die Aussagekraft. Das Zittern bleibt INNERHALB der
      // Gruppe: es darf zwei fast gleich starke Fakten tauschen, aber nicht das Thema kippen.
      const px = pref.has(x.f.family) ? 1 : 0;
      const py = pref.has(y.f.family) ? 1 : 0;
      if (px !== py) return py - px;
      return y.f.salience + y.jitter - (x.f.salience + x.jitter);
    });

  const picked: CollFact[] = [];
  const families = new Set<string>();
  for (const { f } of ranked) {
    if (picked.length >= limit) break;
    if (families.has(f.family)) continue;
    families.add(f.family);
    picked.push(f);
  }
  return picked
    .map((f) => {
      const tpl = pickPhrasing(dict, f.kind, seedKey, skip, slot);
      return tpl ? fill(tpl, f.vars, lang) : "";
    })
    .filter(Boolean)
    .join(glue);
}
