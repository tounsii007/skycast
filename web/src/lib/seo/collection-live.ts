// SERVER-ONLY — holt die Live-Werte einer Sammel-Seite und baut ihren Absatz.
//
// Ein Aufruf je Seite, EIN Netzabruf: getBriefsSparse buendelt bis zu 200 Koordinaten in eine
// Anfrage und traegt Luecken, statt zu werfen. Der Schluessel der Anfrage sind die
// Koordinaten — also teilen sich alle 34 Sprachfassungen derselben Laenderseite denselben
// Abruf, und die Kosten sind eine Anfrage je Land und Zwischenspeicher-Fenster, nicht eine je
// Sprache.
//
// Straende und Surfspots holen zusaetzlich den Meereszustand — ebenfalls in EINER Anfrage
// (getMarineSparse). Das war zuerst als zu teuer verworfen, unter der Annahme, die
// Meeres-Schnittstelle koenne keine Mehrpunkt-Abrufe; sie kann es. Der Unterschied ist nicht
// kosmetisch: der Vorspann dieser Seiten VERSPRICHT „Live-Wassertemperatur" je Strand, und bis
// zum 18.09.2026 trug die Liste nicht eine einzige Zahl. Jetzt traegt sie die versprochene.
import { getBriefsSparse, getMarineSparse, type MarineBrief } from "@/lib/forecast-server";
import { fmtNum, fmtPercent, fmtTemp, speedUnit } from "@/lib/units";
import { BCP47, type PageLang } from "@/lib/seo/i18n-seo";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { collectionFacts, composeCollectionProse, pickPhrasing, type CollectionEntry } from "./collection-facts";
import { collectionTemplates } from "./collection-facts-locales";

export type CollectionVertical = "beach" | "ski" | "mountain" | "surf" | "city";

/** Ein Teil der zweiten Chipzeile: Etikett, fertiger Wert, und die rohe Zahl zum Einstufen. */
export interface DetailPart {
  /** Stabil ueber alle Sprachen — daran erkennt die Ansicht, welche Teile ueberall vorkommen. */
  key: "waveHeight" | "period" | "waterTemp" | "wind";
  label: string;
  value: string;
  raw: number;
}

export interface CollectionLive {
  /** Index-gleich zur Eingabe: der fertig formatierte Wert je Eintrag, `null` ohne Messung.
   *  Geht als Prop in die Listen-Ansicht, damit die Werte im GECRAWLTEN HTML stehen. */
  chips: Array<string | null>;
  /**
   * Index-gleich zu `chips`: dieselbe Groesse als ROHE Zahl.
   *
   * Die formatierte Zeichenkette ist je Sprache anders (Dezimalkomma, arabische Einheit,
   * nachgestelltes Gradzeichen) und laesst sich nicht zurueckrechnen. Wer die Werte einstufen
   * oder ordnen will — „welcher Strand hat gerade das waermste Wasser?" ist die Frage, mit der
   * Leute auf diese Seite kommen — braucht die Zahl selbst.
   */
  values: Array<number | null>;
  /** Was in den Chips steht — „Wassertemperatur" bei Straenden und Surfspots, sonst die
   *  Lufttemperatur. Geht als sr-only-Wort mit, sonst ist „24 °C" neben einem Ortsnamen
   *  fuer einen Screenreader eine Zahl ohne Gegenstand. */
  chipLabel: string;
  /**
   * Index-gleich zu `chips`: die zweite, kleinere Zeile je Eintrag — Wellenhoehe/Periode am
   * Meer, sonst der Wind. Leer, wo keine der Groessen gemessen wurde.
   *
   * ZERLEGT, nicht als fertiger Satz. Gemessen am 03.10.2026 auf /de/beach-weather bei 390 px:
   * die Zeile stand als `Wellenhöhe: 0,6 m · Periode: 10 s` zwoelfmal untereinander — 252
   * Zeichen Etikett gegen 97 Zeichen Messwert, also 72 % Etikett, und sechs der zwoelf Chips
   * brachen allein deswegen auf zwei Zeilen um. Wer die Teile einzeln bekommt, kann die
   * Etiketten einmal ueber die Reihe schreiben und die Zahl ihre Einstufung tragen lassen.
   */
  details?: Array<DetailPart[]>;
  /** Der Absatz dieser Seite — Zaehlsatz plus bis zu drei Fakten aus den Werten. */
  prose: string;
}

