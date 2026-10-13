"use client";

import { m as motion } from "framer-motion";
import { AlertTriangle, Building2, Clock, Droplets, Factory, Flame, Landmark, MapPin, Mountain, Palmtree, Snowflake, Sun, Umbrella, Waves, Wind } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useDestinationBriefs } from "@/lib/hooks";
import { showLessLabel } from "@/lib/disclosure-labels";
import { dtf } from "@/lib/intl-cache";
import { useLocation } from "@/lib/location-context";
import { useLocale, localeTag } from "@/lib/i18n";
import { useRouteDict } from "@/components/i18n/RouteDictProvider";
import type { Destination } from "@/lib/travel-cities";
// DIE REISEZIELE KOMMEN AUS /api/travel-destinations/<lang>, NICHT MEHR AUS DEM BUENDEL.
//
// Diese Datei war der EINZIGE echte Client-Pfad von `travel-data` (521 KB Quelle) UND von
// `travel-blurbs` (33 Sprachdateien, 6,2 MB) und holte beide in das Buendel von
// `/travel-weather`: 98 + 1.583 KB brotli, bei den Schlagzeilen mit JEDER genau 33 mal im
// Chunk, einmal je Sprache (gemessen 12.10.2026, docs/pagespeed-plan-2026-10-12.md B3/B13).
// `/travel-weather` war damit mit 3.212 KB brotli die schwerste Ansicht der App.
//
// Jetzt loest der Server beides auf — Liste UND Schlagzeile in der aktiven Sprache — und der
// Browser holt eine Scheibe, einen Tag unveraenderlich gecacht. `dest.blurb` ist deshalb unten
// schon lokalisiert; `localizedBlurb` wird hier nicht mehr gebraucht.
import {
  hasTravelDestinations,
  installTravelDestinations,
  useTravelDestinationsSlice,
  type TravelDestinationsSlice,
  type TravelListKey,
} from "@/lib/travel-destinations-client";
import { APP_VERSION } from "@/lib/version";
import {
  beachScoreWith,
  briefWarning,
  comfortScoreWith,
  destinationId,
  inRegion,
  scoreLabel,
  skiScoreWith,
  skiSeasonActive,
  warningScore,
  type ScoreResult,
  type TravelRegion,
} from "@/lib/travel";
import { sliceNearby, fetchNearbyCandidates, type NearbyCandidate } from "@/lib/nearby-slice";
import { slugify } from "@/lib/slug";
import { SEO_LANGS } from "@/lib/seo/i18n-seo";
import type { CurrentBrief } from "@/lib/open-meteo";
import type { GeoPlace } from "@/lib/types";
import { ACCENTS, tint } from "@/lib/colors";
import { RingGauge } from "@/components/dashboard/MetricViz";
import { fmtNum, fmtPercent, fmtSpeed, fmtTemp, speedUnit, tempInk, uvBand} from "@/lib/units";
import { hotCls, hotStyle } from "@/lib/hot";
import { localizedCondition } from "@/lib/weather-codes";
// `place-i18n-client`, nicht `place-i18n`: die Exonymtabellen (396 KB brotli / 1.269 KB roh)
// bleiben serverseitig, der Browser liest die Scheibe seiner Sprache, die `PlaceNamesLoader`
// in der AppShell holt. Genau wie die 27 anderen umgehaengten Komponenten — und erlaubt ist es
// hier aus demselben Grund: die Reisekarten stehen NICHT im ausgelieferten HTML (nachgemessen
// auf /travel-weather und de/fr/ja: null Treffer, 27 Skeletons), es gibt also kein
// server-gerendertes Markup, von dem der Client abweichen koennte.
import { localizedCity, localizedCountry, usePlaceNames } from "@/lib/place-i18n-client";
import { Flag } from "@/components/ui/Flag";
import { Tip } from "@/components/ui/chart-tooltip";
import { CardEdge, useSpotlight } from "@/components/ui/CardEdge";
import { FavoriteStar } from "@/components/ui/FavoriteStar";
import { RankBadge } from "@/components/ui/RankBadge";

// Localized "Rank" word for the rank-badge aria-label. The Travel grid is NOT an
// <ol>, so the leaderboard position needs an explicit accessible name; a local
// 30-locale table avoids a new app-i18n key for a single screen-reader word.
const RANK_WORD: Record<string, string> = {
  en: "Rank", de: "Rang", fr: "Rang", es: "Puesto", it: "Posizione", pt: "Posição",
  nl: "Rang", pl: "Pozycja", ru: "Место", uk: "Місце", ro: "Locul", el: "Θέση",
  cs: "Pořadí", sk: "Poradie", hu: "Helyezés", sv: "Placering", da: "Placering",
  fi: "Sija", nb: "Plassering", bg: "Място", hr: "Mjesto", sl: "Mesto", lt: "Vieta",
  lv: "Vieta", et: "Koht", ca: "Posició", is: "Sæti", tr: "Sıra", ar: "المرتبة", fa: "رتبه",
  ja: "順位", zh: "排名", ko: "순위", vi: "Hạng",
};
import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";
import { Skeleton } from "@/components/ui/Skeleton";
import { Segmented } from "@/components/ui/Segmented";
import { useLocationGate } from "@/lib/location-gate";
import { DisclosureButton } from "@/components/ui/DisclosureButton";
import { useResultStep } from "@/lib/use-small-viewport";

// Afrika, Asien, WM-Staedte und Party sind raus. Die Leiste zaehlte siebzehn Reiter und
// brach auf jeder Breite in drei Zeilen um; die vier trugen am wenigsten: zwei ganze
// Erdteile sind keine Reise-KATEGORIE (dafuer gibt es den Regionsfilter eine Zeile tiefer,
// der jede Kategorie nach Kontinent schneidet), "WM-Staedte" ist alle vier Jahre aktuell,
// und "Party" ist ein Etikett, kein Wetter.
//
// Die drei LISTEN bleiben im dynamischen Vorrat (die Liste `dynamic` der Scheibe, serverseitig
// aus `dynamicPool()` in lib/travel-destinations.ts): "Am heissesten",
// "Am kaeltesten" und "Warnungen" ranken weiter ueber afrikanische, asiatische und
// Party-Ziele, sonst waere die Auswahl europalastig geworden.
type Cat = "nearby" | "cities" | "middleEast" | "hottest" | "coldest" | "warnings" | "beaches" | "islands" | "ski" | "mountains" | "historic" | "lake" | "industrial";

