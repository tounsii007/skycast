// DIE REISEZIELE EINER SPRACHE ALS SCHEIBE — das Gegenstueck zu `place-i18n`s `placeNamesSlice`,
// nur fuer die kuratierten Reiseziellisten und ihre Schlagzeilen.
//
// WARUM (gemessen 12.10.2026, docs/pagespeed-plan-2026-10-12.md, Befunde B3 und B13).
// `components/travel/TravelExplorer.tsx` war der EINZIGE echte Client-Pfad dreier Datenmodule
// und holte sie damit alle in das Buendel von `/travel-weather`:
//
//   lib/travel-blurbs-data-*.ts  33 Dateien, 6,2 MB Quelle -> 1.583 KB brotli / 7.223 KB roh
//   lib/travel-data.ts           521 KB Quelle             ->    98 KB brotli
//   lib/place-i18n.ts (Exonyme)                            ->   396 KB brotli
//
// Die Schlagzeilen waren der groesste Posten, und zwar aus einem einzigen Grund: im
// ausgelieferten Chunk stand jede Schlagzeile genau 33 mal, einmal je Sprache. Ein
// franzoesischer Besucher lud die japanische und die kroatische Fassung von „Andean Inca
// capital" mit. `/travel-weather` war mit 3.212 KB brotli die schwerste Ansicht der App, gegen
// 1.069 KB auf der Startseite.
//
// JETZT: der Server loest beides hier auf — die Liste UND ihre Schlagzeile in der angefragten
// Sprache — und `/api/travel-destinations/<locale>` liefert es als JSON, einen Tag
// unveraenderlich gecacht. Die schweren Tabellen bleiben serverseitig (`travel-data` und
// `travel-blurbs` tragen seit demselben Tag `import "server-only"`).
//
// WARUM DAS OHNE HYDRATIONS- UND SEO-RISIKO GEHT, und das ist das Kriterium aus P1-1: die
// Reiseziele stehen NICHT im ausgelieferten HTML. Nachgemessen am 12.10.2026 auf
// `/travel-weather`, `/de/`, `/fr/` und `/ja/travel-weather`: null Treffer fuer „Andean Inca
// capital", null fuer „Cusco", null fuer „Lima" — dafuer 27 Skeletons. Die Karten entstehen erst,
// wenn die Kurzberichte aus `/api/briefs` da sind, und die haengen ihrerseits an dieser Liste.
// Es gibt an dieser Stelle also kein serverseitig gerendertes Markup, von dem der Client
// abweichen koennte, und keinen uebersetzten Text, der durch englischen ersetzt wuerde.
import "server-only";
import {
  AFRICA,
  ASIA,
  BEACHES,
  CITIES,
  COLDEST,
  HISTORIC,
  HOTTEST,
  INDUSTRIAL,
  ISLANDS,
  LAKE,
  MIDDLE_EAST,
  MOUNTAINS,
  PARTY,
  SKI,
  type Destination,
} from "./travel-data";
import { localizedBlurb } from "./travel-blurbs";

/** Die Listen, die der Reise-Entdecker im Browser braucht — und nur die. */
export type TravelListKey =
  | "cities"
  | "middleEast"
  | "beaches"
  | "islands"
  | "ski"
  | "mountains"
  | "historic"
  | "lake"
  | "industrial"
  | "dynamic";

export interface TravelDestinationsSlice {
  /** Basissprache, in der die Schlagzeilen stehen. */
  lang: string;
  lists: Record<TravelListKey, Destination[]>;
}

/**
 * Der Vorrat der wetterabhaengigen Kategorien („Am heissesten", „Am kaeltesten", „Warnungen").
 *
 * Er entsteht HIER statt im Browser, und das ist der eigentliche Grund, warum `AFRICA`, `ASIA`,
 * `PARTY`, `HOTTEST` und `COLDEST` in der Antwort gar nicht mehr vorkommen: sie sind nur Zutat
 * dieses Topfes und haben seit dem Umbau der Reiterleiste keinen eigenen Reiter mehr. Entdoppelt
 * nach Namen und unter dem Stapellimit von `/api/briefs` (400) gedeckelt, genau wie zuvor im
 * Modulkopf von TravelExplorer.
 */
function dynamicPool(): Destination[] {
  const seen = new Set<string>();
  const out: Destination[] = [];
  for (const d of [
    ...HOTTEST, ...COLDEST, ...MIDDLE_EAST, ...AFRICA, ...ASIA, ...CITIES,
    ...BEACHES, ...ISLANDS, ...PARTY, ...MOUNTAINS, ...HISTORIC, ...LAKE,
  ]) {
    if (seen.has(d.name)) continue;
    seen.add(d.name);
    out.push(d);
  }
  return out.slice(0, 360);
}

/** Ein Ziel mit seiner Schlagzeile in `lang`. Ohne Schlagzeile bleibt das Feld weg. */
function withBlurb(d: Destination, lang: string): Destination {
  if (!d.blurb) return d;
  return { ...d, blurb: localizedBlurb(d.blurb, lang) };
}

/** Die Reiseziele mit den Schlagzeilen EINER Sprache. */
export function travelDestinationsSlice(lang: string): TravelDestinationsSlice {
  const base = lang.split("-")[0];
  const cut = (list: Destination[]) => list.map((d) => withBlurb(d, base));
  return {
    lang: base,
    lists: {
      cities: cut(CITIES),
      middleEast: cut(MIDDLE_EAST),
      beaches: cut(BEACHES),
      islands: cut(ISLANDS),
      ski: cut(SKI),
      mountains: cut(MOUNTAINS),
      historic: cut(HISTORIC),
      lake: cut(LAKE),
      industrial: cut(INDUSTRIAL),
      dynamic: cut(dynamicPool()),
    },
  };
}