/** Mehr Punkte holt keine Landesliste; darueber schneidet die Seite ohnehin ab. */
const MAX_POINTS = 120;

/**
 * Welche Faktenarten eine Vertikale in ihren Absatz laesst — als LISTE, nicht als Regex.
 *
 * Vorher stand hier `/wind|rain|snow|elevation/i.test(f.kind)` fuer Berg und Ski. Das ist ein
 * Muster auf NAMEN, und die Namen heissen `highest`, `spread`, `spanNS`, `wetOne`, `dryCount`,
 * `uvTop`, `windTop`: getroffen hat es genau EINEN, `windTop`. Der Hoehenfakt — der
 * bergrelevanteste von allen, "am hoechsten liegt X mit Y m" — fiel durch, weil er `highest`
 * heisst und nicht `elevation`.
 *
 * Folge: der Absatz der Gipfel-Laenderseiten bestand aus dem Zaehlsatz, und nur wenn irgendwo
 * stark Wind war, kam ein zweiter dazu. /mountains/country/switzerland trug am 03.10.2026 den
 * einen Satz "This page follows 53 summits." unter einer Liste von 53 Gipfeln zwischen 4.634
 * und 2.000 m.
 *
 * `warmest` bleibt am Berg ausdruecklich DRAUSSEN: "der waermste Gipfel fuehrt die Seite" ist
 * das Gegenteil einer Auskunft (dieselbe Entscheidung wie bei der Rangfolge der Chips). Der
 * SPANNEN-Satz dagegen ist der staerkste, den eine Gipfelliste hat — er zeigt genau den
 * Hoehengradienten, den die FAQ daneben erklaert.
 */
const SEA_KINDS = ["seaSpread", "seaTop"];
const MOUNTAIN_KINDS = ["highest", "spanNS", "spread", "windTop", "uvTop", "wetOne", "dryCount"];
const KEEP: Record<Exclude<CollectionVertical, "city">, (kind: string) => boolean> = {
  beach: (k) => SEA_KINDS.includes(k) || /sea|water|wave/i.test(k),
  surf: (k) => SEA_KINDS.includes(k) || /sea|water|wave/i.test(k),
  mountain: (k) => MOUNTAIN_KINDS.includes(k),
  ski: (k) => MOUNTAIN_KINDS.includes(k),
};

/**
 * Formulierungen, die eine Gipfel- oder Skiseite nicht nehmen darf — siehe
 * `composeCollectionProse(..., skip)`. Alle setzen eine ORTSPRAEPOSITION vor den Namen:
 *
 *   uvTop.2   "In {name} steigt der UV-Index heute auf {uv}."      -> "In Mount Everest"
 *   windTop   "Am windigsten ist es in {name} mit {wind}."         -> "in Glittertind"
 *   spread.3  "Wer heute die Waerme sucht, ist in {warm} richtig"  -> "in Mont Blanc"
 *
 * Im Deutschen falsch (am Everest, auf dem Glittertind), und in jeder Sprache mit Kasus oder
 * Artikel ebenso. `windTop` war die EINZIGE Art, die der alte Regex-Filter am Berg durchliess —
 * der Fehler stand also schon auf jeder Gipfel- und Skiseite, lange vor dieser Aenderung.
 */
const MOUNTAIN_SKIP: ReadonlySet<string> = new Set(["uvTop.2", "windTop", "spread.3", "warmest", "warmest.2", "warmest.3"]);