// The "Nearby" tab draws from a worldwide source (every GeoNames city plus the
// curated towns) via lib/nearby (nearbyCandidates + sliceNearby) so it surfaces
// real neighbouring towns ANYWHERE on Earth, not just across Europe.

// Live "weather-driven" pool for the dynamic categories (Hottest / Coldest /
// Warnings). These must reflect CURRENT conditions across a broad, globally
// distributed set — never a hand-frozen "these are the hot cities" list — so they
// rank this pool by live weather (briefs are ≤60s fresh) and surface the top
// results. Deduped by name and capped under the /api/briefs batch limit (400) so
// the whole pool still costs a single request.
//
// Er entsteht seit dem 12.10.2026 SERVERSEITIG (`dynamicPool()` in lib/travel-destinations.ts)
// und kommt als Liste `dynamic` in der Scheibe an. Das ist der Grund, warum `AFRICA`, `ASIA`,
// `PARTY`, `HOTTEST` und `COLDEST` hier nicht mehr vorkommen: sie waren nur seine Zutat und
// haben seit dem Umbau der Reiterleiste keinen eigenen Reiter mehr.

/** A GeoPlace for a travel destination (favorites / set-as-location). */
function geoFrom(dest: Destination, timezone: string): GeoPlace {
  return {
    id: destinationId(dest.name, dest.lat, dest.lon),
    name: dest.name,
    latitude: dest.lat,
    longitude: dest.lon,
    country: dest.country,
    countryCode: dest.countryCode,
    timezone: timezone || "auto",
  };
}

/** i18n key for the Hottest/Coldest temperature badge label, so the badge reads
 *  as a heat/cold rating that matches the temperature sort. */
function tempBadgeKey(tempC: number, cat: Cat): string {
  if (cat === "coldest") {
    if (tempC <= 0) return "factor.cold";
    if (tempC <= 8) return "factor.cool";
    return "factor.mild";
  }
  if (tempC >= 35) return "factor.hot";
  if (tempC >= 25) return "factor.warm";
  if (tempC >= 15) return "factor.mild";
  return "factor.cool";
}

// Region filter options (continents + the Arab-world overlay). "worldwide" is the
// default no-op filter and is always present. Applied to every category EXCEPT
// WM-Städte (which has its own year filter) and Nearby (distance filter only).
const REGIONS: { key: TravelRegion; labelKey: string }[] = [
  { key: "worldwide", labelKey: "travel.worldwide" },
  { key: "europe", labelKey: "travel.europe" },
  { key: "americas", labelKey: "travel.americas" },
  { key: "asia", labelKey: "travel.asia" },
  { key: "arab", labelKey: "travel.arab" },
  { key: "africa", labelKey: "travel.africa" },
  { key: "oceania", labelKey: "travel.oceania" },
];

// Nearby-tab distance steps — short, local radii (km / mi share an index so a unit
// switch keeps the chosen step). "Nearby" means nearby: 50–200 km, no farther.
const NEARBY_RADII_KM = [50, 100, 150, 200];
const NEARBY_RADII_MI = [30, 60, 90, 125];

/** Live local wall clock (with seconds) for a destination's timezone. */
function LocalClock({ timezone, tag }: { timezone: string; tag: string }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    // Tick only while the tab is visible — a board of N destination cards would
    // otherwise keep N 1-second intervals running in a backgrounded tab. Resumes
    // with an immediate tick so the clock is fresh the moment the tab returns.
    let id: ReturnType<typeof setInterval> | null = null;
    const tick = () => setNow(Date.now());
    // ERST DIE ZEIT, DANN DIE FRAGE NACH DER SICHTBARKEIT.
    //
    // Hier stand der erste `tick()` INNERHALB von `start()`, und `start()` lief nur, wenn die
    // Seite beim Einhaengen sichtbar war. Wird sie im Hintergrund geladen — in einem neuen Tab
    // geoeffnet, aus dem Vorlauf des Browsers, bei minimiertem Fenster — bleibt `now` null und
    // JEDE Kachel zeigt dauerhaft "--:--:--". Am 27.09.2026 live nachgestellt: drei Uhren,
    // drei Platzhalter, keine einzige laufende.
    //
    // Der Grund fuer die Sichtbarkeitspruefung ist, nicht N Intervalle im Hintergrund laufen zu
    // lassen. Er ist kein Grund, im Hintergrund gar keine Zeit zu zeigen: der erste Wert kostet
    // einen Aufruf, das Intervall kostet jede Sekunde einen.
    tick();
    const start = () => {
      if (id != null) return;
      tick();
      id = setInterval(tick, 1000);
    };
    const stop = () => {
      if (id != null) {
        clearInterval(id);
        id = null;
      }
    };
    const onVis = () => (document.hidden ? stop() : start());
    if (typeof document === "undefined" || !document.hidden) start();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);
  let text = "--:--:--";
  if (now != null) {
    try {
      text = dtf(tag, {
        timeZone: timezone,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }).format(now);
    } catch {
      /* invalid timezone — keep the placeholder */
    }
  }
  return (
    <span className="tnum text-ink-soft" suppressHydrationWarning>
      {text}
    </span>
  );
}

interface CatDef {
  key: Cat;
  /** i18n key for the tab label. */
  labelKey: string;
  icon: typeof Building2;
  list: Destination[];
  /** Welche Liste der Scheibe diese Kategorie fuellt (`undefined` = sie bringt ihre eigene:
   *  „In der Naehe" aus /api/travel/nearby, und „Ski" nach der Halbkugel gefiltert). */
  source?: TravelListKey;
  score: (b: CurrentBrief) => ScoreResult;
  /** Optional override of the SORT order (default: by `score` desc). Used by the
   *  hottest/coldest tabs to rank by live temperature instead of comfort. */
  sortKey?: (b: CurrentBrief) => number;
  /** Show a temperature rating badge (value + hot/cold label, temp-coloured)
   *  instead of the comfort score, so the badge matches the temperature sort. */
  tempBadge?: boolean;
  /** Show a warning-severity badge instead of the comfort score (Warnings tab). */
  warnBadge?: boolean;
  /** Keep only briefs matching this predicate (Warnings tab → only warned cities). */
  filter?: (b: CurrentBrief) => boolean;
  /** Cap displayed cards — dynamic pools rank a broad set and show the top N. */
  limit?: number;
}

