// Per-summit page body for /mountains/<slug> and its /<lang>/ twins. Server component, ISR.
// Unlike the city-based /mountain-weather view, this is anchored to a NAMED peak from the
// curated dataset (mountains-data.ts) and references every reading to the summit's real height
// (summit-server.ts). It renders the tiered detail the user asked for: Stufe-1 fields for every
// mountain, plus the precise activity SCORES (hiking, climbing, trail-running, ski, powder,
// photography, stargazing) each with a best window, a hazard index, an altitude profile, a
// multi-day outlook and sun/moon astronomy. All copy localised via ps("…","summit.*").
import { ViewTitle } from "@/components/shell/ViewTitle";
import { dtf } from "@/lib/intl-cache";
import Link from "next/link";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { ViewHero } from "@/components/seo/ViewHero";
import { countryName } from "@/lib/seo/place-format";
import { localizedCountry } from "@/lib/place-i18n";
import { rangePhraseIn, localizedRangeName } from "@/lib/seo/range-locatives";
import { getSummitCached } from "@/lib/seo/summit-cached";
import { hasSummitData } from "@/lib/seo/data-quality";
import { compass, fmtNum, fmtTemp, speedUnit } from "@/lib/units";
import { ACCENTS, tint } from "@/lib/colors";
import { HoverTip } from "@/components/ui/chart-tooltip";
import { ScrubOverlay } from "@/components/ui/ScrubOverlay";
import { trailLd, webPageLd, datasetLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { dsVars } from "@/lib/seo/dataset-variables";
import { FaqList } from "@/components/seo/FaqList";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { BCP47, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import { dayColumnLabel } from "@/lib/day-column";
import { SITE_URL } from "@/lib/site";
import { scoreAllActivities, peakHazard, hazardHour, interpToAltitude, type ActivityKey, type ActivityScore } from "@/lib/mountain-scores";
import { SummitProfile, type ProfileStage } from "@/components/seo/SummitProfile";
import { nearbyMountains, mountainsByCountry, mountainsByRange, mountainsByContinentGroups } from "@/lib/seo/mountains";
import { localizedMountainName, localizedMountainBlurb } from "@/lib/seo/mountains-l10n";
import { mountainDescOverride } from "@/lib/seo/mountain-desc-overrides";
import { summitContext } from "@/lib/seo/summit-context";
import { MountainSuggestions, type SuggestCard, type SuggestItem, type ContinentGroup } from "@/components/seo/MountainSuggestions";
import type { Mountain } from "@/lib/mountains-data";
import { numRange, labelSep } from "@/lib/i18n-punctuation";
import { altitudeLadder, windAloftColor, tempAtAltitude, snowColor, summitTempColor, FROST, TEMP_SCALE_C, WIND_CUTS } from "@/lib/seo/mountain-bands";
import { getBriefsSparse } from "@/lib/forecast-server";

const ACTIVITY_ORDER: ActivityKey[] = ["hiking", "climbing", "trailRunning", "skiing", "powder", "photography", "stargazing"];

// Continent → the summit.continent.* i18n key suffix (matches the hub).
const CONTINENT_KEY: Record<string, string> = {
  Europe: "europe", Asia: "asia", "North America": "northAmerica", "South America": "southAmerica",
  Africa: "africa", Oceania: "oceania", Antarctica: "antarctica",
};

/**
 * Band → Farbe, 0 schlecht bis 4 ausgezeichnet — ueber die HAUSRAMPE.
 *
 * Vorher feste Hex-Werte (#9aa4b2, #e07a3e, #d9a441, #3fa7c4, #3fbf6f). Gemessen am
 * 04.10.2026 auf /mountains/matterhorn im HELLEN Thema trugen die Bandwoerter damit 2,29:1
 * ("Excellent"), 2,45:1 ("Poor") und 2,71:1 ("Good") bei 11 px — jedes von ihnen unter der
 * Schwelle, und das waren dieselben Farben, die auch die Ursachenzeile und der Messbalken
 * nehmen. `ACCENTS` zeigt auf Token, die je Thema eigens gesetzt und in
 * src/test/contrast-light.test.ts eingeratscht sind; die Rampe schlecht→rot bis
 * ausgezeichnet→gruen ist ausserdem die, mit der die uebrige App Guete faerbt.
 */
const BAND_COLOR = [ACCENTS.bad, ACCENTS.warn, ACCENTS.mod, ACCENTS.teal, ACCENTS.good] as const;
/**
 * Farbe des Gefahrenindex — ueber die THEME-MARKEN, nicht ueber feste Hex-Werte.
 *
 * Vorher standen hier `#e0483e`, `#e07a3e`, `#d9a441`, `#3fbf6f`. Gemessen am 04.10.2026 auf
 * /ar/mountains/mont-blanc im DUNKELMODUS: das rote `#e0483e` erreichte auf dem getoenten
 * Streifen 4,08:1 — unter der Schwelle von 4,5 fuer 11-px- und 16-px-Text, und zwar genau an
 * der Zahl und dem Treiberwort, also an den beiden Stellen, die der Streifen ueberhaupt hat.
 * Die Marken `--color-bad` und Geschwister sind je Theme eigens gesetzt (hell #bb2e43, dunkel
 * #ff5d6c) und loesen das, ohne eine zweite Palette zu pflegen.
 */
function hazardColor(index: number): string {
  if (index >= 70) return ACCENTS.bad;
  if (index >= 45) return ACCENTS.warn;
  if (index >= 25) return ACCENTS.mod;
  return ACCENTS.good;
}

export async function MountainPage({ mountain: mt, lang }: { mountain: Mountain; lang: PageLang }) {
  const bcp = BCP47[lang];
  const prefix = lang === "en" ? "" : `/${lang}`;
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, `summit.${k}`, vars);
  const n = (v: number | null | undefined, digits = 0) => (v == null ? "—" : fmtNum(v, bcp, { maximumFractionDigits: digits }));
  /**
   * Eine Hoehe in Metern — MIT Tausendertrennung.
   *
   * `fmtNum` hat `useGrouping` standardmaessig AUS. Die Seite schrieb deshalb "4806 m" in der
   * Kennzeile, der Hoehenleiter, dem Querschnitt und den Nachbarkarten, waehrend der
   * Fliesstext zwei Zeilen darueber "4.806 m" schrieb (summit-context formatiert ueber
   * latinNumber, und das gruppiert). Gemessen am 04.10.2026 auf /de/mountains/mont-blanc UND
   * auf der englischen Fassung: viermal die eine Schreibweise, viermal die andere, auf
   * derselben Seite.
   */
  const m = (v: number | null | undefined) => (v == null ? "—" : `${fmtNum(v, bcp, { maximumFractionDigits: 0, useGrouping: true })} m`);
  const wd = (date: string) => dtf(bcp, { weekday: "short" }).format(new Date(`${date}T12:00:00`));
  // Der AUSGESCHRIEBENE Tag fuer die nur VORGELESENEN Saetze. `wd` ist die Abkuerzung,
  // weil eine Spalte oder Pille schmal ist — ein sr-only-Absatz hat keine Breite. ICU
  // liefert fuer Japanisch 「木」 und Koreanisch 「목」, je ein einzelnes Zeichen, und eine
  // Vorlesestimme liest das isolierte 木 als „ki": „Baum". Estnisch bekommt den blanken
  // Buchstaben „N", Litauisch „kt". Siehe v1.37.34, wo dasselbe fuer SkiView behoben wurde.
  const spokenDay = (date: string) => dtf(bcp, { weekday: "long" }).format(new Date(`${date}T12:00:00`));
  /**
   * Der Wochentag vor eine Uhrzeit — aber nur, wenn sie nicht heute ist.
   *
   * "Beste Zeit 08:00–20:00" nannte keinen Tag. Der Horizont der Werte ist 36 Stunden und fuer
   * einen Tagessport sind nur Tagstunden zulaessig: wer abends auf die Seite kommt, sieht
   * zwangslaeufig das Fenster von MORGEN, mit derselben Uhrzeit wie heute. Dasselbe galt fuer
   * die Stunde des Gefahrenmaximums.
   */
  const dayPrefix = (dateISO: string): string => (today && dateISO && dateISO !== today.date ? `${wd(dateISO)} ` : "");
  const country = localizedCountry(mt.countryCode, lang, countryName(mt.countryCode));
  const displayName = localizedMountainName(mt.slug, mt.name, lang);
  const displayBlurb = mountainDescOverride(mt.slug, lang, displayName) ?? localizedMountainBlurb(mt.slug, mt.blurb, lang);
  // The range as the page prints it on its own (meta line, summary, "more in …" heading). The JSON-LD
  // keeps the English name beside the Mountain's English `name`.
  const rangeName = mt.range ? localizedRangeName(mt.range, lang) : null;
  // Evergreen paragraph from the peak's own record (relief / prominence / daylight) — the 1,430
  // summits without a hand-written description would otherwise carry no per-peak prose at all.
  const summitPara = summitContext(lang as never, mt, displayName, country);
  const path = `${prefix}/mountains/${mt.slug}`;

  // ── Suggestion pools (mutually exclusive → a peak appears in exactly ONE group; the client
  //    component re-samples each on load for variety). Consumed by specificity so nothing repeats:
  //    same range → same country → geographically nearby → the rest of each continent. ────────────
  const used = new Set<string>([mt.slug]);
  const take = <T extends Mountain>(arr: T[], cap: number): T[] => {
    const out: T[] = [];
    for (const x of arr) {
      if (used.has(x.slug)) continue;
      used.add(x.slug);
      out.push(x);
      if (out.length >= cap) break;
    }
    return out;
  };
  // Country list = PRIMARY country only (a border peak whose primary country is elsewhere must not
  // show under this country's heading, e.g. Canadian peaks under "Highest peaks in United States").
  const rangePool = mt.range ? take(mountainsByRange(mt.range), 18) : [];
  const countryPool = take(mountainsByCountry(mt.countryCode).filter((x) => x.countryCode === mt.countryCode), 18);
  const nearbyPool = take(nearbyMountains(mt.lat, mt.lon, 80, mt.slug).filter((x) => x.km < 4000), 14);

  // Diversify a continent's remaining peaks across COUNTRIES (round-robin, highest-first within each)
  // so a continent list spans many nations instead of one range. Capped — client samples from this.
  const diversifyByCountry = (list: Mountain[], cap: number): Mountain[] => {
    const by = new Map<string, Mountain[]>();
    for (const x of list) {
      const l = by.get(x.countryCode);
      if (l) l.push(x);
      else by.set(x.countryCode, [x]);
    }
    const ccs = [...by.keys()].sort((a, b) => by.get(b)![0].summitM - by.get(a)![0].summitM);
    const out: Mountain[] = [];
    let round = 0;
    let added = true;
    while (out.length < cap && added) {
      added = false;
      for (const cc of ccs) {
        const it = by.get(cc)![round];
        if (it) {
          out.push(it);
          added = true;
          if (out.length >= cap) break;
        }
      }
      round++;
    }
    return out;
  };

  const chip = (x: Mountain): SuggestItem => ({ slug: x.slug, name: localizedMountainName(x.slug, x.name, lang), cc: x.countryCode, meta: m(x.summitM), rank: -x.summitM });
  // EIN gebuendelter Abruf fuer alle Nachbargipfel, Schluessel sind die Koordinaten — also
  // teilen sich die 34 Sprachfassungen derselben Gipfelseite denselben Abruf. Dieselbe Rechnung
  // wie bei den Nachbarstraenden (v1.36.30). Nie fatal: ohne Werte stehen die Karten wie zuvor.
  //
  // Die Zelle statt des Gipfels ist hier KEIN Problem: gemessen am 04.10.2026 an 16 kuratierten
  // Gipfeln liegt die Modellzelle im Mittel 83 m unter dem Gipfel (Maximum 215 m am Matterhorn),
  // weil ein kuratierter Gipfel das bestimmende Gelaende seiner Zelle IST. Das sind 0,5 bis
  // 1,4 K — eine Hoehenkorrektur waere Rauschen.
  const countryChips: SuggestItem[] = countryPool.map(chip);
  const rangeChips: SuggestItem[] = rangePool.map(chip);
  const continentPools: ContinentGroup[] = mountainsByContinentGroups()
    .map((g) => ({ key: CONTINENT_KEY[g.continent] ?? "europe", title: p(`continent.${CONTINENT_KEY[g.continent] ?? "europe"}`), peaks: diversifyByCountry(g.peaks.filter((x) => !used.has(x.slug)), 24) }))
    .filter((g) => g.peaks.length > 0)
    .map((g) => ({ key: g.key, title: g.title, items: g.peaks.map(chip) }));

  const data = await getSummitCached(mt);

  if (!data || !hasSummitData(data)) {
    // ─────────────────────────────────────────────────────────────────────────────────────
    // DER AUSFALLZWEIG WARF ALLES WEG, AUCH WAS GAR NICHT AM WETTER HAENGT.
    //
    // Er bestand aus einer Ueberschrift und dem Satz "voruebergehend nicht verfuegbar". Dabei
    // steht die Haelfte dieser Seite im DATENSATZ und nicht in der Vorhersage: Hoehe,
    // Schartenhoehe, Gebirge, Land, Koordinaten, der handgeschriebene oder aus dem eigenen
    // Datensatz gebildete Absatz, und die Nachbargipfel. Wer waehrend eines Ausfalls kam, sah
    // von einem Viertausender nichts als seinen Namen.
    //
    // Am 04.10.2026 reproduzierbar: Open-Meteo drosselte mit 429, und alle 1.550 Gipfelseiten
    // standen gleichzeitig leer. Die robots-Sperre bleibt (summit-meta.ts setzt noindex, wenn
    // der Abruf ausfaellt) - eine Seite ohne Messwerte soll nicht in den Index. Aber ein
    // Besucher, der schon da ist, bekommt jetzt den Berg.
    // ─────────────────────────────────────────────────────────────────────────────────────
    return (
      <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="space-y-4 pb-6">
        <SetPagePlace name={displayName} countryCode={mt.countryCode} />
        <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
          <Link href={prefix || "/"} className="crumb-link">{ps(lang, "common.weatherForecast")}</Link>
          <span className="mx-1.5">/</span>
          <Link href={`${prefix}/mountains`} className="crumb-link">{p("breadcrumb")}</Link>
          <span className="mx-1.5">/</span>
          <span className="text-ink-soft">{displayName}</span>
        </nav>
        <ViewHero view="summit" title={p("h1", { mountain: displayName })} summary={displayBlurb ?? p("unavailable")} />
        <p className="px-1 text-[13px] text-ink-soft" dir="ltr">
          <span className="tnum font-semibold">{m(mt.summitM)}</span>
          {rangeName ? <> · {rangeName}</> : null} · {country}
          {mt.prominenceM ? <> · {p("prominence")} {m(mt.prominenceM)}</> : null}
          <> · {n(mt.lat, 3)}°, {n(mt.lon, 3)}°</>
        </p>
        {summitPara && <p className="px-1 text-[13px] leading-relaxed text-ink-soft">{summitPara}</p>}
        {displayBlurb && <p role="status" className="px-1 text-[12px] text-ink-dim">{p("unavailable")}</p>}
        <MountainSuggestions
          prefix={prefix}
          regionTitle={p("regionExplore")}
          continentTitle={p("byContinent")}
          nearbyTitle={p("nearby")}
          nearby={nearbyPool.map((x) => ({ slug: x.slug, name: localizedMountainName(x.slug, x.name, lang), cc: x.countryCode, elev: m(x.summitM), dist: `${n(x.km)} km`, rank: x.km }))}
          countryTitle={p("inCountry", { country })}
          country={countryChips}
          rangeTitle={p("inRange", { range: rangeName ?? "" })}
          range={rangeChips}
          continents={continentPools}
          show={{ nearby: 6, country: 8, range: 8, continent: 8 }}
        />
        <p className="px-1 text-[11px] leading-relaxed text-ink-dim">{p("source")}</p>
      </div>
    );
  }

  const now = data.now;
  // Der erste Vorhersagetag in der ORTSZEIT des Gipfels — der Bezugspunkt fuer "heute".
  const today = data.days[0];
  const scores = scoreAllActivities(data.scoreHours, {
    summitM: mt.summitM,
    lat: mt.lat,
    snowDepthCm: now.snowDepthCm,
    recentSnowfallCm: data.recentSnowfallCm,
    moonIllumination: data.moon.illumination,
  });
  // Die Gefahr JETZT und ihre SPITZE sind zwei verschiedene Zahlen, und die Seite zeigte nur
  // die Spitze — ohne zu sagen, dass sie eine ist. Am Mont Blanc stand "Gefahrenindex 100"
  // neben einer Sichtweite von 14,3 km: die 100 gehoerte einer Stunde, die 15 Stunden entfernt
  // lag. Ohne den Zeitpunkt ist das keine Auskunft, sondern ein Widerspruch.
  const hazardNow = data.scoreHours.length ? hazardHour(data.scoreHours[0]) : null;
  const hazard = peakHazard(data.scoreHours);
  const hazardPeakAt = hazard.time.length >= 16 ? `${dayPrefix(hazard.time.slice(0, 10))}${hazard.time.slice(11, 16)}` : null;
  // Die Spitze eigens zu nennen lohnt nur, wenn sie deutlich ueber dem Jetzt liegt — sonst
  // stehen zwei fast gleiche Zahlen nebeneinander und behaupten einen Verlauf, den es nicht gibt.
  const showHazardPeak = hazardNow != null && hazard.index - hazardNow.index >= 10;


  // ── Was der Wochenausblick eigentlich zeigt ───────────────────────────────────────────
  // Die Balkenhoehe misst den SCHNEE, die Zahl ueber dem Balken die Temperatur. Wer die Saeulen
  // ansieht, liest also zwei verschiedene Groessen uebereinander - und die Summe, wegen der man
  // im Winter ueberhaupt herschaut, stand nirgends.
  const freshTotalCm = data.days.reduce((sum, d) => sum + (d.snowfallCm ?? 0), 0);
  // Einmal, nicht je Spalte: `Math.max(...)` stand IM map und lief damit sechzehnmal.
  const maxSnowCm = Math.max(1, ...data.days.map((x) => x.snowfallCm ?? 0));
  const snowDays = data.days.filter((d) => (d.snowfallCm ?? 0) > 0);
  // Nur genannt, wenn sich ein Tag wirklich heraushebt: bei gleichmaessigem Schneefall ueber die
  // ganze Woche ist "der schneereichste Tag" keine Auskunft, sondern eine Zufallsauswahl.
  const snowiestDay = snowDays.length >= 2
    ? (() => {
        const top = snowDays.reduce((a, b) => ((b.snowfallCm ?? 0) > (a.snowfallCm ?? 0) ? b : a));
        return (top.snowfallCm ?? 0) >= freshTotalCm * 0.4 ? top : null;
      })()
    : snowDays[0] ?? null;
  const outlookText = data.days
    .map((d) => `${spokenDay(d.date)}${labelSep(lang)}${d.tMaxC == null ? "—" : `${n(d.tMaxC, 0)} °C`} / ${d.tMinC == null ? "—" : `${n(d.tMinC, 0)} °C`}${(d.snowfallCm ?? 0) > 0 ? `, ${p("snowfall")} ${n(d.snowfallCm, 1)} cm` : ""}${d.gustMaxKmh != null ? `, ${p("gusts")} ${n(d.gustMaxKmh)} ${speedUnit("metric", lang)}` : ""}`)
    .join(". ");

  // Temperature interpolated to any altitude, from the surface (grid) reading + the pressure levels.
  // Used for the curated valley elevation and the mid-station, so the Tal→Gipfel contrast is real
  // even where the coarse model cell already sits near the summit.
  const levelsForInterp = data.levels.map((L) => ({ altM: L.altitudeM, val: L.tempC }));
  // UNTER der Gitterzelle wird nicht mit dem Gradienten der Schicht darueber gerechnet: liegt
  // dort eine Inversion, kam das Tal KAELTER heraus als der Gipfel (Snowdon, Table Mountain).
  // Siehe tempAtAltitude in lib/seo/mountain-bands.ts.
  const tempAt = (alt: number): number | null =>
    tempAtAltitude({ surfaceM: data.gridElevationM, surfaceTempC: now.valleyTempC, levels: levelsForInterp, targetM: alt, interp: interpToAltitude });
  // Dasselbe fuer den Wind — eine gerechnete Zwischenstufe der Hoehenleiter soll keine leere
  // Windspalte tragen, und der Wind auf Hoehe ist genau die Zahl, die am Grat entscheidet.
  const windLevelsForInterp = data.levels.map((L) => ({ altM: L.altitudeM, val: L.windKmh }));
  const windAt = (alt: number): number | null => {
    const v = interpToAltitude(data.gridElevationM ?? alt, null, windLevelsForInterp, alt);
    return v != null ? Math.round(v) : null;
  };
  const valleyAltM = mt.valleyM ?? data.gridElevationM;
  const valleyStageTempC = mt.valleyM != null ? tempAt(mt.valleyM) : now.valleyTempC;

  // Die Hoehenleiter Tal → Gipfel. Sie stand auf dem MODELLGITTER und war damit auf jedem
  // gemessenen Gipfel zwei Zeilen lang, deren untere „Tal" hiess und 9 bis 158 m unter dem
  // Gipfel lag — siehe lib/seo/mountain-bands.ts.
  const ladder = altitudeLadder({
    summitM: mt.summitM,
    summitTempC: now.summitTempC,
    summitWindKmh: now.summitWindKmh,
    summitWindDir: now.windDir,
    valleyM: mt.valleyM,
    gridElevationM: data.gridElevationM,
    gridTempC: now.valleyTempC,
    levels: data.levels,
    tempAt,
    windAt,
  });

  const summary = p("summary", {
    mountain: displayName,
    height: m(mt.summitM),
    range: rangeName ?? country,
    summitTemp: `${n(now.summitTempC, 0)} °C`,
    freezing: m(now.freezingLevelM),
  });

  // Deep, data-driven lead for peaks without a curated blurb: composes 2–3 fact-grounded
  // sentences from the mountain's own figures (height, national-highpoint status, prominence
  // class, valley→summit relief) and closes with a short live-weather line. Localized via the
  // summit.auto.* template keys; used only when there is no override/tagline blurb.
  const autoLead = (() => {
    const parts: string[] = [];
    const prom = mt.prominenceM;
    const relief = mt.valleyM != null ? mt.summitM - mt.valleyM : null;
    // Stable per-slug seed → each summit picks a different sentence variant, but the SAME one on
    // every render (SSR-safe: no Math.random/Date). Distinct salts decorrelate the four beats so
    // neighbouring peaks don't fall into the same rhythm.
    let seed = 5381;
    for (let i = 0; i < mt.slug.length; i++) seed = (Math.imul(seed, 33) ^ mt.slug.charCodeAt(i)) >>> 0;
    const vi = (count: number, salt: number) => ((seed ^ Math.imul(salt, 0x9e3779b1)) >>> 0) % count;
    // Range as a fully localized locative phrase ("in den Anden", "en los Andes", "アンデス山脈で")
    // carrying its own preposition/article/case — so the geography reads native, not as raw English.
    // null where the language has no phrase for this range: the sentence is then left out, rather
    // than printing the English fallback "in the Alaska Range" inside the page's own language.
    const rangePhrase = mt.range ? rangePhraseIn(mt.range, lang) : null;
    if (rangePhrase) parts.push(p(`auto.range.v${vi(5, 2)}`, { mountain: displayName, height: m(mt.summitM), rangePhrase, country }));
    else if (mt.nationalPeak) parts.push(p("auto.baseNat", { mountain: displayName, height: m(mt.summitM), country }));
    else parts.push(p("auto.base", { mountain: displayName, height: m(mt.summitM), country }));
    if (prom != null) {
      if (prom >= 1500) parts.push(p(`auto.promHigh.v${vi(3, 3)}`, { prominence: m(prom) }));
      else if (prom >= 500) parts.push(p(`auto.promMid.v${vi(3, 4)}`, { prominence: m(prom) }));
      else parts.push(p(`auto.promLow.v${vi(3, 5)}`));
    }
    if (relief != null && relief >= 1000 && mt.valleyM != null) parts.push(p(`auto.relief.v${vi(3, 6)}`, { valley: m(mt.valleyM), relief: m(relief) }));
    parts.push(p(`auto.weather.v${vi(3, 7)}`, { summitTemp: `${n(now.summitTempC, 0)} °C`, freezing: m(now.freezingLevelM) }));
    return parts.join(" ");
  })();

  // EIN gebuendelter Abruf fuer alle Nachbargipfel, Schluessel sind die Koordinaten — also
  // teilen sich die 34 Sprachfassungen derselben Gipfelseite denselben Abruf. Dieselbe Rechnung
  // wie bei den Nachbarstraenden (v1.36.30). Nie fatal: ohne Werte stehen die Karten wie zuvor.
  //
  // Die Zelle statt des Gipfels ist hier KEIN Problem: gemessen am 04.10.2026 an 16 kuratierten
  // Gipfeln liegt die Modellzelle im Mittel 83 m unter dem Gipfel (Maximum 215 m am Matterhorn),
  // weil ein kuratierter Gipfel das bestimmende Gelaende seiner Zelle IST. Das sind 0,5 bis
  // 1,4 K — eine Hoehenkorrektur waere Rauschen.
  const nearbyBriefs = nearbyPool.length
    ? await getBriefsSparse(nearbyPool.map((x) => ({ lat: x.lat, lon: x.lon }))).catch(() => [])
    : [];
  const nearbyCards: SuggestCard[] = nearbyPool.map((x, i) => {
    const t = nearbyBriefs[i]?.temperature ?? null;
    return {
      slug: x.slug,
      name: localizedMountainName(x.slug, x.name, lang),
      cc: x.countryCode,
      elev: m(x.summitM),
      dist: `${n(x.km)} km`,
      rank: x.km,
      now: t == null ? null : fmtTemp(t, "metric", true, bcp),
      nowColor: summitTempColor(t),
      nowLabel: p("summitTemp"),
    };
  });
  const updatedIso = new Date().toISOString();

  const faqs = [
    { q: p("faqQ1", { mountain: displayName }), a: p("faqA1", { mountain: displayName, height: m(mt.summitM), summitTemp: `${n(now.summitTempC, 0)} °C`, valleyTemp: `${n(now.valleyTempC, 0)} °C` }) },
    // Die Antwort versprach ein bestes Fenster auch dann, wenn der Tag keines hat — und
    // schrieb bei fehlendem Fenster woertlich "conditions look best around —" in das
    // FAQPage-Markup. Auf einem Viertausender ist das der NORMALFALL, nicht die Ausnahme.
    {
      q: p("faqQ2", { mountain: displayName }),
      a: scores.hiking.best
        ? p("faqA2", { mountain: displayName, score: n(scores.hiking.score), window: `${dayPrefix(scores.hiking.best.startDate)}${numRange(scores.hiking.best.start, scores.hiking.best.end, lang)}` })
        : p("faqA2Poor", { mountain: displayName, score: n(scores.hiking.score) }),
    },
    { q: p("faqQ3"), a: p("faqA3") },
  ];

  const mountainLd = {
    "@context": "https://schema.org",
    "@type": "Mountain",
    name: mt.name,
    ...(displayName !== mt.name ? { alternateName: displayName } : {}),
    ...(mt.range ? { containedInPlace: { "@type": "LandformFeature", name: mt.range } } : {}),
    geo: { "@type": "GeoCoordinates", latitude: mt.lat, longitude: mt.lon, elevation: `${mt.summitM} m` },
    address: { "@type": "PostalAddress", addressCountry: mt.countryCode },
    url: `${SITE_URL}${path}`,
  };
  const ld = jsonLdScript([
    trailLd([
      { name: ps(lang, "common.weatherForecast"), url: prefix || "/" },
      { name: p("breadcrumb"), url: `${prefix}/mountains` },
      { name: displayName, url: path },
    ]),
    mountainLd,
    webPageLd({ path, name: p("h1", { mountain: displayName }), description: p("metaDesc", { mountain: displayName, country, height: `${mt.summitM} m` }), dateModified: updatedIso, inLanguage: bcp }),
    datasetLd({
      name: p("metaTitle", { mountain: displayName }),
      description: p("metaDesc", { mountain: displayName, country, height: `${mt.summitM} m` }),
      path,
      variables: dsVars(lang, ["Summit temperature (°C)", "Summit wind (km/h)", "Freezing-level height (m)", "Snow line (m)", "Hiking score", "Hazard index"]),
      dateModified: updatedIso,
      inLanguage: bcp,
    }),
    faqLd(faqs),
  ]);

  // Was eine Aktivitaetskachel sagt, wenn der Tag nichts hergibt: die URSACHE. Der Wert ist ein
  // Produkt benannter Faktoren, also ist der kleinste davon die Antwort — vorher stand unter
  // einer 5 von 100 nur "schlecht", und daneben ein erfundenes bestes Fenster.
  const limitWord = (s: ActivityScore): string | null => {
    const k = s.limiting?.key;
    if (!k) return null;
    switch (k) {
      case "cold": return p("driver.cold");
      case "heat": return p("driver.heat");
      case "wind": return p("driver.wind");
      case "gust": return p("gusts");
      case "thunder": return p("driver.thunder");
      case "whiteout": return p("driver.whiteout");
      case "snow": return p("driver.snow");
      case "rain": return ps(lang, "nowcast.phase_rain");
      case "cloud": return p("cloud");
      case "humidity": return p("humidity");
      case "moon": return p("moon");
      // Fehlende Schneedecke und fehlender Neuschnee haben kein eigenes Wort im Hausvokabular,
      // und ein geborgtes ("Schneefall") wuerde das Gegenteil behaupten. Das Bandwort traegt es.
      case "snowBase":
      case "freshSnow": return null;
    }
  };

  const ScoreCard = ({ s, lead = false }: { s: ActivityScore; lead?: boolean }) => {
    const color = BAND_COLOR[s.band];
    const window = s.best ? p("bestWindow", { start: `${dayPrefix(s.best.startDate)}${s.best.start}`, end: s.best.end }) : null;
    // DIE URSACHE NUR, WO SIE EINE IST.
    //
    // `limitingFactor` nennt jeden Faktor unter 0,8 — bei einem Wert von 84 ist das ein
    // Nebenbefund, und am 04.10.2026 stand auf der Dachstein-Seite "Klettern 84 ·
    // Ausgezeichnet · whiteout". Drei Kacheln trugen das, und neben einem ausgezeichneten Wert
    // liest sich ein Treiberwort wie eine Warnung. Ab Band 3 ("gut") steht die Ursache
    // deshalb nur noch im Tooltip; sichtbar wird sie, wo der Wert sie erklaert.
    const cause = s.band <= 2 ? limitWord(s) : null;
    const causeForTip = limitWord(s);
    // Die zweite Zeile ist das Fenster, wo es eines gibt. Wo keines ist, sagt das Bandwort
    // darueber schon "schlecht" — dann steht hier die URSACHE, und nur wenn die Seite auch die
    // nicht kennt, der Satz "fuer den naechsten Tag unguenstig". Vorher standen alle drei
    // untereinander: "Poor" / "Poor for the next day" / "extreme cold".
    const second = window ?? cause ?? p("noWindow");
    const third = window && cause ? cause : null;
    return (
      <HoverTip
        className="block"
        /* `HoverTip` setzt `role="img"`, und damit wird der Inhalt der Kachel fuer einen
           Screenreader PRAESENTATIONELL — gelesen wird nur dieses Etikett. Es nannte Wert und
           Band, aber nicht das Fenster und nicht die Ursache: "Wandern: 5/100, schlecht" und
           dann nichts mehr, obwohl daneben "extreme Kaelte" steht. */
        ariaLabel={[`${p(`act.${s.key}`)}${labelSep(lang)}${s.score}/100`, p(`band.${s.band}`), second, third].filter(Boolean).join(" · ")}
        tip={{ label: p(`act.${s.key}`), value: `${s.score}/100 · ${p(`band.${s.band}`)}`, sub: [second, third ?? causeForTip].filter(Boolean).join(" · "), accent: color }}
      >
        <div className="metric-tile h-full px-3.5 py-3" style={{ borderInlineStartColor: color, borderInlineStartWidth: lead ? 4 : 3 }}>
          <div className="text-[11px] font-medium text-ink-dim">{p(`act.${s.key}`)}</div>
          <div className="mt-1 flex items-baseline gap-1">
            <span className={`tnum font-semibold text-ink ${lead ? "text-4xl" : "text-2xl"}`}>{s.score}</span>
            <span className="text-[11px] text-ink-dim">/100</span>
          </div>
          {/* DIE ZAHL TRAEGT IHRE LAENGE. Acht Kacheln zeigten acht Zahlen in derselben Groesse
              und Farbe; 51 und 5 unterschieden sich nur im Lesen. Der Balken ist der Wert, seine
              Farbe das Band — dieselben fuenf Stufen wie das Wort darunter. */}
          <div className="mt-2 h-1.5 overflow-hidden rounded-full" style={{ background: tint(color, 14) }}>
            <div className="h-full rounded-full" style={{ width: `${Math.max(2, s.score)}%`, background: color }} />
          </div>
          <div className="mt-1.5 text-[11px] font-medium" style={{ color }}>{p(`band.${s.band}`)}</div>
          <div className="mt-0.5 text-[10px]" style={second === cause ? { color } : { color: "var(--color-ink-dim)" }}>{second}</div>
          {third && <div className="mt-0.5 text-[10px] font-medium" style={{ color }}>{third}</div>}
        </div>
      </HoverTip>
    );
  };

  // Die Rangfolge der Aktivitaeten: bester Wert zuerst, bei Gleichstand die Hausordnung.
  const ranked = ACTIVITY_ORDER.map((k, i) => ({ ...scores[k], order: i }))
    .sort((a, b) => b.score - a.score || a.order - b.order);
  // Eine Leitkachel nur, wenn der beste Wert ueberhaupt eine Empfehlung ist. Auf einem Gipfel,
  // an dem alles schlecht ist, waere eine doppelt breite Kachel mit einer 12 darin eine
  // Hervorhebung ohne Gegenstand — dieselbe Regel wie beim besten Tag am Strand.
  const leadWorthIt = (ranked[0]?.band ?? 0) >= 2;

  const moonName = p(`moonPhase.${data.moon.phaseIndex}`);

  return (
    <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="space-y-4 pb-6">
      {/* The localized name: the top bar looks it up in the CITY table, which has no peaks, so the
          English one stood there ("Mount Everest") above an Arabic H1. */}
      <SetPagePlace name={displayName} countryCode={mt.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={prefix || "/"} className="crumb-link">{ps(lang, "common.weatherForecast")}</Link>
        <span className="mx-1.5">/</span>
        <Link href={`${prefix}/mountains`} className="crumb-link">{p("breadcrumb")}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{displayName}</span>
      </nav>

      <ViewHero view="summit" title={p("h1", { mountain: displayName })} summary={displayBlurb ? `${displayBlurb} ${summary}` : autoLead} />
      <p className="px-1 text-[13px] text-ink-soft" dir="ltr">
        <span className="tnum font-semibold">{m(mt.summitM)}</span>
        {rangeName ? <> · {rangeName}</> : null} · {country}
        {mt.prominenceM ? <> · {p("prominence")} {m(mt.prominenceM)}</> : null}
        <> · {n(mt.lat, 3)}°, {n(mt.lon, 3)}°</>
      </p>

      {/* Evergreen, per-summit prose built from the peak's OWN record — relief and the lapse-rate
          temperature gap, prominence, or the daylight window. 120 of the 1,550 summits carry a
          hand-written description; this gives the other 1,430 something that is still about the
          mountain rather than about today. See summit-context.ts. */}
      {summitPara && <p className="px-1 text-[13px] leading-relaxed text-ink-soft">{summitPara}</p>}

      {/* ── Now: summit vs valley, wind, freezing, snow line ─────────────────── */}
      <section className="rounded-3xl glass p-5" aria-labelledby="summit-now">
        <h2 id="summit-now" className="mb-4 text-sm font-semibold text-ink">{p("nowHeading")}</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="metric-tile px-3.5 py-3">
            <div className="text-[11px] font-medium text-ink-dim">{p("summitTemp")}</div>
            <div className="tnum mt-1 text-2xl font-semibold text-ink">{n(now.summitTempC, 0)}<span className="text-sm">°</span></div>
            <div className="mt-0.5 text-[11px] text-ink-dim">{p("feelsLike")} {n(now.summitApparentC, 0)}°</div>
          </div>
          <div className="metric-tile px-3.5 py-3">
            <div className="text-[11px] font-medium text-ink-dim">{p("valleyTemp")}</div>
            <div className="tnum mt-1 text-2xl font-semibold text-ink">{n(valleyStageTempC, 0)}<span className="text-sm">°</span></div>
            <div className="mt-0.5 text-[11px] text-ink-dim">{p("valleyLabel")} {m(valleyAltM)}</div>
          </div>
          <div className="metric-tile px-3.5 py-3">
            <div className="text-[11px] font-medium text-ink-dim">{p("wind")}</div>
            <div className="tnum mt-1 text-2xl font-semibold text-ink">{n(now.summitWindKmh)} <span className="text-xs font-normal text-ink-dim">{speedUnit("metric", lang)}</span></div>
            <div className="mt-0.5 text-[11px] text-ink-dim">{now.windDir != null ? compass(now.windDir, lang) : "—"} · {p("gusts")} {n(now.summitGustKmh)}</div>
          </div>
          {/* Auch hier verdeckt `role="img"` die Kachel: das Etikett nannte nur "Nullgradgrenze",
              nicht ihre Hoehe und nicht die Schneefallgrenze darunter. */}
          <HoverTip className="block" ariaLabel={`${p("freezingLevel")}${labelSep(lang)}${m(now.freezingLevelM)} · ${p("snowLine")}${labelSep(lang)}${m(now.snowLineM)}`} tip={{ label: p("freezingLevel"), value: m(now.freezingLevelM), sub: `${p("snowLine")}${labelSep(lang)}${m(now.snowLineM)}`, accent: ACCENTS.info }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="text-[11px] font-medium text-ink-dim">{p("freezingLevel")}</div>
              <div className="tnum mt-1 text-2xl font-semibold text-ink">{m(now.freezingLevelM)}</div>
              <div className="mt-0.5 text-[11px] text-ink-dim">
                {p("snowLine")} {m(now.snowLineM)}
                {/* DIE HERKUNFT, wenn sie von der der uebrigen Kacheln abweicht. In Skandinavien
                    fuehrt das Regionalmodell (MET Norway) kein `freezing_level_height`, also holt
                    summit-server den EINEN Wert aus ICON — siehe freezingLevelFallback. Ihn ohne
                    Vermerk neben die anderen zu stellen waere eine stille Vermischung der
                    Datenherkunft; bei Wetterdaten ist das die falsche Antwort, auch wenn es
                    niemandem auffiele. Ein Modellname ist ein Eigenname und braucht keine
                    Uebersetzung — darum steht hier kein i18n-Schluessel. */}
                {now.freezingLevelModel ? (
                  <span className="ml-1 uppercase opacity-70">· {now.freezingLevelModel.replace(/_seamless$/, "")}</span>
                ) : null}
              </div>
            </div>
          </HoverTip>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { k: "cloud", v: now.cloudCover != null ? `${n(now.cloudCover)} %` : "—" },
            { k: "humidity", v: now.humidity != null ? `${n(now.humidity)} %` : "—" },
            { k: "uv", v: n(now.uvIndex, 1) },
            { k: "visibility", v: now.visibilityM != null ? `${n(now.visibilityM / 1000, 1)} km` : "—" },
          ].map((x) => (
            <div key={x.k} className="inset-surface rounded-xl px-3 py-2">
              <div className="text-[11px] font-medium text-ink-dim">{p(x.k)}</div>
              <div className="tnum mt-0.5 text-base font-semibold text-ink">{x.v}</div>
            </div>
          ))}
        </div>
        {now.snowDepthCm != null && now.snowDepthCm > 0 && (
          <p className="mt-3 text-[12px] text-ink-dim">{p("snowDepthLead", { depth: `${n(now.snowDepthCm)} cm` })}</p>
        )}
      </section>

      {/* ── Activity scores (the headline feature) ──────────────────────────── */}
      <section className="rounded-3xl glass p-5" aria-labelledby="summit-scores">
        <h2 id="summit-scores" className="mb-1 text-sm font-semibold text-ink">{p("scoresHeading")}</h2>
        <p className="mb-4 text-[12px] leading-relaxed text-ink-dim">{p("scoresNote")}</p>

        {/* ── Die Gefahr steht NICHT im Aktivitaetsraster ──────────────────────
            Sie lag dort als achte, gleich geformte Kachel — mit umgekehrter Polarei:
            "Gefahrenindex 100" neben "Ski 55" liest sich beim Ueberfliegen wie der beste
            Wert der Seite. Als eigener Streifen ueber dem Raster ist sie das, was sie ist:
            die Bedingung fuer alles darunter. Dazu die beiden Zahlen, die sie eigentlich hat
            — jetzt und Maximum, letzteres mit seiner Stunde — und ALLE Treiber statt zwei. */}
        {hazardNow != null && (
          <div className="mb-4 rounded-2xl px-4 py-3" style={{ background: tint(hazardColor(Math.max(hazardNow.index, showHazardPeak ? hazard.index : 0)), 12) }}>
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1" aria-hidden="true">
              <span className="text-[11px] font-semibold text-ink">{p("hazard")}</span>
              <span className="flex items-baseline gap-1.5">
                <span className="text-[10px] text-ink-dim">{ps(lang, "surfspot.tide.now")}</span>
                <span className="tnum text-xl font-semibold" style={{ color: hazardColor(hazardNow.index) }}>{n(hazardNow.index)}</span>
                <span className="text-[10px] text-ink-dim">/100</span>
              </span>
              {showHazardPeak && (
                <span className="flex items-baseline gap-1.5">
                  <span className="text-[10px] text-ink-dim">{ps(lang, "soaring.peak")}</span>
                  <span className="tnum text-base font-semibold" style={{ color: hazardColor(hazard.index) }}>{n(hazard.index)}</span>
                  {hazardPeakAt && <span className="tnum text-[10px] text-ink-dim" dir="ltr">· {hazardPeakAt}</span>}
                </span>
              )}
            </div>
            {/* Der Balken misst die Gefahr — jetzt satt, die Spitze als blasse Spur dahinter. */}
            <div className="relative mt-2 h-1.5 overflow-hidden rounded-full" style={{ background: tint(hazardColor(hazard.index), 16) }}>
              {showHazardPeak && <div className="absolute inset-y-0 start-0 rounded-full" style={{ width: `${Math.max(2, hazard.index)}%`, background: tint(hazardColor(hazard.index), 45) }} />}
              <div className="absolute inset-y-0 start-0 rounded-full" style={{ width: `${Math.max(2, hazardNow.index)}%`, background: hazardColor(hazardNow.index) }} />
            </div>
            <p className="mt-1.5 text-[11px] font-medium" aria-hidden="true" style={{ color: hazardColor(Math.max(hazardNow.index, hazard.index)) }}>
              {(showHazardPeak ? hazard.drivers : hazardNow.drivers).length
                ? (showHazardPeak ? hazard.drivers : hazardNow.drivers).map((d) => p(`driver.${d}`)).join(" · ")
                : p("hazardLow")}
            </p>
            {/* Linear gelesen war der Streifen eine Folge von Bruchstuecken: "Gefahrenindex /
                Jetzt / 0 / /100 / Maximum / 100 / 07:00 / Whiteout". Ein Satz traegt dieselbe
                Auskunft; die Teile darueber sind fuer das AUGE und stehen deshalb aria-hidden. */}
            <p className="sr-only">
              {`${p("hazard")}${labelSep(lang)}${ps(lang, "surfspot.tide.now")} ${n(hazardNow.index)}/100`}
              {showHazardPeak ? `. ${ps(lang, "soaring.peak")} ${n(hazard.index)}/100${hazardPeakAt ? `, ${hazardPeakAt}` : ""}` : ""}
              {`. ${(showHazardPeak ? hazard.drivers : hazardNow.drivers).length ? (showHazardPeak ? hazard.drivers : hazardNow.drivers).map((d) => p(`driver.${d}`)).join(", ") : p("hazardLow")}`}
            </p>
          </div>
        )}

        {/* NACH WERT GEORDNET. Die Reihenfolge war fest — Wandern, Klettern, Laufen, Ski,
            Powder, Fotografie, Sterne — und damit stand auf einem Viertausender im Winter
            "Wandern 5" oben und "Ski 55" an vierter Stelle. Die Frage, mit der jemand auf
            eine Gipfelseite kommt, ist "was geht hier heute?", und die Antwort darauf ist
            eine Rangfolge. Bei Gleichstand bleibt die Hausordnung. */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ranked.map((s, i) => (
            <div key={s.key} className={i === 0 && leadWorthIt ? "sm:col-span-2" : undefined}>
              <ScoreCard s={s} lead={i === 0 && leadWorthIt} />
            </div>
          ))}
        </div>
      </section>

      <AdInArticle />

      {/* ── Temperature by altitude stage (SVG cross-section) ──────────────────
          Das Tor war `mt.tier >= 2` — eine KURATIONSSTUFE, nicht eine Dateneigenschaft. Gemessen
          am 03.10.2026: 259 Gipfel bekamen den Querschnitt, 1.151 WEITERE haetten die Daten
          dafuer (kuratierter Talboden, Relief ueber 600 m) und bekamen ihn nicht.

          Das Tor ist jetzt die Datenlage selbst, und zwar der KURATIERTE Talboden, nicht der
          Rueckfall auf die Modellgitterzelle: die Stufe heisst "Tal", und eine Gitterzelle 14 m
          unter dem Gipfel ist keines — derselbe Fehler, der die Hoehenleiter zwei Zeilen lang
          gemacht hat. 1.410 der 1.550 Gipfel tragen den Querschnitt damit, 140 nicht. */}
      {mt.valleyM != null && mt.summitM - mt.valleyM > 600 && (() => {
        const valleyM = mt.valleyM;
        const midM = Math.round((valleyM + mt.summitM) / 2);
        const stages: ProfileStage[] = [
          { altM: valleyM, tempC: tempAt(valleyM), kind: "valley", label: p("valleyShort") },
          { altM: midM, tempC: tempAt(midM), kind: "mid", label: p("midShort") },
          { altM: mt.summitM, tempC: now.summitTempC, kind: "summit", label: p("summitShort") },
        ];
        return (
          <section className="rounded-3xl glass p-5" aria-labelledby="summit-profile">
            <h2 id="summit-profile" className="mb-3 text-sm font-semibold text-ink">{p("profileHeading")}</h2>
            <div className="text-ink-soft">
              <SummitProfile stages={stages} freezingLevelM={now.freezingLevelM} freezingLabel={p("freezingLevel")} fmtTemp={(v) => `${n(v, 0)} °C`} fmtAlt={(v) => m(v)} label={p("profileHeading")} />
            </div>
            {/* Der Querschnitt traegt ein einziges aria-label und darin keine Zahl - die drei
                Stufen und die Nullgradgrenze existieren nur als Zeichnung. */}
            <p className="sr-only">
              {stages.map((st) => `${st.label}${labelSep(lang)}${m(st.altM)}, ${st.tempC == null ? "—" : `${n(st.tempC, 0)} °C`}`).join(". ")}
              {now.freezingLevelM != null ? `. ${p("freezingLevel")}${labelSep(lang)}${m(now.freezingLevelM)}` : ""}
            </p>
          </section>
        );
      })()}

      {/* ── Conditions by altitude (valley → summit) ────────────────────────── */}
      <section className="rounded-3xl glass p-5" aria-labelledby="summit-altitude">
        <h2 id="summit-altitude" className="mb-1 text-sm font-semibold text-ink">{p("altitudeHeading")}</h2>
        <p className="mb-4 text-[12px] leading-relaxed text-ink-dim">{p("altitudeNote")}</p>
        <ul className="space-y-2.5" dir="ltr">
          {ladder.slice().reverse().map((b, i) => {
            // Der Balken misst die TEMPERATUR, nicht die Hoehe — und waechst von der NULLLINIE,
            // nach rechts ueber null, nach links darunter. Vorher war seine Laenge
            // `altitudeM / maxAlt`: der oberste Balken war immer der laengste, egal ob −12 °C
            // oder +3 °C an ihm standen, und die Hoehe stand links ohnehin als Zahl. Dieselbe
            // Darstellung wie auf der Ortsseite (MountainWeather), die diesen Fehler schon
            // hinter sich hat.
            const t = b.tempC;
            const cold = t != null && t <= 0;
            const half = (t == null ? 0 : Math.min(1, Math.abs(t) / TEMP_SCALE_C)) * 50;
            const c = cold ? FROST : ACCENTS.info;
            const label = b.kind === "summit" ? p("summitShort") : b.kind === "valley" ? p("valleyShort") : b.kind === "mid" ? p("midShort") : null;
            return (
              <li key={i}>
                <HoverTip
                  className="block"
                  ariaLabel={[`${m(b.altitudeM)}${label ? ` · ${label}` : ""}`, `${n(b.tempC, 0)} °C`, b.windKmh != null ? `${p("wind")} ${n(b.windKmh)} ${speedUnit("metric", lang)}` : null].filter(Boolean).join(" · ")}
                  tip={{ label: m(b.altitudeM), value: `${n(b.tempC, 0)} °C`, sub: b.windKmh != null ? `${p("wind")} ${n(b.windKmh)} ${speedUnit("metric", lang)} ${b.windDir != null ? compass(b.windDir, lang) : ""}`.trim() : undefined, accent: c }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-24 shrink-0 text-end text-[11px] font-semibold tabular-nums text-ink-soft">{m(b.altitudeM)}{label && <span className="ms-1 text-[10px] font-normal text-ink-dim">·{label}</span>}</div>
                    <div className="relative h-6 flex-1 overflow-hidden rounded-md" style={{ background: tint(c, 8) }}>
                      {/* Die Nulllinie in der Mitte — die einzige Grenze, die am Berg zaehlt. */}
                      <span aria-hidden="true" className="absolute inset-y-0 left-1/2 w-px" style={{ background: "var(--color-ink)", opacity: 0.3 }} />
                      <div
                        className="absolute inset-y-0 rounded-md"
                        style={{
                          left: cold ? `${50 - half}%` : "50%",
                          width: `${Math.max(1.5, half)}%`,
                          background: `linear-gradient(to ${cold ? "left" : "right"}, ${tint(c, 45)}, ${c})`,
                        }}
                      />
                      <span
                        className="absolute top-1/2 -translate-y-1/2 tnum text-[11px] font-bold text-ink"
                        style={cold ? { right: "51%", paddingRight: "0.35rem" } : { left: "51%", paddingLeft: "0.35rem" }}
                      >
                        {n(b.tempC, 0)}°
                      </span>
                    </div>
                    {/* Der Wind auf Hoehe trug keine Einstufung: 2 km/h und 90 km/h standen in
                        derselben grauen Zahl. Dieselben Schnitte wie auf der Ortsseite. */}
                    <div className="w-24 shrink-0 text-[11px] font-medium tabular-nums" style={{ color: windAloftColor(b.windKmh) }}>
                      {b.windKmh != null ? `${n(b.windKmh)} ${speedUnit("metric", lang)} ${b.windDir != null ? compass(b.windDir, lang) : ""}` : "—"}
                    </div>
                  </div>
                </HoverTip>
              </li>
            );
          })}
        </ul>
        {/* Die Leiter als Satz: Balkenlaengen und Farben sind fuer einen Screenreader nichts. */}
        <p className="sr-only">
          {ladder
            .slice()
            .reverse()
            .map((b) => `${m(b.altitudeM)}${labelSep(lang)}${n(b.tempC, 0)} °C${b.windKmh != null ? `, ${p("wind")} ${n(b.windKmh)} ${speedUnit("metric", lang)}` : ""}`)
            .join(". ")}
        </p>
      </section>

      {/* ── Multi-day outlook (7 d tier 1 · 16 d tier 2/3) ──────────────────── */}
      {data.days.length >= 2 && (
        <section className="rounded-3xl glass p-5" aria-labelledby="summit-outlook">
          <h2 id="summit-outlook" className="mb-1 text-sm font-semibold text-ink">{p("outlookHeading", { days: data.days.length })}</h2>
          {/* Die Balkenhoehe misst den SCHNEE, die Zahl darueber die Temperatur - was die Saeulen
              eigentlich zeigen, lag damit nur im Tooltip. Zwei Chips sagen es. */}
          {freshTotalCm > 0 ? (
            <div className="mb-4 mt-2 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold" style={{ background: tint(FROST, 16), color: FROST }}>
                {p("freshTotal")}
                <span className="tnum font-medium opacity-80" dir="ltr">{n(freshTotalCm, 0)} cm</span>
              </span>
              {snowiestDay && (
                <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold" style={{ background: tint(FROST, 16), color: FROST }}>
                  {p("snowiestDay")}
                  <span className="font-medium opacity-80">{wd(snowiestDay.date)}</span>
                  <span className="tnum font-medium opacity-80" dir="ltr">{n(snowiestDay.snowfallCm, 1)} cm</span>
                </span>
              )}
            </div>
          ) : (
            <div className="mb-4" />
          )}
          <ScrubOverlay
            ariaLabel={p("outlookHeading", { days: data.days.length })}
            // DER TOOLTIP MUSS ALLES TRAGEN, WAS DIE SPALTE TRAGEN KANN.
            //
            // Auf dem Telefon verschwinden Schneemenge und Boee aus der Spalte (`col-extra`,
            // seit v1.36.74) — fuenf Zahlen untereinander brechen in 16 px um. Damit ist der
            // Tooltip dort der EINZIGE Weg zu diesen beiden Werten, und er nannte die Boee
            // ueberhaupt nicht. Ein Wert, den die Ansicht aus Platzgruenden versteckt, muss
            // woanders stehen, sonst ist er geloescht.
            cols={data.days.map((d, i) => ({
              xPct: ((i + 0.5) / data.days.length) * 100,
              accent: ACCENTS.info,
              content: {
                label: dtf(bcp, { weekday: "short" }).format(new Date(`${d.date}T12:00:00`)),
                value: `${d.tMaxC == null ? "—" : `${n(d.tMaxC, 0)}°`} / ${d.tMinC == null ? "—" : `${n(d.tMinC, 0)}°`}`,
                sub: [
                  d.snowfallCm != null && d.snowfallCm > 0 ? `${p("snowfall")}${labelSep(lang)}${n(d.snowfallCm, 1)} cm` : d.precipSumMm != null && d.precipSumMm > 0 ? `${n(d.precipSumMm, 1)} mm` : null,
                  d.gustMaxKmh != null ? `${p("gusts")}${labelSep(lang)}${n(d.gustMaxKmh)} ${speedUnit("metric", lang)}` : null,
                ].filter(Boolean).join(" · ") || undefined,
                accent: ACCENTS.info,
              },
            }))}
          >
            <div className={`flex items-end justify-between gap-1.5${data.days.length > 10 ? " dense-cols" : ""}`} dir="ltr">
              {data.days.map((d) => {
                const snow = d.snowfallCm ?? 0;
                // Die staerkste Boee des Tages liegt seit jeher vor und stand nirgends. Ab
                // 60 km/h ist sie die Nachricht des Tages — dieselbe Schwelle wie auf der
                // Ortsseite, dort seit v1.33.
                const gusty = (d.gustMaxKmh ?? 0) >= WIND_CUTS[2];
                const snowiest = snowiestDay?.date === d.date;
                return (
                  <div key={d.date} className="flex flex-1 flex-col items-center gap-1.5">
                    {/* "—", not "—°": a day without a value is not a temperature. */}
                    <span className="col-val tnum text-[10px] font-semibold text-ink">{d.tMaxC == null ? "—" : `${n(d.tMaxC, 0)}°`}</span>
                    <div className="flex h-24 w-full items-end justify-center">
                      {/* Die Saeule traegt ihre MENGE als Farbe, nicht nur als Hoehe: zwei
                          Zentimeter und fuenfundzwanzig sahen gleich blau aus, und die Hoehe
                          ist relativ zum groessten Tag der Woche — eine Woche mit 2 cm
                          Hoechstwert zeichnete dieselbe vollhohe Saeule wie eine mit 40 cm.
                          Die Schnitte stehen in mountain-bands (5 und 20 cm). */}
                      <div
                        className={`w-full max-w-[2rem] rounded-t-md${snowiest ? " ring-1 ring-inset" : ""}`}
                        style={{
                          height: `${Math.max(4, (snow / maxSnowCm) * 100)}%`,
                          background: snow > 0 ? `linear-gradient(to top, ${snowColor(snow)}, ${tint(snowColor(snow), 45)})` : tint(ACCENTS.info, 30),
                          ...(snowiest ? { ["--tw-ring-color" as string]: snowColor(snow) } : {}),
                        }}
                      />
                    </div>
                    <span className="col-day text-[10px] font-medium capitalize text-ink-soft">{dayColumnLabel(d.date, bcp)}</span>
                    {/* Was die Saeule MISST, als Zahl darunter. Vorher stand ueber ihr die
                        Temperatur und in ihr der Schnee — zwei Groessen in einer Spalte, von
                        denen nur eine beschriftet war. */}
                    <span className="col-extra col-val tnum whitespace-nowrap text-[10px]" style={{ color: snow > 0 ? snowColor(snow) : "var(--color-ink-dim)" }}>{snow > 0 ? `${n(snow, 1)} cm` : "—"}</span>
                    {/* Das Tagestief entscheidet, ob der Neuschnee liegen bleibt. */}
                    <span className="col-val tnum text-[10px]" style={{ color: (d.tMinC ?? 99) <= 0 ? FROST : "var(--color-ink-dim)" }}>{d.tMinC == null ? "—" : `${n(d.tMinC, 0)}°`}</span>
                    {gusty && (
                      <span className="col-extra tnum inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9px] font-semibold" style={{ background: tint(ACCENTS.bad, 14), color: ACCENTS.bad }} title={p("gusts")}>
                        {n(d.gustMaxKmh)}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </ScrubOverlay>
          {/* Die Woche als Satz: Hoch, Tief und - wo welcher faellt - der Neuschnee je Tag. */}
          <p className="sr-only">{outlookText}</p>
          <div className="mt-2 text-[10px] text-ink-dim">{p("snowfall")} · °C</div>
        </section>
      )}

      {/* ── Astronomy: sun & moon ───────────────────────────────────────────── */}
      {today && (
        <section className="rounded-3xl glass p-5" aria-labelledby="summit-astro">
          <h2 id="summit-astro" className="mb-4 text-sm font-semibold text-ink">{p("astroHeading")}</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="inset-surface rounded-xl px-3 py-2">
              <div className="text-[11px] font-medium text-ink-dim">{p("sunrise")}</div>
              <div className="tnum mt-0.5 text-base font-semibold text-ink">{today.sunrise ? today.sunrise.slice(11, 16) : "—"}</div>
            </div>
            <div className="inset-surface rounded-xl px-3 py-2">
              <div className="text-[11px] font-medium text-ink-dim">{p("sunset")}</div>
              <div className="tnum mt-0.5 text-base font-semibold text-ink">{today.sunset ? today.sunset.slice(11, 16) : "—"}</div>
            </div>
            <div className="inset-surface rounded-xl px-3 py-2">
              <div className="text-[11px] font-medium text-ink-dim">{p("moon")}</div>
              <div className="mt-0.5 text-base font-semibold text-ink">{moonName}</div>
              <div className="text-[11px] text-ink-dim">{p("moonIllum", { pct: n(data.moon.illumination * 100) })}</div>
            </div>
          </div>
        </section>
      )}

      {/* ── Explore more summits (nearby cards + country/range chips) + by-continent lists.
             Client component so a refresh re-samples each group; pools are mutually exclusive. ── */}
      <MountainSuggestions
        prefix={prefix}
        regionTitle={p("regionExplore")}
        continentTitle={p("byContinent")}
        nearbyTitle={p("nearby")}
        nearby={nearbyCards}
        countryTitle={p("inCountry", { country })}
        country={countryChips}
        rangeTitle={p("inRange", { range: rangeName ?? "" })}
        range={rangeChips}
        continents={continentPools}
        show={{ nearby: 6, country: 8, range: 8, continent: 8 }}
      />

      <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <p className="px-1 text-[11px] leading-relaxed text-ink-dim">{p("source")}</p>
      <Link href={`${prefix}/about`} className="block px-1 py-1 text-[11px] text-ink-dim transition hover:text-ink-soft">{ps(lang, "common.freshness")}</Link>
    </div>
  );
}