export async function collectionLive(opts: {
  entries: Array<{ name: string; lat: number; lon: number; elevationM?: number }>;
  lang: PageLang;
  vertical: CollectionVertical;
  /** Der Landes- oder Kontinentname, bereits in der Seitensprache. */
  region: string;
  /** Startwert der Formulierungswahl — stabil je Seite, z. B. "beach:country:spain". */
  seedKey: string;
  /**
   * Wie viele Eintraege die SEITE fuehrt, falls `entries` nur eine Stichprobe ist.
   *
   * Die Einstiegsseiten holen Werte fuer zwoelf gestreute Eintraege, listen aber alle 2.405 —
   * ohne diese Angabe schrieb der Zaehlsatz „Weltweit: 12 Strände auf dieser Seite" unter eine
   * Liste mit 2.405 Namen. Beim Laender-Hub sind Stichprobe und Liste identisch, dort bleibt
   * das Feld leer.
   *
   * `null` laesst den Zaehlsatz GANZ weg. Fuer Seiten, deren Gegenstand keine Staedte sind:
   * /weather-news verteilt auf 444 Themen, /weather-records auf 119 Laender — „12 Städte auf
   * dieser Seite" nennt dort nicht nur die falsche Zahl, sondern die falsche Gattung. Die
   * Fakten darunter tragen den Absatz dann allein.
   */
  total?: number | null;
  /**
   * Die volle Liste der Seite, falls `entries` eine Stichprobe ist — nur fuer die Geometrie.
   *
   * Ohne sie nannte die Nord-Sued-Spanne „die beiden Enden dieser Seite" und meinte die Enden
   * der zwoelf gemessenen Punkte. Werte braucht dieser Satz keine, nur Koordinaten und Hoehen.
   */
  geoAll?: Array<{ name: string; lat: number; lon: number; elevationM?: number }>;
  /** Platz in einer kleinen, aufzaehlbaren Seitenmenge — siehe `collectionProse`. */
  slot?: number;
  /** Die Familie(n), mit denen diese Seite fuehren soll — siehe composeCollectionProse. */
  prefer?: readonly string[];
}): Promise<CollectionLive> {
  const { entries, lang, vertical, region, seedKey } = opts;
  const total = opts.total === null ? null : opts.total ?? entries.length;
  const tag = BCP47[lang];
  const points = entries.slice(0, MAX_POINTS);

  const coords = points.map((p) => ({ lat: p.lat, lon: p.lon }));
  // Meer nur dort, wo es die Frage der Seite ist. Ein Gipfel-Hub braucht keine Brandung.
  const wantsSea = vertical === "beach" || vertical === "surf";
  // Nebeneinander, nicht nacheinander: zwei Fremdaufrufe hintereinander verdoppeln die Zeit
  // bis zum ersten Byte einer Seite, die vorher gar keine hatte.
  // Nie fatal: die Seite trug bis heute ueberhaupt keine Werte, sie darf an ihnen nicht
  // sterben. Ohne Briefs bleibt der Zaehlsatz, und der stimmt immer.
  const [marine, briefs] = await Promise.all([
    wantsSea ? getMarineSparse(coords) : Promise.resolve([] as Array<MarineBrief | null>),
    getBriefsSparse(coords).catch(() => [] as Awaited<ReturnType<typeof getBriefsSparse>>),
  ]);

  // Der Chip zeigt die Zahl, die der Seitentitel meint: am Strand das Wasser, am Berg die
  // Luft. Faellt das Meeresgitter aus, tritt die Lufttemperatur ein, statt dass die Zeile leer
  // bleibt — dann stimmt allerdings auch das sr-only-Wort nicht mehr, weshalb die Beschriftung
  // dem GEWAEHLTEN Wert folgt und nicht der Vertikale.
  const seaOf = (i: number) => (wantsSea ? marine[i]?.waterTemp ?? null : null);
  // Die rohe Zahl hinter dem Chip — dieselbe Auswahllogik, nur ohne Formatierung.
  const values: Array<number | null> = entries.map((_, i) => {
    const sea = seaOf(i);
    if (vertical === "surf") return marine[i]?.waveHeight ?? null;
    if (wantsSea && sea == null) return null;
    if (sea != null) return sea;
    return briefs[i]?.temperature ?? null;
  });
  const chips: Array<string | null> = entries.map((_, i) => {
    const v = values[i];
    if (v == null) return null;
    if (vertical === "surf") return `${fmtNum(v, tag, { maximumFractionDigits: 1 })} m`;
    return fmtTemp(v, "metric", true, tag);
  });
  const anySea = entries.some((_, i) => seaOf(i) != null);

  const withLive: CollectionEntry[] = points.map((p, i) => ({
    name: p.name,
    lat: p.lat,
    lon: p.lon,
    elevationM: p.elevationM,
    brief: briefs[i] ?? null,
    seaTempC: seaOf(i),
  }));

  return {
    chips,
    values,
    // Die zweite Zeile traegt, was der Chip NICHT schon zeigt: am Strand steht oben das Wasser,
    // also darunter Wellenhoehe und Periode; am Surfspot steht oben die Wellenhoehe, also
    // darunter Periode und Wasser. Ohne Meer bleibt der Wind.
    // Die Wellenhoehe fuehrt hier dieselbe EINE Nachkommastelle wie im Chip — sonst steht oben
    // „1,2 m" und direkt darunter „1 m", und der Leser haelt es fuer zwei Messungen.
    details: entries.map((_, i) => {
      const sea = marine[i];
      const out: DetailPart[] = [];
      if (wantsSea) {
        if (vertical === "beach" && sea?.waveHeight != null)
          out.push({ key: "waveHeight", label: ps(lang, "surf.waveHeight"), value: `${fmtNum(sea.waveHeight, tag, { maximumFractionDigits: 1 })} m`, raw: sea.waveHeight });
        if (sea?.wavePeriod != null)
          out.push({ key: "period", label: ps(lang, "surf.period"), value: `${fmtNum(sea.wavePeriod, tag)} s`, raw: sea.wavePeriod });
        if (vertical === "surf" && sea?.waterTemp != null)
          out.push({ key: "waterTemp", label: ps(lang, "surf.waterTemp"), value: fmtTemp(sea.waterTemp, "metric", true, tag), raw: sea.waterTemp });
        return out;
      }
      const b = briefs[i];
      if (b) out.push({ key: "wind", label: ps(lang, "mountain.wind"), value: `${fmtNum(b.windSpeed, tag)} ${speedUnit("metric", lang)}`, raw: b.windSpeed });
      return out;
    }),
    // Am Berg heisst die Zahl "Gipfeltemperatur", nicht "Temperatur": die Chips stehen neben
    // einer Gipfelhoehe, und das Wort ist in allen 34 Sprachen gepflegt (summit.summitTemp).
    // Fuer Skigebiete bleibt es die Lufttemperatur — dort ist der Wert der des Ortes, nicht
    // eines Gipfels.
    chipLabel: vertical === "surf"
      ? ps(lang, "surf.waveHeight")
      : anySea
        ? ps(lang, "surf.waterTemp")
        : vertical === "mountain"
          ? ps(lang, "summit.summitTemp")
          : ps(lang, "nowcast.temperature"),
    prose: collectionProse(withLive, {
      lang,
      vertical,
      region,
      seedKey,
      sea: wantsSea && anySea,
      total,
      geoAll: opts.geoAll,
      slot: opts.slot,
      prefer: opts.prefer,
    }),
  };
}