// `list` ist hier IMMER leer: die Listen kommen aus der Scheibe und werden in der Komponente
// eingesetzt (`mitListen`). Die Definitionen bleiben trotzdem auf Modulebene, weil `KOPF_CAT`,
// `MISCH_CATS` und die Mischreihenfolge sich auf ihre Reihenfolge stuetzen.
const LEER: Destination[] = [];
const CATS: CatDef[] = [
  { key: "cities", labelKey: "travel.cities", icon: Building2, list: LEER, source: "cities", score: comfortScoreWith },
  { key: "middleEast", labelKey: "travel.middleEast", icon: Sun, list: LEER, source: "middleEast", score: comfortScoreWith },
  { key: "hottest", labelKey: "travel.hottest", icon: Flame, list: LEER, source: "dynamic", score: comfortScoreWith, sortKey: (b) => b.temperature, tempBadge: true, limit: 36 },
  { key: "coldest", labelKey: "travel.coldest", icon: Snowflake, list: LEER, source: "dynamic", score: comfortScoreWith, sortKey: (b) => -b.temperature, tempBadge: true, limit: 36 },
  { key: "warnings", labelKey: "travel.warnings", icon: AlertTriangle, list: LEER, source: "dynamic", score: comfortScoreWith, sortKey: warningScore, filter: (b) => briefWarning(b) !== null, warnBadge: true, limit: 48 },
  { key: "beaches", labelKey: "travel.beaches", icon: Waves, list: LEER, source: "beaches", score: beachScoreWith },
  { key: "islands", labelKey: "travel.islands", icon: Palmtree, list: LEER, source: "islands", score: comfortScoreWith },
  { key: "ski", labelKey: "travel.ski", icon: Snowflake, list: LEER, score: skiScoreWith },
  { key: "mountains", labelKey: "travel.mountains", icon: Mountain, list: LEER, source: "mountains", score: comfortScoreWith },
  { key: "historic", labelKey: "travel.historic", icon: Landmark, list: LEER, source: "historic", score: comfortScoreWith },
  { key: "lake", labelKey: "travel.lake", icon: Droplets, list: LEER, source: "lake", score: comfortScoreWith },
  { key: "industrial", labelKey: "travel.industrial", icon: Factory, list: LEER, source: "industrial", score: comfortScoreWith },
];

/**
 * Die erste Kachel der Leiste, fest: „Beste Staedte heute".
 *
 * Sie ist die Antwort auf die Frage, mit der jemand diese Ansicht oeffnet — wo ist heute gutes
 * Wetter —, und sie braucht dafuer nichts als die Uhrzeit. „In der Naehe" stand vorher vorn und
 * war auch die Vorauswahl; das hiess, die Seite oeffnete mit einer Liste, die erst nach der
 * Standortfreigabe etwas zeigen kann. Der Ortsreiter steht jetzt an zweiter Stelle, also
 * weiterhin in Reichweite.
 *
 * Aus dem Mischtopf ist sie damit heraus — sonst waere sie mal die erste und mal die neunte.
 */
const KOPF_CAT = CATS.find((c) => c.key === "cities")!;
/**
 * Die beiden naechsten festen Kacheln: „Inseln" und „Berge".
 *
 * Auf Platz zwei stand vorher „In der Naehe". Die Reiseansicht wird aber nicht geoeffnet, um zu
 * sehen, wie das Wetter vor der eigenen Tuer ist — dafuer ist die Uebersicht da. Der Ortsreiter
 * steht deshalb jetzt ganz am ENDE der Leiste: erreichbar, aber nicht im Weg.
 *
 * Auf kleinen Ansichten stehen nur die ersten beiden ohne Tastendruck da, also entscheidet
 * diese Reihenfolge, womit die Seite anfaengt zu sprechen.
 */
const ZWEITE_CAT = CATS.find((c) => c.key === "islands")!;
const DRITTE_CAT = CATS.find((c) => c.key === "mountains")!;
// So viele Reiter stehen auf kleinen Ansichten ohne Tastendruck da: die beiden festen,
// „Beste Staedte heute" und „In der Naehe".
const KLEIN_SICHTBAR = 2;
// Wie viele Ergebnisse auf einmal dastehen, kommt aus useResultStep und folgt der
// Spaltenzahl des Rasters: 3 auf dem Telefon, 4 auf dem Tablet, 6 auf dem Schreibtisch —
// je Klick genau zwei weitere Reihen. Nicht "alle auf einmal": eine Kategorie kann 119 Orte
// ranken, und ein Knopf, der daraus eine Endlosbahn macht, ist kein Angebot, sondern eine
// Zumutung.
const FEST = new Set(["cities", "islands", "mountains"]);
const MISCH_CATS = CATS.filter((c) => !FEST.has(c.key));

// Per-category icon colour (+ a gentle animation on a few thematic ones). Colours
// come from the canonical accent palette so the pill row reads as a vivid legend
// rather than a wall of grey. Animations stay subtle and are disabled under
// prefers-reduced-motion (globals.css).
const CAT_ICON_CLASS: Record<Cat, string> = {
  nearby: "text-info",
  cities: "text-ink-soft",
  middleEast: "text-mod animate-spin-slow",
  hottest: "text-bad animate-flicker",
  coldest: "text-cold animate-spin-gentle",
  warnings: "text-warn",
  beaches: "text-info animate-bob",
  islands: "text-good",
  ski: "text-cold animate-spin-gentle",
  mountains: "text-ink-soft",
  historic: "text-mod",
  lake: "text-cold",
  industrial: "text-ink-soft",
};