/**
 * Nur der Absatz — fuer Seiten, die ihre Werte SCHON geholt haben.
 *
 * /best-weather/<land> ist der Fall, fuer den es das gibt: die Rangliste holt die Briefs ihrer
 * Staedte ohnehin, und ein zweiter Abruf fuer denselben Satz waere schlicht Verschwendung.
 */
export function collectionProse(
  entries: CollectionEntry[],
  o: {
    lang: PageLang;
    vertical: CollectionVertical;
    region: string;
    seedKey: string;
    sea?: boolean;
    total?: number | null;
    geoAll?: Array<{ name: string; lat: number; lon: number; elevationM?: number }>;
    /**
     * Platz dieser Seite in einer kleinen, aufzaehlbaren Menge, die sich EINE Vorlagentabelle
     * teilt — die neun Ansichts-Hubs. Dann wird die Formulierung reihum vergeben statt
     * gewuerfelt; siehe `pickPhrasing`. Die Laender- und Kontinent-Hubs lassen es weg: ueber
     * Hunderte Seiten verteilt der Hash sauber, eine Reihenfolge gibt es dort gar nicht.
     */
    slot?: number;
    /** Die Familie(n), mit denen diese Seite fuehren soll — siehe composeCollectionProse. */
    prefer?: readonly string[];
  },
): string {
  const { lang, vertical, region, seedKey } = o;
  const tag = BCP47[lang];
  const dict = collectionTemplates(lang);
  const allFacts = collectionFacts(entries, {
    sea: o.sea ?? false,
    geoAll: o.geoAll,
    temp: (c) => fmtTemp(c, "metric", true, tag),
    // OHNE Einheit: „m" steht in der Vorlage, weil es in kyrillischer, griechischer und
    // arabischer Schrift anders heisst (м, μ, م) — und die Vorlagen schrieben ihre Kilometer
    // laengst richtig, waehrend der Formatierer daneben ein lateinisches „m" setzte.
    len: (m) => fmtNum(m, tag, { maximumFractionDigits: 0, useGrouping: true }),
    wind: (k) => `${fmtNum(k, tag, { maximumFractionDigits: 0 })} ${speedUnit("metric", lang)}`,
    num: (n) => fmtNum(n, tag, { maximumFractionDigits: 0, useGrouping: true }),
    pct: (n) => fmtPercent(n, tag),
  });

  // Der Zaehlsatz fuehrt: er sagt, WAS diese Seite ist, bevor die Werte kommen. Er ist der
  // einzige Satz, der die Gattung nennt, und steht deshalb je Vertikale in seiner eigenen,
  // fertig gebeugten Zeile.
  const byVertical = vertical === "city" ? allFacts : allFacts.filter((f) => KEEP[vertical](f.kind));
  // DER ZAEHLSATZ UEBER EINE STICHPROBE IST EINE FALSCHE ZAHL.
  //
  // `dryCount` nennt eine Zahl aus den GEMESSENEN Eintraegen ("fuer heute stehen 120 von 120
  // ohne nennenswerten Regen"), und gemessen werden hoechstens 120 — auf
  // /de/mountains/continent/europe stand dieser Satz am 03.10.2026 unter einer Liste von 416
  // Gipfeln. Nord-Sued-Spanne und Hoechstwert rechnen laengst ueber die volle Liste (`geoAll`);
  // dieser Satz kann das nicht, weil er Messwerte braucht. Dann schweigt er besser.
  const sampled = o.total != null && o.total > entries.length;
  const facts = sampled ? byVertical.filter((f) => f.kind !== "dryCount") : byVertical;
  const countTpl = o.total === null ? null : pickPhrasing(dict, `${vertical}.count`, seedKey, undefined, o.slot);
  const lead = countTpl
    ? countTpl
        .replace(/\{n\}/g, fmtNum(o.total ?? entries.length, tag, { maximumFractionDigits: 0, useGrouping: true }))
        .replace(/\{region\}/g, region)
    : "";

  // Koreanisch setzt zwischen Saetzen sehr wohl ein Leerzeichen — nur ja und zh nicht.
  const glue = lang === "ja" || lang === "zh" ? "" : " ";
  const skip = vertical === "mountain" || vertical === "ski" ? MOUNTAIN_SKIP : undefined;
  return [lead, composeCollectionProse(dict, facts, seedKey, 3, glue, lang, skip, o.slot, o.prefer)].filter(Boolean).join(glue);
}