// `lang` (optional): the localized /<lang>/travel-weather route passes it. When set, the tab bar and
// region/distance filter labels render in the route language at SSR via the RouteDictProvider's
// seeded dict (useRouteDict) — the same per-locale seed the layout ships as hydration data, so there
// is NO all-languages table in the client bundle and no SEO regression. `code` drives the localized
// link prefixes; `tag` stays lang-based so figures never reformat across hydration.
export function TravelExplorer({ lang }: { lang?: string } = {}) {
  const { units, setPlace, place, toggleFavorite, isFavorite } = useLocation();
  const loc = useLocale();
  const tRoute = useRouteDict();
  const code = lang ?? loc.code;
  const t = lang ? tRoute : loc.t;
  const tag = lang ? localeTag(lang) : loc.tag;
  const router = useRouter();
  // Destination cards stay an interactive picker (click loads the place on the home dashboard) but
  // now carry a real href too — so crawlers, middle-click and open-in-new-tab reach the best-time
  // leaf instead of hitting a dead <button>. Prefix only for SEO languages (no cluster leak).
  const linkLang = (SEO_LANGS as readonly string[]).includes(code) ? code : "en";
  const linkPrefix = linkLang === "en" ? "" : `/${linkLang}`;
  // One pointer handler shared across every ranked card (only one is hovered at
  // a time) — drives the spotlight edge's --mx/--my so the hotspot follows the
  // cursor along the card's border.
  const onCardMove = useSpotlight();
  // Beim Oeffnen gewaehlt: „Beste Staedte heute" (siehe KOPF_CAT).
  const [cat, setCat] = useState<Cat>("cities");
  // Auf dem Telefon stehen zwei Kategorien, der Rest kommt auf Tastendruck. Dreizehn Reiter
  // brachen dort in sieben Zeilen um und schoben die eigentliche Liste unter den Falz.
  const [alleKategorien, setAlleKategorien] = useState(false);
  // Anders als bei den Kategorien darf das hier ein JavaScript-Zustand sein: die Karten
  // entstehen ohnehin erst, wenn die Kurzberichte da sind — es gibt keine server-gerenderte
  // Fassung, die nach der Hydration zusammenfallen koennte.
  const schritt = useResultStep();
  // Die Ausklapptiefe haengt AN IHRER LISTE: der Schluessel aus Kategorie, Region und Umkreis
  // steht mit im Zustand. Wechselt einer davon, passt der Schluessel nicht mehr und die Tiefe
  // faellt beim Rendern auf drei zurueck — ohne Effekt, der Zustand aus Zustand nachzieht
  // (genau das lehnt die react-hooks-Regel set-state-in-effect ab, und zu Recht: es waere ein
  // zweiter Durchlauf fuer etwas, das sich ableiten laesst).
  const [seite, setSeite] = useState<{ schluessel: string; n: number }>({ schluessel: "", n: 0 });
  const [region, setRegion] = useState<TravelRegion>("worldwide");
  const [radiusIdx, setRadiusIdx] = useState(1); // default 100 km

  // DIE ZIELLISTEN. Sie standen bis zum 12.10.2026 als Modulkonstanten hier und kosteten
  // `/travel-weather` 98 KB brotli Zieldaten plus 1.583 KB Schlagzeilen in 33 Sprachen; jetzt
  // kommt die Scheibe der AKTIVEN Sprache von /api/travel-destinations/<lang> (B3/B13 des
  // Plans). `useTravelDestinations()` haengt die Komponente an den Modulspeicher, damit sie
  // neu zeichnet, sobald die Scheibe liegt; `usePlaceNames()` tut dasselbe fuer die
  // Ortsnamen-Scheibe, die der PlaceNamesLoader der AppShell holt.
  // Die Scheibe kommt als SCHNAPPSCHUSS des Speichers, nicht als Aufruf im Renderkoerper: so
  // sieht der React-Compiler die Abhaengigkeit, und es gibt nichts zu memoisieren (die
  // Begruendung steht an `useTravelDestinationsSlice`). `usePlaceNames()` daneben weckt die
  // Komponente, wenn die Ortsnamen-Scheibe eintrifft — `localizedCity` wird unten im JSX
  // direkt aufgerufen.
  const lists = useTravelDestinationsSlice(code)?.lists;
  usePlaceNames();

  // Solange die Scheibe unterwegs ist, bleibt jede Liste leer. Sichtbar ist das kaum: die
  // Karten entstehen ohnehin erst mit den Kurzberichten aus /api/briefs, und DIE haengen an
  // dieser Liste — es gibt also keinen Zustand, in dem vorher schon etwas dastand.
  //
  // Ein fehlgeschlagener Abruf (offline, 404) muss die Skeletons aber BEENDEN, sonst laedt die
  // Seite ewig: vorher lag die Liste im Buendel und ein Fehlschlag konnte nur /api/briefs
  // treffen, was in „keine Ergebnisse" endete. Dieselbe Auskunft gibt es jetzt hier.
  //
  // Gespeichert wird die SPRACHE, die fehlschlug, nicht ein blankes `true`: wechselt der
  // Besucher die Sprache, passt der Schluessel nicht mehr und der Zustand verfaellt beim
  // Rendern — ohne einen Effekt, der Zustand aus Zustand nachzieht (genau das lehnt die
  // react-hooks-Regel `set-state-in-effect` ab, und zu Recht; dieselbe Loesung wie bei `seite`
  // weiter unten).
  const [destsFailed, setDestsFailed] = useState("");
  const destsBase = code.split("-")[0];
  const destsReady = lists !== undefined || destsFailed === destsBase;
  useEffect(() => {
    const base = code.split("-")[0];
    if (!base || hasTravelDestinations(base)) return;
    let alive = true;
    // `?v=` = die App-Version, aus demselben Grund wie bei /api/i18n und /api/place-names: die
    // Route antwortet `immutable, max-age=86400` auf einer URL, die sich zwischen zwei
    // Auslieferungen nicht aendert, und ein Browser behielte sonst die Scheibe von gestern.
    fetch(`/api/travel-destinations/${encodeURIComponent(base)}?v=${APP_VERSION}`)
      .then((r) => (r.ok ? (r.json() as Promise<TravelDestinationsSlice>) : Promise.reject(r.status)))
      .then((s) => {
        if (alive) installTravelDestinations(s);
      })
      .catch(() => {
        // offline / 404 -> „keine Ergebnisse", dieselbe Auskunft wie bei einem
        // fehlgeschlagenen /api/briefs. Nicht endlos Skeletons.
        if (alive) setDestsFailed(base);
      });
    return () => {
      alive = false;
    };
  }, [code]);

  // Category order is reshuffled on every page open / refresh so the chip row
  // reads differently each visit. Client-only (after mount) so SSR and the first
  // paint stay deterministic — no hydration mismatch; `null` is the stable SSR
  // order. Die beiden ersten Kacheln — „Beste Staedte heute" und „In der Naehe" —
  // stehen fest; gemischt wird nur, was darunter kommt.
  const [catShuffle, setCatShuffle] = useState<number[] | null>(null);
  // Never fetch for the San-Francisco placeholder — wait for the real place.
  const deferred = useLocationGate(place.latitude, place.longitude);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const idx = MISCH_CATS.map((_, i) => i);
      for (let i = idx.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [idx[i], idx[j]] = [idx[j], idx[i]];
      }
      setCatShuffle(idx);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  // "Nearby" tab — the closest real places to the current location (worldwide,
  // via nearbyCandidates + sliceNearby), re-ranked below by weather. Its only control is the
  // distance picker: a smaller radius narrows the list, but if nothing falls
  // inside the radius the source relaxes to the nearest few so a user in a remote
  // spot still sees their surroundings. Recomputed when location or radius change.
  const radii = units === "imperial" ? NEARBY_RADII_MI : NEARBY_RADII_KM;
  const toKm = (v: number) => (units === "imperial" ? Math.round(v * 1.609344) : v);
  const nearbyKm = toKm(radii[radiusIdx]);
  // Lower bound = the PREVIOUS step, so each distance chip is a ring (50→0–50,
  // 100→50–100, …) that reveals different cities at that range rather than
  // repeating the nearest set every time the radius grows.
  const nearbyMinKm = radiusIdx > 0 ? toKm(radii[radiusIdx - 1]) : 0;
  // The costly worldwide distance scan runs SERVER-SIDE (/api/travel/nearby) so the
  // multi-MB WORLD_CITIES dataset never enters this client bundle. It depends ONLY on
  // location, so we fetch the distance-sorted candidate list once per place; switching
  // the radius is then a cheap client-side filter (sliceNearby), not a re-scan. `null`
  // = not loaded yet (drives the skeleton on the Nearby tab); [] = loaded but empty.
  const [nearbyCands, setNearbyCands] = useState<NearbyCandidate[] | null>(null);
  useEffect(() => {
    if (deferred) return;
    const frame = requestAnimationFrame(() => setNearbyCands(null));
    const ctrl = new AbortController();
    fetchNearbyCandidates(place.latitude, place.longitude, ctrl.signal)
      .then((c) => setNearbyCands(c))
      .catch(() => {
        /* aborted (location changed) or offline — keep prior list */
      });
    return () => {
      cancelAnimationFrame(frame);
      ctrl.abort();
    };
  }, [deferred, place.latitude, place.longitude]);
  const nearbyList = useMemo(
    () => sliceNearby(nearbyCands ?? [], nearbyKm, { minKm: nearbyMinKm }),
    [nearbyCands, nearbyKm, nearbyMinKm],
  );
  const nearbyCat: CatDef = { key: "nearby", labelKey: "travel.nearby", icon: MapPin, list: nearbyList, score: comfortScoreWith };

  // Current calendar month (1–12), read INSIDE the component (never at module
  // top-level — that would freeze it at build time and break SSR/hydration).
  // Starts null so the server render and the first client render agree (Ski tab
  // hidden), then the effect fills it on the client and the season gate engages.
  const [month, setMonth] = useState<number | null>(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setMonth(new Date().getMonth() + 1));
    return () => cancelAnimationFrame(frame);
  }, []);

  // SKI SEASON GATING. The viewer is assumed Northern-hemisphere, so in the
  // Northern winter (Nov–Apr) we show Northern resorts; in the Southern winter
  // (Jun–Oct) we show Southern resorts; in the shoulder window (May, and the gap
  // between the two seasons) the Ski tab is hidden entirely — ranking off-season
  // resorts that all score ~0 is just noise. Season windows are documented in
  // skiSeasonActive (travel.ts): N ~Nov–Apr, S ~Jun–Oct.
  const skiHemisphere: "N" | "S" | null =
    month == null
      ? null
      : skiSeasonActive(month, 1) // Northern winter active?
        ? "N"
        : skiSeasonActive(month, -1) // Southern winter active?
          ? "S"
          : null;
  const ski = lists?.ski ?? LEER;
  const skiList =
    skiHemisphere === "N"
      ? ski.filter((d) => d.lat >= 0)
      : skiHemisphere === "S"
        ? ski.filter((d) => d.lat < 0)
        : [];

  // Die Liste aus der Scheibe in eine Kategoriedefinition einsetzen. Ohne Scheibe bleibt sie
  // leer — dasselbe, was die Modulkonstanten vor dem ersten /api/briefs auch waren.
  const mitListen = (c: CatDef): CatDef => (c.source ? { ...c, list: lists?.[c.source] ?? LEER } : c);

  // Visible categories: the Ski tab is only present when it is ski season for the
  // displayed hemisphere, and then carries only that hemisphere's resorts.
  const orderedCATS = catShuffle ? catShuffle.map((i) => MISCH_CATS[i]) : MISCH_CATS;
  const cats: CatDef[] = [
    mitListen(KOPF_CAT),
    mitListen(ZWEITE_CAT),
    mitListen(DRITTE_CAT),
    ...orderedCATS.flatMap((c) => {
      if (c.key !== "ski") return [mitListen(c)];
      return skiHemisphere ? [{ ...c, list: skiList }] : [];
    }),
    // Zuletzt und fest: „In der Naehe". Er haengt als einziger Reiter am Standort und am
    // Umkreisregler darunter — im Mischtopf waere er mal der vierte und mal der zwoelfte, und
    // gesucht wird er gezielt.
    nearbyCat,
  ];

  // If Ski was the selected tab when it becomes unavailable (off-season or before
  // the month is known on the client), fall back to "cities".
  useEffect(() => {
    if (cat !== "ski" || skiHemisphere) return;
    const frame = requestAnimationFrame(() => setCat("cities"));
    return () => cancelAnimationFrame(frame);
  }, [cat, skiHemisphere]);

  const active = cats.find((c) => c.key === cat) ?? cats[0];

  // Der WM-Jahreswaehler ist mit seiner Kategorie weggefallen — er war der einzige
  // Unterfilter, der den Regionsfilter verdraengt hat.
  const isNearby = active.key === "nearby";
  const showRegion = !isNearby;

  // Region sub-filter (continent / Arab-world overlay) for every category except
  // Nearby. Counts come from the STATIC catalogue so each pill
  // advertises how many destinations it would surface; a region with 0 is shown
  // but disabled. If the active category has none in the selected region (e.g.
  // switching to Africa while "Americas" is picked) we fall back to Worldwide for
  // display without discarding the selection — it re-applies on a matching tab.
  // Plain computed (cheap: ≤7 regions × the active list). A manual useMemo is
  // rejected here by the react-hooks v6 (React-Compiler) lint's
  // preserve-manual-memoization rule, so we keep it inline.
  const regionCounts = {} as Record<TravelRegion, number>;
  for (const r of REGIONS) regionCounts[r.key] = active.list.filter((d) => inRegion(d.countryCode, r.key)).length;
  const effectiveRegion: TravelRegion =
    showRegion && region !== "worldwide" && regionCounts[region] === 0 ? "worldwide" : region;

  const list =
    showRegion && effectiveRegion !== "worldwide"
      ? active.list.filter((d) => inRegion(d.countryCode, effectiveRegion))
      : active.list;
  const { data, loading: briefsLoading } = useDestinationBriefs(list);
  // Solange die Ziel-Scheibe unterwegs ist, stehen die Skeletons — nicht „keine Ergebnisse".
  // `useDestinationBriefs` meldet fuer eine leere Liste sofort `loading: false` (es gibt nichts
  // zu holen), und das waere hier die falsche Auskunft: es ist noch nicht entschieden.
  const loading = briefsLoading || !destsReady;

  // Category tabs — the shared Segmented control owns the roving-tabindex +
  // arrow/Home/End keyboard a11y (added by hand in iteration 7) and the tablist
  // wiring to the panel below.
  const tabItems = cats.map((c) => ({ key: c.key, label: t(c.labelKey), icon: c.icon, iconClassName: CAT_ICON_CLASS[c.key] }));
  // Ausgeblendet wird per CSS, nicht durch Weglassen: der Server kennt die Fensterbreite nicht,
  // und eine Entscheidung nach dem Mounten haette die Leiste bei jedem Aufruf von sieben Zeilen
  // auf eine zusammenfallen lassen — mitten ueber der Liste, die darunter steht.
  // Der GEWAEHLTE Reiter bleibt immer sichtbar; ihn zu verstecken waere die eine Kachel, die
  // niemand verlieren darf.
  const versteckt: Partial<Record<Cat, string>> = {};
  if (!alleKategorien) {
    cats.forEach((c, i) => {
      if (i >= KLEIN_SICHTBAR && c.key !== cat) versteckt[c.key] = "max-sm:hidden";
    });
  }

  // Rank: score every brief, optionally keep only those matching the category
  // filter (Warnings → only warned cities), sort by the category metric, and cap
  // to `limit` for the broad dynamic pools (Hottest/Coldest/Warnings).
  const ranked = (() => {
    let rows = data.map((d) => ({ ...d, result: active.score(d.brief) }));
    if (active.filter) rows = rows.filter((r) => active.filter!(r.brief));
    rows.sort((a, b) =>
      active.sortKey ? active.sortKey(b.brief) - active.sortKey(a.brief) : b.result.score - a.result.score,
    );
    if (active.limit) rows = rows.slice(0, active.limit);
    return rows;
  })();

  // KEINE ZUSAMMENFASSUNGSZEILE MEHR. Sie stand ueber jeder Rangliste und nannte vier Werte:
  // wie viele Orte gerankt wurden, ihren Mittelwert, den waermsten und den kaeltesten. Drei
  // davon beantworten keine Frage, die jemand an eine Reiseansicht stellt — 119 und Ø 65 sind
  // Zahlen ueber die LISTE, nicht ueber ein Reiseziel —, und der waermste Ort steht ohnehin
  // meist als erste Karte darunter. Sie kostete eine Karte Hoehe direkt ueber dem, worauf es
  // ankommt.
  const listenSchluessel = `${cat}|${region}|${radiusIdx}`;
  const gezeigt = seite.schluessel === listenSchluessel ? Math.max(seite.n, schritt) : schritt;
  const sichtbareRanked = ranked.slice(0, gezeigt);


  return (
    <div>
      {/* All categories wrap across as many rows as needed, so every category is
          visible at a glance without horizontal scrolling (Segmented without `scroll`
          uses flex-wrap). */}
      <div className="mb-4">
        <Segmented
          items={tabItems}
          value={active.key}
          onChange={setCat}
          ariaLabel={t("travel.categories")}
          variant="pills"
          idBase="travel-tab"
          controls="travel-tabpanel"
          itemClassName={versteckt}
        />
        {/* Nur auf kleinen Ansichten: ueber dieser Kante stehen ohnehin alle Reiter. */}
        <DisclosureButton
          open={alleKategorien}
          onToggle={() => setAlleKategorien((v) => !v)}
          labelMore={t("nav.more")}
          labelLess={showLessLabel(code)}
          className="mt-2 sm:hidden"
        />
      </div>

      {showRegion && (
        <div className="-mt-1 mb-4 flex flex-wrap gap-1.5" role="group" aria-label={t("travel.region")}>
          {REGIONS.map((r) => {
            const n = regionCounts[r.key];
            const selected = effectiveRegion === r.key;
            // `destsReady &&`: ohne die Scheibe sind ALLE Zaehler 0, und eine Leiste, in der
            // fuer einen Augenblick jede Region gesperrt ist, waere eine falsche Auskunft.
            const disabled = destsReady && n === 0;
            return (
              <button
                key={r.key}
                type="button"
                disabled={disabled}
                onClick={() => setRegion(r.key)}
                aria-pressed={selected}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 ${
                  selected
                    ? "bg-brand/20 text-brand ring-1 ring-brand/40"
                    : disabled
                      ? "cursor-not-allowed bg-veil text-ink-dim"
                      : "bg-veil text-ink-soft hover:bg-veil hover:text-ink"
                }`}
              >
                {t(r.labelKey)}
                {/* Die gewaehlte Pille traegt schon `bg-brand/20`; ein zweites `bg-brand/25`
                    DARAUF ergab zusammengerechnet rgb(147,182,206) unter der Markenfarbe
                    rgb(10,90,140) — 3,45:1 bei 10 px, und damit der einzige Kontrastverstoss
                    unter 2.745 gemessenen Paaren der Hauptansichten (WCAG 2.2 SC 1.4.3 verlangt
                    4,5:1). Auf der gewaehlten Pille grenzt jetzt ein Ring die Zahl ab, statt sie
                    ein zweites Mal zu uebertuenchen; sie steht damit auf demselben Grund wie die
                    Beschriftung daneben, die den Wert schon haelt. */}
                {/* Die ZAHL erst, wenn die Ziel-Scheibe da ist. Vorher waere sie eine falsche
                    0 — und mit der Scheibe hat sich auch das ausgelieferte HTML geaendert: die
                    Zaehler standen dort als 119/46/22/… (live gemessen 12.10.2026), weil die
                    Listen Modulkonstanten waren. Eine HYDRATIONSABWEICHUNG ist das nicht:
                    `useSyncExternalStore` gibt serverseitig und im ersten Client-Render
                    denselben leeren Stand, der Span fehlt also auf beiden Seiten. */}
                {destsReady && (
                  <span className={`tnum rounded-full px-1.5 text-[10px] ${selected ? "ring-1 ring-brand/40" : "bg-veil"}`}>
                    {fmtNum(n, tag)}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {isNearby && (
        <div className="-mt-1 mb-4 flex flex-wrap gap-1.5" role="group" aria-label={t("travel.distance")}>
          {(units === "imperial" ? NEARBY_RADII_MI : NEARBY_RADII_KM).map((val, idx) => {
            const selected = idx === radiusIdx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setRadiusIdx(idx)}
                aria-pressed={selected}
                className={`tnum rounded-full px-2.5 py-1 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 ${
                  selected
                    ? "bg-brand/20 text-brand ring-1 ring-brand/40"
                    : "bg-veil text-ink-soft hover:bg-veil hover:text-ink"
                }`}
              >
                {fmtNum(val, tag)} {units === "imperial" ? "mi" : "km"}
              </button>
            );
          })}
        </div>
      )}

      <div
        id="travel-tabpanel"
        role="tabpanel"
        aria-labelledby={`travel-tab-${active.key}`}
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        {(loading || (isNearby && nearbyCands === null)) && ranked.length === 0 ? (
          Array.from({ length: 9 }).map((_, i) => <Skeleton key={i} className="h-44 rounded-3xl glass" />)
        ) : ranked.length === 0 ? (
          <div className="col-span-full grid place-items-center py-12 text-center text-sm text-ink-dim">
            {t(active.warnBadge ? "travel.noWarnings" : "travel.noResults")}
          </div>
        ) : (
          sichtbareRanked.map((r, i) => {
              const sl = scoreLabel(r.result.score);
              const rank = i + 1;
              const rationale = r.result.factors.map((f) => t(f)).join(" · ");
              const warn = briefWarning(r.brief);
              const warnColor = warn && warn.sev >= 2 ? ACCENTS.bad : ACCENTS.mod;
              const gp = geoFrom(r.dest, r.brief.timezone);
              const fav = isFavorite(gp.id);
              return (
                <motion.div
                  key={r.dest.name}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.03, 0.3) }}
                  onPointerMove={onCardMove}
                  className="group relative flex h-full flex-col overflow-hidden rounded-3xl glass transition-[box-shadow,border-color] duration-300"
                >
                  <CardEdge variant="spotlight" color={sl.color} />
                  <a
                    href={`${linkPrefix}/best-time-to-visit/${slugify(r.dest.name)}`}
                    onClick={(e) => {
                      // Plain left-click keeps the SPA behaviour (load on the home dashboard);
                      // modified clicks / middle-click fall through to the real href.
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      setPlace(gp);
                      router.push("/");
                    }}
                    // p-4 on phones: with 119 destinations each card was nearly a screen tall there
                    // (live, 12.09.2026) — one card per swipe. Tighter padding, a smaller temperature
                    // and icon below sm; the desktop grid is unchanged.
                    className="flex w-full flex-1 cursor-pointer flex-col p-4 text-start sm:p-5"
                  >
                  {/* pe-8 reserves the top-right corner for the absolute favourite
                      star so the name/badges never slide under it. */}
                  <div className="flex items-start gap-3 pe-8">
                    {/* Explicit rank in the live ranking (1 = best for this tab's
                        criterion) — the leaderboard position, paired with the
                        Top-pick badge on #1. Tinted by the card's score colour. */}
                    <RankBadge rank={rank} className="mt-0.5" label={`${RANK_WORD[code] ?? RANK_WORD.en} ${rank}`} />
                    <Flag code={r.dest.countryCode} className="mt-0.5 shrink-0 text-2xl" />
                    <div className="min-w-0 flex-1">
                      {/* Full city name — wraps instead of truncating so even long
                          district names ("Paris 19 Buttes-Chaumont") read in full. */}
                      <span className="block font-semibold leading-snug text-ink [overflow-wrap:anywhere]">
                        {localizedCity(r.dest.name, code, r.dest.countryCode)}
                      </span>
                      {/* Status badges (Top pick / Warning) on their own wrapping row
                          — never overlapping the name or the corner star. The Warning
                          badge is hidden on the Warnings tab (the severity badge says it). */}
                      {(i === 0 || (warn && !active.warnBadge)) && (
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          {i === 0 && (
                            <span className="inline-flex items-center rounded-full bg-good/15 px-2 py-0.5 text-[10px] font-semibold text-good">
                              {t("travel.topPick")}
                            </span>
                          )}
                          {warn && !active.warnBadge && (
                            <Tip
                              label={`${t(warn.sev >= 2 ? "warn.critical" : "warn.moderate")} · ${
                                warn.reason === "storm"
                                  ? localizedCondition(r.brief.weatherCode, code)
                                  : warn.reason === "wind"
                                    ? `${fmtSpeed(r.brief.windSpeed, units, tag)} ${speedUnit(units, tag)}`
                                    : warn.reason === "heat"
                                      ? fmtTemp(r.brief.tempMax, units, true, tag)
                                      : warn.reason === "cold"
                                        ? fmtTemp(r.brief.apparentTemperature, units, true, tag)
                                        : fmtPercent(r.brief.precipProbMax, tag)
                              }`}
                            >
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${warn.sev >= 2 ? "weathervio-alarm" : ""}`}
                                style={{ background: `${tint(warnColor, 13)}`, color: warnColor }}
                              >
                                <AlertTriangle className="size-3" aria-hidden="true" /> {t("travel.warning")}
                              </span>
                            </Tip>
                          )}
                        </div>
                      )}
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-ink-dim">
                        <span className="[overflow-wrap:anywhere]">{localizedCountry(r.dest.countryCode, code, r.dest.country)}</span>
                        <span className="text-ink-dim">·</span>
                        <Clock className="size-3 shrink-0" aria-hidden="true" />
                        <LocalClock timezone={r.brief.timezone} tag={tag} />
                      </div>
                    </div>
                  </div>

                  {/* The temp + score + footer block is pinned to the card bottom (mt-auto)
                      so it aligns across every card regardless of how tall the header grew
                      (Top-pick / Warning badges, or a wrapped 2-line city name). */}
                  <div className="mt-auto flex items-end justify-between pt-3 sm:pt-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <AnimatedWeatherIcon code={r.brief.weatherCode} isDay={r.brief.isDay} temp={r.brief.temperature} windSpeed={r.brief.windSpeed} label={localizedCondition(r.brief.weatherCode, code)} className="size-8 sm:size-10" />
                        <span className={hotCls("text-3xl font-light text-ink sm:text-4xl", r.brief.temperature)} style={hotStyle(r.brief.temperature)}>{fmtTemp(r.brief.temperature, units, true, tag)}</span>
                      </div>
                      <div className="mt-1 text-xs text-ink-soft">
                        {localizedCondition(r.brief.weatherCode, code)} · {fmtTemp(r.brief.tempMin, units, true, tag)}/{fmtTemp(r.brief.tempMax, units, true, tag)}
                      </div>
                      {/* Die gefuehlte Temperatur floss laengst in die Bewertung ein, stand aber
                          nirgends: 32 Grad in Dubai und 32 in Madrid sind fuer eine Reise zwei
                          verschiedene Tage. Nur wenn sie sich um mindestens 2 K unterscheidet -
                          sonst ist es dieselbe Zahl zweimal. */}
                      {Math.abs(r.brief.apparentTemperature - r.brief.temperature) >= 2 && (
                        <div className="mt-0.5 text-[11px] text-ink-dim">
                          {t("lbl.feelsLike")} {fmtTemp(r.brief.apparentTemperature, units, true, tag)}
                        </div>
                      )}
                      {rationale && (
                        <div className="mt-0.5 text-[11px] text-ink-dim">{rationale}</div>
                      )}
                    </div>
                    {/* Right-hand rating badge. Comfort score by default; on the
                        Hottest/Coldest tabs it shows a temperature rating (matching
                        the live-temperature sort), and on Warnings the severity. */}
                    <div className="text-end">
                      {active.tempBadge ? (
                        // The temperature is already the hero on the left, so the
                        // Hottest/Coldest badge shows only its rating word — no
                        // duplicate number.
                        <div className="text-lg font-semibold" style={{ color: tempInk(r.brief.temperature) }}>
                          {t(tempBadgeKey(r.brief.temperature, active.key))}
                        </div>
                      ) : active.warnBadge && warn ? (
                        <>
                          <div className={`flex items-center justify-end gap-1 text-base font-semibold ${warn.sev >= 2 ? "weathervio-alarm" : ""}`} style={{ color: warnColor }}>
                            <AlertTriangle className="size-4" aria-hidden="true" />
                            {t(warn.sev >= 2 ? "warn.critical" : "warn.moderate")}
                          </div>
                          <div className="text-xs" style={{ color: warnColor }}>{t("travel.warning")}</div>
                        </>
                      ) : (
                        // Comfort score as a radial gauge — the same ring language as
                        // the overview page's metric gauges (value centred, score colour).
                        <div className="flex flex-col items-end gap-1.5">
                          <span className="relative grid place-items-center">
                            <RingGauge value={r.result.score} max={100} color={sl.color} size={60} />
                            {/* Digit-adaptive size so a 3-digit "100" keeps breathing room
                                inside the ring while 2-digit scores stay bold + prominent. */}
                            <span
                              className={`absolute font-bold tabular-nums tracking-tight ${r.result.score >= 100 ? "text-[15px]" : "text-lg"}`}
                              style={{ color: sl.color }}
                            >
                              {fmtNum(r.result.score, tag)}
                            </span>
                          </span>
                          <div className="text-[11px] font-medium tracking-wide" style={{ color: sl.color }}>{t(sl.label)}</div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-3 border-t border-white/[0.05] pt-3 text-xs text-ink-dim">
                    <span className="flex shrink-0 items-center gap-1 whitespace-nowrap"><Umbrella className="size-3" />{fmtNum(r.brief.precipProbMax, tag)}%</span>
                    <span className="flex shrink-0 items-center gap-1 whitespace-nowrap"><Wind className="size-3" />{fmtSpeed(r.brief.windSpeed, units, tag)} {speedUnit(units, tag)}</span>
                    {/* uvIndexMax wurde fuer jedes Ziel geholt und nie gezeigt - fuer eine Reise
                        ist er die Auskunft, die man am Zielort zuerst braucht. Erst ab 3: darunter
                        ist keine Vorsicht noetig, und eine "UV 1"-Zeile waere Fuellmaterial. */}
                    {r.brief.uvIndexMax >= 3 && (
                      <Tip label={`${t("nav.uv")} · ${uvBand(r.brief.uvIndexMax, code).label}`}>
                        <span className="flex shrink-0 items-center gap-1 whitespace-nowrap font-semibold" style={{ color: uvBand(r.brief.uvIndexMax, code).color }}>
                          <Sun className="size-3" aria-hidden="true" />UV {fmtNum(Math.round(r.brief.uvIndexMax), tag)}
                        </span>
                      </Tip>
                    )}
                    {/* Schon lokalisiert: die Scheibe von /api/travel-destinations/<lang> traegt
                        die Schlagzeile in der aktiven Sprache (zuvor `localizedBlurb(…, code)`
                        gegen ein 33-sprachiges Woerterbuch im Buendel). */}
                    {r.dest.blurb && <span className="ms-auto min-w-0 truncate italic">{r.dest.blurb}</span>}
                  </div>
                  </a>

                  {/* Favorite star — sibling of the navigation link (not nested inside
                      the anchor), stops propagation so starring never navigates. The
                      header reserves its corner (pe-8) so it never overlaps text.
                      The Top-pick badge now lives in-flow under the name. */}
                  <FavoriteStar
                    active={fav}
                    label={fav ? t("act.removeFavorite") : t("act.addFavorite")}
                    onToggle={(e) => {
                      e.stopPropagation();
                      toggleFavorite(gp);
                    }}
                    className="absolute end-3 top-3 size-8"
                  />
                </motion.div>
              );
            })
        )}
      </div>
      {/* Zwei Reihen je Klick, solange noch welche da sind. `open` ist hier immer false: der
          Knopf laedt nach, er klappt nichts zu — die Liste hat keinen Endzustand, den man
          wieder einklappen wuerde. */}
      {ranked.length > sichtbareRanked.length && (
        <DisclosureButton
          open={false}
          onToggle={() => setSeite({ schluessel: listenSchluessel, n: gezeigt + schritt })}
          labelMore={t("nav.more")}
          labelLess={showLessLabel(code)}
          count={fmtNum(Math.min(schritt, ranked.length - sichtbareRanked.length), tag)}
          className="mt-4"
        />
      )}
    </div>
  );
}
