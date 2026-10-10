// Locale-aware RAIN NOWCAST page body — rendered by /rain-nowcast/<…> and its /<lang>/ twins.
// Server component, ISR. Built on Open-Meteo's 15-minute precipitation series (`minutely_15`): a
// short-range "is it raining now, when does it start, when does it stop?" nowcast for roughly the
// next two hours, with an hourly rain-probability outlook underneath. Degrades to the hourly series
// where the 15-minute data is unavailable. All copy localized via ps(lang, "nowcast.…").
import { svCityCopy } from "@/lib/seo/sv-city-copy";
import type { ReactNode } from "react";
import { dtf } from "@/lib/intl-cache";
import Link from "next/link";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { topCitiesOf } from "@/lib/db/seo";
import { citySecondaryIndexableLang } from "@/lib/seo/robots";
import { cityMoreForLinks } from "@/lib/seo/city-vertical-links";
import { localizedCountry, localizedCity } from "@/lib/place-i18n";
import { getNowcastCached } from "@/lib/seo/nowcast-cached";
import { hasNowcastData } from "@/lib/seo/data-quality";
import type { RainIntensity, PrecipPhase, NowcastStep } from "@/lib/nowcast-server";
import { CloudHail, CloudRain, CloudSnow, Droplets, Thermometer, Umbrella, UmbrellaOff, type LucideIcon } from "lucide-react";
import { fmtNum } from "@/lib/units";
import { ACCENTS, tint } from "@/lib/colors";
import { HoverTip } from "@/components/ui/chart-tooltip";
import { ScrubOverlay, type ScrubCol } from "@/components/ui/ScrubOverlay";
import { trailLd, placeLd, webPageLd, datasetLd, faqLd, jsonLdScript, viewPagePath } from "@/lib/seo/jsonld";
import { dsVars } from "@/lib/seo/dataset-variables";
import { FaqList } from "@/components/seo/FaqList";
import { ViewProse } from "@/components/seo/ViewProse";
import { Flag } from "@/components/ui/Flag";
import { WorldViewStrip } from "@/components/seo/WorldViewStrip";
import { ExploreMore, ExploreGroup } from "./ExploreMore";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { AdsAllowedProvider } from "@/lib/ads/AdsAllowedContext";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { ViewHero } from "@/components/seo/ViewHero";
import { IconTile } from "@/components/ui/IconTile";
import { CityRadarMap } from "@/components/seo/CityRadarMap";
import { radarAttribution } from "@/lib/radar/providers";
import { nowcastRadarProvider, nowcastTitleKey } from "@/lib/seo/nowcast-title";
import { cityVerticalContext } from "@/lib/seo/city-vertical-context";
import { deCityCopy } from "@/lib/seo/de-city-copy";
import { daCityCopy } from "@/lib/seo/da-city-copy";
import { alpineCityCopy } from "@/lib/seo/alpine-city-copy";
import { frCityCopy } from "@/lib/seo/fr-city-copy";
import { maghrebCityCopy } from "@/lib/seo/maghreb-city-copy";
import { nlCityCopy } from "@/lib/seo/nl-city-copy";
import { fiCityCopy } from "@/lib/seo/fi-city-copy";
import { plCityCopy } from "@/lib/seo/pl-city-copy";
import { jaCityCopy, jaViewH1Klammer } from "@/lib/seo/ja-city-copy";
import { ptCityCopy } from "@/lib/seo/pt-city-copy";
import { brCityCopy } from "@/lib/seo/br-city-copy";
import { lusoCityCopy } from "@/lib/seo/lusofonia-city-copy";
import { itCityCopy } from "@/lib/seo/it-city-copy";
import { esCityCopy } from "@/lib/seo/es-city-copy";
import { elCityCopy } from "@/lib/seo/el-city-copy";
import { trCityCopy } from "@/lib/seo/tr-city-copy";
import { ruCityCopy } from "@/lib/seo/ru-city-copy";
import { usCityCopy } from "@/lib/seo/us-city-copy";
import { gbCityCopy } from "@/lib/seo/gb-city-copy";
import { capitalCityCopy } from "@/lib/seo/capital-city-copy";
import { naCityCopy } from "@/lib/seo/nafrica-en-city-copy";
import { auCityCopy } from "@/lib/seo/au-city-copy";
import { nowcastSiteParagraph } from "@/lib/seo/nowcast-site-facts";
import { BCP47, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import type { City } from "@/lib/world-cities";
import { placeLabels } from "@/lib/seo/ld-place-labels";
import { numRange, labelSep } from "@/lib/i18n-punctuation";

/**
 * Qualitative-intensity → BAR colour (light → heavy), from theme tokens since 22.09.2026. Until
 * then four fixed hex values (#9fd0ff …) that were tuned for dark glass: on the light theme the
 * "light rain" bars were a pale wash at ~1.4:1 against the card, and the ramp ignored the
 * colour mode the rest of the page follows.
 */
const INTENSITY_COLOR: Record<RainIntensity, string> = {
  none: "var(--color-m-neutral)",
  light: tint(ACCENTS.info, 55),
  moderate: ACCENTS.info,
  heavy: "var(--color-brand-2)",
};

/** The same levels as TEXT (tooltip value, status pill, tile accent): the 55 % tint of the light
 *  step is a fill, not a readable ink, so it reads in the full token instead. */
const INTENSITY_INK: Record<RainIntensity, string> = {
  none: "var(--color-ink-dim)",
  light: ACCENTS.info,
  moderate: ACCENTS.info,
  heavy: "var(--color-brand-2)",
};

/** Precipitation-phase accents: liquid rain stays blue, a wintry mix reads violet, snow reads
 *  ice-blue — all theme tokens, readable as fill and as text in both modes. */
const PHASE_COLOR: Record<PrecipPhase, string> = {
  none: "var(--color-m-neutral)",
  rain: ACCENTS.info,
  sleet: ACCENTS.extreme,
  snow: ACCENTS.cold,
};

// `slug` (the requested segments) is still accepted for route parity but deliberately NOT read:
// every URL this page publishes about itself is derived from the RESOLVED `city`.
export async function RainNowcast({ city, lang }: { city: City; lang: PageLang; slug: string[] }) {
  const bcp = BCP47[lang];
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  const cityName = localizedCity(city.name, lang, city.countryCode);
  // Same-name places carry their region in the HEADING here too, exactly as the /weather page
  // does — "UV Index in Friedberg" is as ambiguous as "Weather in Friedberg" was.
  const cityLabel = cityLabelWithRegion(cityName, city, lang);
  // Die H1-Klammer trug das LAND; die Praefektur ist die Sortierebene der japanischen Suche.
  // `jaViewH1Klammer` liefert sie fuer ja+JP und sonst `undefined` — dann bleibt es beim Land.
  // Siehe lib/seo/ja-city-copy (jaViewH1Klammer) fuer die Messung, welche Ansichten das betrifft.
  const h1Land = jaViewH1Klammer(cityLabel, lang, city) ?? country;
  const prefix = lang === "en" ? "" : `/${lang}`;
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, `nowcast.${k}`, vars);
  const n = (v: number | null, digits = 0) => (v == null ? "—" : fmtNum(v, bcp, { maximumFractionDigits: digits }));
  const nMm = (v: number | null) => (v == null ? "—" : fmtNum(v, bcp, { maximumFractionDigits: v < 1 ? 2 : 1 }));
  const clock = (t: string) => dtf(bcp, { hour: "2-digit", minute: "2-digit" }).format(new Date(t));
  const hourClock = (t: string) => dtf(bcp, { hour: "2-digit" }).format(new Date(t));
  const intensityLabel = (i: RainIntensity) => p(`intensity_${i}`);
  const phaseLabel = (ph: PrecipPhase) => p(`phase_${ph}`);
  const isFrozen = (ph: PrecipPhase) => ph === "snow" || ph === "sleet";

  const data = await getNowcastCached(city.lat, city.lon);

  // City-centred radar: a light client shell whose map chunk loads only near the viewport (see
  // CityRadarMap). Independent of the Open-Meteo series, so it also stands on the "unavailable" page.
  // Only where a licence-safe national radar covers the city — and only then do the title, H1 and
  // description say "rain radar" (nowcast-title.ts).
  const radarProvider = nowcastRadarProvider(city);
  const hasRadar = radarProvider != null;
  const tk = (field: "metaTitle" | "metaDesc" | "h1") => nowcastTitleKey(field, hasRadar).slice("nowcast.".length);
  const radar = radarProvider && (
    <CityRadarMap
      provider={radarProvider.id}
      attribution={radarAttribution(radarProvider.id, lang)}
      lat={city.lat}
      lon={city.lon}
      cityName={cityName}
      bcp={bcp}
      dir={isRtlLang(lang) ? "rtl" : "ltr"}
      heading={p("radarHeading", { city: cityLabel })}
      intro={p("radarIntro", { city: cityName })}
      labels={{
        play: p("radarPlay"),
        pause: p("radarPause"),
        timeline: p("radarTimeline"),
        // Filled per frame on the client; the placeholder survives interpolation on purpose.
        updated: p("radarUpdated", { time: "{time}" }),
        legendLight: p("radarLegendLight"),
        legendHeavy: p("radarLegendHeavy"),
        unavailable: p("radarUnavailable"),
      }}
    />
  );

  // ONE canonical path per render, built from the RESOLVED place: the breadcrumb leaf, the WebPage
  // @id/url and the Dataset url below all reuse this value. It was assembled from the REQUEST
  // segments before, so a superseded or mis-cased slug declared ITSELF canonical while the city
  // rung above it already named the resolved place. null ⇒ no publishable URL for this place in
  // this view; the url-bearing nodes are then dropped rather than aimed at a guess.
  const path = viewPagePath("rain-nowcast", city, prefix);

  if (!data || !hasNowcastData(data)) {
    return (
      <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="space-y-4 pb-6">
        {/* Derselbe Kopf wie die volle Seite (Menue-Symbol + h1), auch wenn die Reihe fehlt. */}
        <ViewHero view="nowcast" title={p(tk("h1"), { city: cityLabel, country: h1Land })} summary={p("unavailable")} />
        {radar}
      </div>
    );
  }

  const cur = data.current;
  const steps = data.steps;
  const hours = data.hours;
  const stepUnit = data.stepMinutes;

  // Short summary sentence, composed from the current state + the next transition.
  let summary: string;
  if (cur.rainingNow) {
    const base = cur.phase === "snow" ? "summarySnowNow" : cur.phase === "sleet" ? "summarySleetNow" : "summaryRainingNow";
    summary = p(base, { city: cityName, intensity: intensityLabel(cur.intensity) });
    summary += " " + (data.stopsInMin != null ? p("summaryStopsIn", { min: data.stopsInMin }) : p("summaryContinues"));
  } else if (data.startsInMin != null) {
    summary = p("summaryStartsIn", { city: cityName, min: data.startsInMin });
  } else {
    summary = p("summaryDry", { city: cityName });
  }

  const maxStep = Math.max(0.2, ...steps.map((s) => s.precipMm ?? 0));
  // Probability bars use the absolute 0–100 % scale: scaling to the day's maximum made a 10 % hour
  // look exactly like a certain one.
  const peakProb = Math.max(0, ...hours.map((hr) => hr.probabilityPct ?? 0));

  // One colour rule per 15-minute step, shared by the bars, the scrub tooltip and the status strip.
  const stepLook = (s: NowcastStep) => {
    const rate = s.precipMm != null ? (s.precipMm / stepUnit) * 60 : null;
    const active = (s.precipMm != null && s.precipMm > 0) || s.phase !== "none";
    const col = !active ? INTENSITY_COLOR.none : isFrozen(s.phase) ? PHASE_COLOR[s.phase] : INTENSITY_COLOR[intensityOf(rate)];
    const ink = !active ? INTENSITY_INK.none : isFrozen(s.phase) ? PHASE_COLOR[s.phase] : INTENSITY_INK[intensityOf(rate)];
    return { rate, active, col, ink };
  };
  const anyActive = steps.some((s) => stepLook(s).active);
  // Exactly the condition under which the status tile says "dry for at least the next two hours".
  const allDry = !cur.rainingNow && data.startsInMin == null && !anyActive;

  // Cross-links: this country's other cities' rain-nowcast pages.
  // Only link siblings/cross-verticals that are indexable (50k gate); wider fetch keeps the
  // country strip full for small countries. Same predicate gates the same-city cross-vertical chips.
  const secondaryIndexable = citySecondaryIndexableLang(city, lang);
  const others = (await topCitiesOf(city.countryCode, 24)).filter((c) => c.name.toLowerCase() !== city.name.toLowerCase()).filter((c) => citySecondaryIndexableLang(c, lang)).slice(0, 12);
  // Built ONCE and reused by the breadcrumb crumb below, which rebuilt it: cityPath() costs
  // 13.1 us per call (a fresh Intl.DisplayNames per country slug; node 25, measured 30.08.2026).
  const weatherHref = `${prefix}${cityPath(city)}`;
  const updatedIso = new Date().toISOString();

  const faqs = [
    { q: p("faqQ1", { city: cityName }), a: p("faqA1", { city: cityName }) },
    { q: p("faqQ2"), a: p("faqA2") },
    {
      q: p("faqQ3", { city: cityName }),
      // The answer says the series comes from the 15-minute data "where available", falling back
      // to hourly. data.stepMinutes knows which of the two applies here — 15 in the covered
      // regions, 60 otherwise — and the page never said. Measured 26.08.2026 the answer carried
      // 27 words and no placeholder at all, identical under every one of the 60,000 city pages.
      a: stepUnit === 15
        ? `${p("faqA3", { city: cityName })} ${p("faqA3Fine", { city: cityName })}`
        : p("faqA3", { city: cityName }),
    },
  ];

  const ld = jsonLdScript([
    trailLd([
      { name: ps(lang, "common.weatherForecast"), url: prefix || "/" },
      { name: cityName, url: weatherHref },
      { name: p("breadcrumb"), url: path },
    ]),
    placeLd(city, prefix, placeLabels(city, lang)),
    path ? webPageLd({ path, name: p(tk("h1"), { city: cityLabel, country: h1Land }), description: p(tk("metaDesc"), { city: cityName, country }), dateModified: updatedIso, inLanguage: bcp }) : null,
    path ? datasetLd({
      name: p(tk("metaTitle"), { city: cityLabel }),
      description: p(tk("metaDesc"), { city: cityName, country }),
      path,
      variables: dsVars(lang, ["Precipitation (mm/15 min)", "Rain intensity", "Rain start / stop time", "Hourly rain probability (%)"]),
      dateModified: updatedIso,
      inLanguage: bcp,
    }) : null,
    faqLd(faqs),
  ]);

  // Scrub columns for the 15-minute timeline.
  const stepCols: ScrubCol[] = steps.map((s, i) => {
    const { rate, active, ink: accent } = stepLook(s);
    const bandLabel = !active ? intensityLabel("none") : isFrozen(s.phase) ? phaseLabel(s.phase) : intensityLabel(intensityOf(rate));
    return {
      xPct: steps.length > 1 ? ((i + 0.5) / steps.length) * 100 : 50,
      accent,
      content: {
        label: clock(s.time),
        value: `${nMm(s.precipMm)} ${p("mm")}`,
        sub: `${bandLabel}${s.snowfallCm && s.snowfallCm > 0 ? ` · ${n(s.snowfallCm, 1)} cm ${p("snow")}` : ""}`,
        accent,
      },
    };
  });

  // ── Die Zeitleiste als Satz ──────────────────────────────────────────────────────────
  // Zwoelf Pillen in verschiedenen Hoehen und Farben sind fuer einen Screenreader zwoelf Nichts.
  // Vorgelesen wird nicht jede einzelne Stufe, sondern das, was die Reihe zeigt: zusammen-
  // haengende Strecken derselben Stufe mit ihrer Uhrzeit — "Leichter Regen 14:15-14:45" statt
  // dreier Zahlen, die der Hoerer selbst zusammensetzen muesste.
  const stepSpansText = (() => {
    if (!steps.length) return null;
    const spans: Array<{ band: string; from: string; to: string }> = [];
    steps.forEach((st) => {
      const { rate, active } = stepLook(st);
      const band = !active ? intensityLabel("none") : isFrozen(st.phase) ? phaseLabel(st.phase) : intensityLabel(intensityOf(rate));
      const last = spans[spans.length - 1];
      if (last && last.band === band) last.to = st.time;
      else spans.push({ band, from: st.time, to: st.time });
    });
    return spans.map((sp) => `${sp.band} ${sp.from === sp.to ? clock(sp.from) : numRange(clock(sp.from), clock(sp.to), lang)}`).join(". ");
  })();
  // Die Summe ueber das ganze Fenster — die eine Zahl, die aus zwoelf Balken nicht abzulesen ist.
  const stepTotalMm = steps.reduce((sum, st) => sum + (st.precipMm ?? 0), 0);

  const startIdx = data.startsInMin != null ? steps.findIndex((s) => s.minFromNow >= (data.startsInMin as number)) : -1;
  const stopIdx = data.stopsInMin != null ? steps.findIndex((s) => s.minFromNow >= (data.stopsInMin as number)) : -1;

  // ── Die laengste trockene Strecke ────────────────────────────────────────────────────
  // Die Karte nannte bisher nur die SPITZE — die Stunde, in der es am ehesten regnet. Wer einen
  // Spaziergang legen will, fragt das Gegenteil: welche zusammenhaengenden Stunden bleiben
  // verlaesslich trocken. Unter 20 % Regenwahrscheinlichkeit ist die Schwelle, unter der eine
  // Stunde als planbar trocken gilt; gemeldet wird die LAENGSTE solche Strecke, und nur wenn sie
  // mindestens zwei Stunden traegt (eine einzelne Stunde ist kein Fenster).
  //
  // Der Name hiess vor dieser Korrektur `driestRun`, und genau daraus wurde das falsche
  // Etikett: 33 der 34 Fassungen versprachen die TROCKENSTE Strecke, waehrend hier die
  // laengste gewaehlt wird — eine kurze Strecke bei 2 % verliert gegen eine lange bei 19 %.
  // Nur das Arabische beschrieb, was der Code tut. Der Name ist deshalb Teil der Korrektur.
  const DRY_PROB_MAX = 20;
  const longestDryRun = (() => {
    let best: { from: string; to: string; len: number } | null = null;
    let run: { from: string; to: string; len: number } | null = null;
    for (const hr of hours) {
      if ((hr.probabilityPct ?? 0) <= DRY_PROB_MAX) {
        run = run ? { from: run.from, to: hr.time, len: run.len + 1 } : { from: hr.time, to: hr.time, len: 1 };
        if (!best || run.len > best.len) best = run;
      } else run = null;
    }
    return best && best.len >= 2 ? best : null;
  })();
  // Die Stundenreihe als Satz: je Stunde die Wahrscheinlichkeit, und wo etwas faellt, die Menge.
  const probText = hours
    .map((hr) => `${hourClock(hr.time)}${labelSep(lang)}${hr.probabilityPct != null ? `${n(hr.probabilityPct)} %` : "—"}${hr.precipMm != null && hr.precipMm > 0 ? `, ${nMm(hr.precipMm)} ${p("mm")}` : ""}`)
    .join(". ");

  const statusColor = cur.rainingNow
    ? (isFrozen(cur.phase) ? PHASE_COLOR[cur.phase] : INTENSITY_INK[cur.intensity === "none" ? "light" : cur.intensity])
    : data.startsInMin != null ? ACCENTS.info : ACCENTS.good;
  const StatusIcon: LucideIcon = cur.rainingNow
    ? cur.phase === "snow" ? CloudSnow : cur.phase === "sleet" ? CloudHail : CloudRain
    : data.startsInMin != null ? Umbrella : UmbrellaOff;
  // Phase-aware wording: "Raining" / "Snowing" / "Wintry mix" and a matching headline word.
  const precipStatusLabel = cur.phase === "snow" ? p("statusSnowing") : cur.phase === "sleet" ? p("statusSleet") : p("statusRaining");
  const precipHeadline = isFrozen(cur.phase) ? phaseLabel(cur.phase) : intensityLabel(cur.intensity);
  const outlookLine = cur.rainingNow
    ? data.stopsInMin != null ? p("stopsIn", { min: data.stopsInMin }) : p("summaryContinues")
    : data.startsInMin != null ? p("startsIn", { min: data.startsInMin }) : p("dryWindow");
  // The same outlook, short enough for the pill beside the timeline heading.
  const outlookPill = cur.rainingNow
    ? data.stopsInMin != null ? p("stopsIn", { min: data.stopsInMin }) : precipHeadline
    : data.startsInMin != null ? p("startsIn", { min: data.startsInMin }) : p("statusDryHeadline");
  const tempColor = cur.tempC == null ? ACCENTS.info : cur.tempC <= 0 ? ACCENTS.cold : cur.tempC >= 25 ? ACCENTS.hot : ACCENTS.teal;
  const humidityPct = cur.humidity != null ? Math.max(0, Math.min(100, cur.humidity)) : null;
  const gaugePct = rateGaugePct(cur.precipMm);

  // What is true of THIS place rather than of nowcast pages in general — the state of the layer
  // under the cloud, whether the wet minutes come as cells or as a band, what the amount behind
  // the probability actually is, where in the window the risk sits, and which side of the
  // rain/snow line the wet bulb falls on. Measured 29.08.2026, 81 % of a nowcast page stood word
  // for word on every other one; this is the part that does not.
  //
  // Deliberately silent on: every tile value and both start/stop counters (all printed, several
  // twice), whether the fine 15-minute series exists (faqA3Fine's sentence), the 10-20 minute
  // timing uncertainty (faqA2, a property of the model), and geography of any kind — the
  // evergreen paragraph immediately below owns latitude and the wind belt. See
  // lib/seo/nowcast-site-facts.
  const siteStory = nowcastSiteParagraph(lang as PageLang, {
    name: cityName,
    current: { tempC: cur.tempC, humidity: cur.humidity },
    steps,
    stepMinutes: stepUnit,
    degraded: data.degraded,
    hours,
  });

  // Evergreen, per-place context (place-sun-geometry.ts) — see city-vertical-context.ts.
  const sunContext = cityVerticalContext("rain", lang as never, city);
  // Deutscher Zusatzabsatz, nur für deutsche Orte auf der deutschen Fassung dieser Seite
  // (lib/seo/de-city-copy). Gibt überall sonst undefined zurück; ViewProse verwirft das.
  const deContext = deCityCopy("nowcast", lang, city);
  // Dansk afsnit, kun for danske steder paa den danske udgave af denne side
  // (lib/seo/da-city-copy). Overalt ellers undefined, og ViewProse kasserer det.
  const daContext = daCityCopy("nowcast", lang, city);
  // Alpenraum-Zusatzabsatz fuer die Schweiz, Oesterreich und Liechtenstein (lib/seo/alpine-city-copy):
  // Deutsch fuer alle drei, Franzoesisch nur fuer die Schweiz. Die drei fallen durch das deutsche
  // Tor (verlangt DE) wie durch das franzoesische (verlangt FR); hier bekommen sie ihren eigenen.
  // Ueberall sonst undefined, und ViewProse verwirft das.
  const alpineContext = alpineCityCopy("nowcast", lang, city);
  // English extra paragraph, only for US places on the English version of
  // this page (lib/seo/us-city-copy). Undefined everywhere else, and the
  // caller drops that, so at worst a paragraph is missing.
  const usContext = usCityCopy("nowcast", lang, city);
  // English paragraph for UK places on the English version of this page only
  // (lib/seo/gb-city-copy). It speaks this view's own MEASURED BRITISH product word, which is
  // not always the American one — "rain radar" rather than "radar", birch and grass rather
  // than ragweed, fourteen days rather than ten — and it names the county and the nation, which
  // every competitor title carries and ours carried nowhere. Undefined everywhere else,
  // including London, which capital-city-copy already owns, and the caller drops that.
  const gbContext = gbCityCopy("nowcast", lang, city);
  // English paragraph for the world's capitals and the curated world cities, on the English
  // version of this page only (lib/seo/capital-city-copy). It speaks this view's own measured
  // English product word and names the country, which Trends ranks as a primary query modifier
  // ("portugal lisbon weather" at 100). Undefined everywhere else — including US places, which
  // us-city-copy above already owns — and ViewProse drops that.
  const capContext = capitalCityCopy("nowcast", lang, city);
  // And the same for Egypt, Libya, Mauritania and Western Sahara, on the English page: the
  // paragraph names the governorate or district — which every competitor carries in its title
  // and which appears nowhere on our pages — and the word this view actually owns. The gate is
  // English PLUS one of those four countries, so it cannot fire anywhere else, and the capital
  // layer above keeps Cairo, Tripoli, Nouakchott and Laayoune. See lib/seo/nafrica-en-city-copy.
  const naContext = naCityCopy("nowcast", lang, city);
  // And the same for Australian places on the English version of this page
  // (lib/seo/au-city-copy). It speaks this view's own MEASURED AUSTRALIAN product word —
  // "bushfire" rather than "wildfire", "flood map", "rain radar" and its loop, "UV rating",
  // "rainfall totals" — and names the state, which every national competitor's title carries
  // and ours carried nowhere. Undefined everywhere else, including the capitals layer's own
  // places, which now refuses Australia; ViewProse drops undefined.
  const auContext = auCityCopy("nowcast", lang, city);
  // Paragraphe français, uniquement pour les communes françaises sur la version
  // française de cette page (lib/seo/fr-city-copy). undefined partout ailleurs, et
  // l'appelant l'écarte, donc au pire il manque un paragraphe.
  const frContext = frCityCopy("nowcast", lang, city);
  // Et le paragraphe français des villes du Maghreb, même porte et même raison : langue `fr`
  // ET Maroc, Algérie ou Tunisie. Il nomme la région, la wilaya ou le gouvernorat — l'entité
  // par laquelle ce marché trie ses lieux — et le mot propre à cette vue. Voir
  // lib/seo/maghreb-city-copy. Les deux portes françaises sont disjointes par construction :
  // fr-city-copy exige un territoire français, celle-ci les exclut.
  const maghrebContext = maghrebCityCopy("nowcast", lang, city);
  const ptContext = ptCityCopy("nowcast", lang, city);
  const brContext = brCityCopy("nowcast", lang, city);
  const lusoContext = lusoCityCopy("nowcast", lang, city);
  // E lo stesso per le localita italiane sulla versione italiana: il paragrafo nomina la
  // regione — l'entita con cui il mercato italiano ordina i luoghi — e parla la parola
  // italiana misurata di questa vista. Vedi lib/seo/it-city-copy.
  const itContext = itCityCopy("nowcast", lang, city);
  // Nederlandse alinea, uitsluitend voor plaatsen in Nederland op de Nederlandse versie
  // van deze pagina (lib/seo/nl-city-copy). Overal elders undefined, en de aanroeper laat
  // haar dan weg — in het slechtste geval ontbreekt er dus een alinea.
  const nlContext = nlCityCopy("nowcast", lang, city);
  // Polski akapit, wyłącznie dla polskich miejscowości na polskiej wersji tej strony
  // (lib/seo/pl-city-copy). Wszędzie indziej undefined, a wywołujący wtedy go pomija — w
  // najgorszym razie brakuje więc akapitu, nigdy nie pojawia się akapit błędny.
  const plContext = plCityCopy("nowcast", lang, city);
  // Finnischer Absatz, nur fuer finnische Orte auf der finnischen Fassung dieser Seite
  // (lib/seo/fi-city-copy). Die gemeinsame finnische Reihe sagt „16 päivän ennuste" — ein
  // Horizontwort, das in NULL von 199 gemessenen Autovervollstaendigungslisten vorkommt;
  // gesucht werden 10 vrk und 15 vrk. undefined ueberall sonst, und ViewProse verwirft das.
  const fiContext = fiCityCopy("nowcast", lang, city);
  // Y el párrafo español para los municipios españoles, con la misma puerta: lengua `es`
  // Y país ES. Fuera de ahí devuelve undefined y ViewProse lo descarta.
  const esContext = esCityCopy("nowcast", lang, city);
  // Japanischer Absatz, nur fuer japanische Orte auf der japanischen Fassung
  // (lib/seo/ja-city-copy). Die gemeinsame Vorlage sagte 16日間 — ein Fenster, das in
  // NULL von 132 gemessenen Autovervollstaendigungslisten vorkommt. undefined
  // ueberall sonst, und ViewProse verwirft das.
  const jaContext = jaCityCopy("nowcast", lang, city);
  // Και το ίδιο για τους ελληνικούς τόπους στην ελληνική έκδοση. Η παράγραφος ηλιακής
  // γεωμετρίας βγαίνει από το γεωγραφικό πλάτος ΜΟΝΟ, άρα δύο πόλεις στον ίδιο παράλληλο
  // έμπαιναν στα αποτελέσματα με την ίδια περίοδο και χωρίς καμία ελληνική λέξη του
  // αντικειμένου. Ο νομός, ο τύπος κλίματος και η λέξη της όψης μπαίνουν από εδώ.
  // undefined σε κάθε άλλη γλώσσα και κάθε άλλη χώρα. Δες lib/seo/el-city-copy.
  const elContext = elCityCopy("nowcast", lang, city);
  // Und der russische Absatz fuer russische Orte auf der russischen Fassung. Derselbe
  // Grund wie bei den Schwesterschichten und ein eigener dazu: der sonnengeometrische
  // Absatz kommt aus dem BREITENGRAD allein, und 767 von 813 russischen Seiten druckten
  // ihren Ortsnamen ueberdies LATEINISCH. Tor: Sprache `ru` UND Land RU. Siehe
  // lib/seo/ru-city-copy; ueberall sonst undefined, und ViewProse verwirft das.
  const ruContext = ruCityCopy("nowcast", lang, city);
  // Och den svenska paragrafen, för svenska orter på den svenska versionen av den här sidan
  // (lib/seo/sv-city-copy). Den talar vyns egna MÄTTA svenska produktord — `regnradar`,
  // `pollenprognos` med björkens årscykel i stället för en uppräkning av datalagren,
  // i stället för `klimat`, `soltimmar` med december som det ord marknaden faktiskt lägger
  // till — och den nämner LÄNET, som varje svensk konkurrent bär och som våra sidor inte
  // nämnde någonstans i löpande text. undefined överallt annars, Finland och Åland
  // inräknade, och ViewProse kastar bort det.
  const svContext = svCityCopy("nowcast", lang, city);
  // Ve Turk yerlerinin Turkce sayfasi. Bu gorunumler bugune kadar enlemden turetilmis
  // ORTAK bir paragrafi tasiyordu — iki sayisi degismis ayni cumle. undefined her baska
  // dil ve ulkede atlanir. Bkz. lib/seo/tr-city-copy.
  const trContext = trCityCopy("nowcast", lang, city);

  return (
    <AdsAllowedProvider value={secondaryIndexable}>
    <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="space-y-4 pb-6">
      <SetPagePlace name={city.name} countryCode={city.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={prefix || "/"} className="crumb-link">{ps(lang, "common.weatherForecast")}</Link>
        <span className="mx-1.5">/</span>
        <Link href={weatherHref} className="crumb-link">{cityName}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{p("breadcrumb")}</span>
      </nav>

      <ViewHero view="nowcast" title={p(tk("h1"), { city: cityLabel, country: h1Land })} summary={summary} />

      {/* ── Big status tile: is it raining NOW? ─────────────────────────────── */}
      <section className="rounded-3xl glass p-5" aria-labelledby="rain-nowcast-now-heading">
        <h2 id="rain-nowcast-now-heading" className="mb-4 text-sm font-semibold text-ink">{p("nowHeading")}</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <HoverTip
            className="block sm:col-span-2 lg:col-span-2"
            ariaLabel={`${cur.rainingNow ? precipStatusLabel : p("statusDry")}${labelSep(lang)}${cur.rainingNow ? precipHeadline : p("statusDryHeadline")} · ${outlookLine}`}
            tip={{ label: cur.rainingNow ? precipStatusLabel : p("statusDry"), value: cur.rainingNow ? precipHeadline : p("statusDry"), sub: cur.rainingNow ? p("precipNow", { mm: nMm(cur.precipMm) }) : p("dryNote"), accent: statusColor }}
          >
            <div className="metric-tile flex h-full items-center gap-4 px-4 py-4 sm:px-5" style={{ borderColor: tint(statusColor, 35) }}>
              {/* Soft glow in the status colour — decoration only. */}
              <span aria-hidden className="pointer-events-none absolute -end-12 -top-16 size-44 rounded-full blur-3xl" style={{ background: tint(statusColor, 20) }} />
              <IconTile icon={StatusIcon} color={statusColor} size="xl" />
              <div className="relative min-w-0 flex-1">
                <div className="text-[11px] font-medium text-ink-dim">{cur.rainingNow ? precipStatusLabel : p("statusDry")}</div>
                <div className="mt-0.5 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{cur.rainingNow ? precipHeadline : p("statusDryHeadline")}</div>
                <div className="mt-0.5 text-[12px] text-ink-soft">{outlookLine}</div>
                {/* The next two hours at a glance: one segment per step, dry steps in the calm colour. */}
                {steps.length >= 2 && (
                  <div className="mt-3" dir="ltr" aria-hidden>
                    <div className="flex gap-1">
                      {steps.map((s) => {
                        const { active, col } = stepLook(s);
                        return <span key={s.time} className="h-1.5 flex-1 rounded-full" style={{ background: active ? col : tint(ACCENTS.good, 40) }} />;
                      })}
                    </div>
                    <div className="tnum mt-1 flex justify-between text-[10px] text-ink-dim">
                      <span>{clock(steps[0].time)}</span>
                      <span>{clock(steps[steps.length - 1].time)}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </HoverTip>
          <div className="metric-tile flex flex-col px-4 py-3.5">
            <div className="flex items-center gap-2">
              <IconTile icon={Droplets} color={INTENSITY_INK.moderate} size="sm" />
              <span className="min-w-0 truncate text-[11px] font-medium text-ink-dim" title={p("precipRate")}>{p("precipRate")}</span>
            </div>
            <div className="tnum mt-2 text-2xl font-semibold text-ink" dir="ltr">{nMm(cur.precipMm)} <span className="text-xs font-normal text-ink-dim">{p("mmPerH")}</span></div>
            {/* Intensity gauge: none / light / moderate / heavy as four equal bands, the marker on the current rate. */}
            <div className="relative mt-auto pt-3" dir="ltr" aria-hidden>
              <div className="flex h-1.5 gap-0.5 overflow-hidden rounded-full">
                {(["none", "light", "moderate", "heavy"] as const).map((band) => (
                  <span key={band} className="flex-1" style={{ background: tint(INTENSITY_COLOR[band], band === "none" ? 35 : 75) }} />
                ))}
              </div>
              <span className="absolute top-3 size-2.5 -translate-x-1/2 -translate-y-0.5 rounded-full border-2 border-white shadow" style={{ left: `${gaugePct}%`, background: statusColor }} />
            </div>
            <div className="mt-2 text-[11px] text-ink-dim">{p("peakLabel")}: <span className="tnum font-medium text-ink-soft" dir="ltr">{nMm(data.peakRateMmH)} {p("mmPerH")}</span></div>
          </div>
          <div className="metric-tile flex flex-col px-4 py-3.5">
            <div className="flex items-center gap-2">
              <IconTile icon={Thermometer} color={tempColor} size="sm" />
              <span className="min-w-0 truncate text-[11px] font-medium text-ink-dim" title={p("temperature")}>{p("temperature")}</span>
            </div>
            <div className="tnum mt-2 text-2xl font-semibold text-ink">{n(cur.tempC, 0)}<span className="text-sm">°</span></div>
            <div className="mt-auto pt-3">
              <div className="flex items-baseline justify-between gap-2 text-[11px] text-ink-dim">
                <span className="min-w-0 truncate">{p("humidity")}</span>
                <span className="tnum font-medium text-ink-soft" dir="ltr">{cur.humidity != null ? `${n(cur.humidity)} %` : "—"}</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full" style={{ background: tint(ACCENTS.info, 14) }} aria-hidden>
                {humidityPct != null && <div className="h-full rounded-full" style={{ width: `${humidityPct}%`, background: `linear-gradient(90deg, ${tint(ACCENTS.teal, 70)}, ${ACCENTS.info})` }} />}
              </div>
            </div>
          </div>
        </div>
        {data.degraded && <p className="mt-3 text-[12px] text-ink-dim">{p("degradedNote")}</p>}
      </section>

      {/* ── Rain radar around the city (map loads lazily near the viewport) ─── */}
      {radar}

      {/* ── Nowcast timeline (the hero) ─────────────────────────────────────── */}
      {steps.length >= 2 && (
        <section className="rounded-3xl glass p-5" aria-labelledby="rain-nowcast-timeline-heading">
          <div className="mb-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
            <h2 id="rain-nowcast-timeline-heading" className="text-sm font-semibold text-ink">{p("timelineHeading")}</h2>
            <div className="flex flex-wrap items-center gap-2">
              {/* Die Summe ueber das Fenster — aus zwoelf Balken nicht abzulesen, und die Zahl,
                  nach der man entscheidet, ob der Schirm mitkommt. */}
              {stepTotalMm > 0 && (
                <StatusPill color={ACCENTS.info}>
                  {p("totalLabel")} <span className="tnum" dir="ltr">{nMm(stepTotalMm)} {p("mm")}</span>
                </StatusPill>
              )}
              <StatusPill color={statusColor}>{outlookPill}</StatusPill>
            </div>
          </div>
          <p className="mb-4 text-[12px] leading-relaxed text-ink-dim">{data.degraded ? p("timelineNoteHourly") : p("timelineNote")}</p>
          <ScrubOverlay ariaLabel={p("timelineHeading")} cols={stepCols}>
            <div dir="ltr">
              {(startIdx >= 0 || stopIdx >= 0) && (
                <div className="mb-1.5 flex h-5 gap-1 sm:gap-1.5">
                  {steps.map((s, i) => {
                    const mark = i === startIdx ? "start" : i === stopIdx ? "stop" : null;
                    const c = mark === "start" ? ACCENTS.info : ACCENTS.good;
                    return (
                      <div key={s.time} className="relative flex flex-1 justify-center">
                        {mark && (
                          <span className="absolute whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold" style={{ background: tint(c, 16), color: c, boxShadow: `inset 0 0 0 1px ${tint(c, 30)}` }}>
                            {mark === "start" ? p("startMarker") : p("stopMarker")}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
              <div className="relative">
                <div className="flex h-32 gap-1 sm:gap-1.5">
                  {steps.map((s, i) => {
                    const val = s.precipMm ?? 0;
                    const { active, col } = stepLook(s);
                    const mark = i === startIdx || i === stopIdx;
                    // A wet step with a trace amount still gets a visible pill; a dry step shows only its track.
                    const h = val > 0 ? Math.max(10, (val / maxStep) * 100) : active ? 10 : 0;
                    return (
                      <div key={s.time} className="flex flex-1 justify-center">
                        <div className="relative h-full w-full max-w-9 overflow-hidden rounded-full" style={{ background: tint(ACCENTS.info, mark ? 14 : 8), boxShadow: `inset 0 0 0 1px ${tint(mark ? col : ACCENTS.info, mark ? 40 : 10)}` }}>
                          {h > 0 && <div className="absolute inset-x-0 bottom-0 rounded-full" style={{ height: `${h}%`, background: `linear-gradient(to top, ${col}, ${tint(col, 60)})` }} />}
                        </div>
                      </div>
                    );
                  })}
                </div>
                {allDry && (
                  <div className="pointer-events-none absolute inset-0 grid place-items-center px-3">
                    <span className="inline-flex max-w-full items-center gap-2 rounded-2xl px-3.5 py-2 text-center text-[12px] font-semibold text-balance backdrop-blur-md" style={{ color: ACCENTS.good, background: tint(ACCENTS.good, 12), boxShadow: `inset 0 0 0 1px ${tint(ACCENTS.good, 30)}` }}>
                      <UmbrellaOff className="size-4 shrink-0" aria-hidden />
                      {p("dryWindow")}
                    </span>
                  </div>
                )}
              </div>
              {anyActive && (
                <div className="mt-1.5 flex gap-1 sm:gap-1.5">
                  {steps.map((s) => (
                    <span key={s.time} className="tnum min-w-0 flex-1 whitespace-nowrap text-center text-[10px] font-medium text-ink-soft">{s.precipMm != null && s.precipMm > 0 ? nMm(s.precipMm) : ""}</span>
                  ))}
                </div>
              )}
              <div className="mt-2 flex gap-1 sm:gap-1.5">
                {steps.map((s, i) => (
                  <span key={s.time} className="tnum min-w-0 flex-1 whitespace-nowrap text-center text-[10px] font-medium text-ink-soft">{i % 2 === 0 ? clock(s.time) : ""}</span>
                ))}
              </div>
            </div>
          </ScrubOverlay>
          {/* Die Reihe als Satz: zusammenhaengende Strecken derselben Stufe mit ihrer Uhrzeit. */}
          {stepSpansText && <p className="sr-only">{stepSpansText}</p>}
          <div className="mt-2 text-[10px] text-ink-dim">{p("mm")} {data.degraded ? p("perHour") : p("perStep", { min: stepUnit })}</div>
        </section>
      )}

      <AdInArticle />

      {/* ── Hourly rain probability ─────────────────────────────────────────── */}
      {hours.length >= 3 && (
        <section className="rounded-3xl glass p-5" aria-labelledby="rain-nowcast-prob-heading">
          <div className="mb-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
            <h2 id="rain-nowcast-prob-heading" className="text-sm font-semibold text-ink">{p("probHeading")}</h2>
            <div className="flex flex-wrap items-center gap-2">
              {/* Das Gegenstueck zur Spitze: die laengste Strecke, die planbar trocken bleibt.
                  Und wenn es KEINE gibt, steht das auch da: wer einen Spaziergang legen will,
                  braucht die negative Antwort genauso, und ohne sie fehlt die Pille einfach —
                  ein Loch, das wie ein Ausfall aussieht. Die Schwesteransicht
                  (ForecastConfidence, `reliableNone`) macht es genau so; `dryHoursNone` war in
                  34 Sprachen uebersetzt und hatte bis v1.37.32 keine Rendering-Stelle. */}
              {longestDryRun ? (
                <StatusPill color={ACCENTS.good}>
                  {p("dryHours")} <span className="tnum" dir="ltr">{numRange(hourClock(longestDryRun.from), hourClock(longestDryRun.to), lang)}</span>
                </StatusPill>
              ) : (
                <StatusPill color={ACCENTS.bad}>{p("dryHoursNone")}</StatusPill>
              )}
              <StatusPill color={peakProb > 0 ? probInk(peakProb) : ACCENTS.good}>
                {p("peakLabel")} <span className="tnum" dir="ltr">{n(peakProb)} %</span>
              </StatusPill>
            </div>
          </div>
          <p className="mb-4 text-[12px] leading-relaxed text-ink-dim">{p("probNote")}</p>
          <ScrubOverlay
            ariaLabel={p("probHeading")}
            cols={hours.map((hr, i) => ({
              xPct: ((i + 0.5) / hours.length) * 100,
              accent: probInk(hr.probabilityPct ?? 0),
              content: {
                label: hourClock(hr.time),
                value: `${hr.probabilityPct != null ? n(hr.probabilityPct) : "—"} %`,
                sub: hr.precipMm != null && hr.precipMm > 0 ? `${nMm(hr.precipMm)} ${p("mm")}` : p("intensity_none"),
                accent: probInk(hr.probabilityPct ?? 0),
              },
            }))}
          >
            <div dir="ltr">
              <div className="flex gap-1 sm:gap-1.5">
                {hours.map((hr) => {
                  const prob = hr.probabilityPct ?? 0;
                  return (
                    <span key={hr.time} className={`tnum min-w-0 flex-1 whitespace-nowrap text-center text-[10px] ${prob > 0 ? "font-semibold text-ink" : "text-ink-dim"}`}>
                      {hr.probabilityPct != null ? `${n(prob)}%` : "—"}
                    </span>
                  );
                })}
              </div>
              <div className="relative mt-1.5">
                {[25, 50, 75].map((g) => (
                  <div key={g} aria-hidden className="pointer-events-none absolute inset-x-0 border-t border-dashed" style={{ bottom: `${g}%`, borderColor: tint(ACCENTS.info, 16) }} />
                ))}
                <div className="relative flex h-24 gap-1 sm:gap-1.5">
                  {hours.map((hr) => {
                    const prob = hr.probabilityPct ?? 0;
                    const col = probColor(prob);
                    return (
                      <div key={hr.time} className="flex flex-1 justify-center">
                        <div className="relative h-full w-full max-w-9 overflow-hidden rounded-full" style={{ background: tint(ACCENTS.info, 8), boxShadow: `inset 0 0 0 1px ${tint(ACCENTS.info, 10)}` }}>
                          {prob > 0 && <div className="absolute inset-x-0 bottom-0 rounded-full" style={{ height: `${Math.max(8, prob)}%`, background: `linear-gradient(to top, ${col}, ${tint(col, 60)})` }} />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="mt-2 flex gap-1 sm:gap-1.5">
                {hours.map((hr, i) => (
                  <span key={hr.time} className={`tnum min-w-0 flex-1 whitespace-nowrap text-center text-[10px] font-medium text-ink-soft ${i % 2 === 1 ? "max-sm:invisible" : ""}`}>{hourClock(hr.time)}</span>
                ))}
              </div>
            </div>
          </ScrubOverlay>
          {/* Die Stundenreihe als Satz — die Balkenhoehe ist fuer einen Screenreader nichts. */}
          <p className="sr-only">{probText}</p>
          <div className="mt-2 text-[10px] text-ink-dim">{p("probAxis")}</div>
        </section>
      )}

      {/* ── Weiter erkunden: Ansichten dieser Stadt, dieselbe Ansicht anderswo ─── */}
      <ExploreMore heading={ps(lang, "common.exploreMore")}>
        <ExploreGroup label={ps(lang, "common.moreFor", { city: cityName })}>
          {cityMoreForLinks(city, lang, "nowcast").map((l) => (
            <Link key={l.view} href={l.href} className="chip">{l.label}</Link>
          ))}
        </ExploreGroup>
        {others.length > 0 && (
          <ExploreGroup label={`${p("breadcrumb")} · ${country}`}>
            {others.map((c) => (
              <Link key={c.name} href={`${prefix}${cityPath(c).replace("/weather/", "/rain-nowcast/")}`} className="chip-icon">
                <Flag code={city.countryCode} className="-ms-0.5" />
                {localizedCity(c.name, lang, c.countryCode)}
              </Link>
            ))}
          </ExploreGroup>
        )}
        <WorldViewStrip lang={lang} view="rain-nowcast" heading={ps(lang, "common.worldwide")} prefix={prefix} asGroup />
      </ExploreMore>



      {/* This place's own paragraphs, moved here from under the hero (v1.26.11): see ViewProse. */}
      <ViewProse paragraphs={[siteStory, sunContext, deContext, alpineContext, usContext, gbContext, frContext, maghrebContext, ptContext, brContext, lusoContext, capContext, naContext, auContext, nlContext, plContext, fiContext, itContext, esContext, jaContext, elContext, ruContext, svContext, trContext, daContext]} />
      <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <p className="px-1 text-[11px] leading-relaxed text-ink-dim">{p("source")}</p>
      <Link href={`${prefix}/about`} className="block px-1 py-1 text-[11px] text-ink-dim transition hover:text-ink-soft">{ps(lang, "common.freshness")}</Link>
    </div>
    </AdsAllowedProvider>
  );
}

/** Small outlook pill beside a chart heading. */
function StatusPill({ color, children }: { color: string; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold" style={{ color, background: tint(color, 13), boxShadow: `inset 0 0 0 1px ${tint(color, 28)}` }}>
      <span className="size-1.5 rounded-full" style={{ background: color }} aria-hidden />
      {children}
    </span>
  );
}

/** Where a rate sits on the gauge: the four intensity bands (see intensityOf) get a quarter each,
 *  so a light shower is not squashed against zero by a 20 mm/h downpour scale. */
function rateGaugePct(mmPerHour: number | null): number {
  if (mmPerHour == null || mmPerHour <= 0) return 0;
  const edges = [0, 0.1, 2.5, 7.6, 20];
  for (let b = 0; b < 4; b++) {
    if (mmPerHour < edges[b + 1]) return (b + (mmPerHour - edges[b]) / (edges[b + 1] - edges[b])) * 25;
  }
  return 100;
}

/** Probability → bar colour, deepening with the chance. */
function probColor(pct: number): string {
  return pct >= 60 ? INTENSITY_COLOR.heavy : pct >= 30 ? INTENSITY_COLOR.moderate : INTENSITY_COLOR.light;
}

/** The same step as text colour (pill, tooltip). */
function probInk(pct: number): string {
  return pct >= 60 ? INTENSITY_INK.heavy : pct >= 30 ? INTENSITY_INK.moderate : INTENSITY_INK.light;
}

/** Local mirror of the data layer's rate → band mapping, for per-bar colouring on the client-free
 *  server render (kept in sync with rainIntensity in nowcast-server.ts). */
function intensityOf(mmPerHour: number | null): RainIntensity {
  if (mmPerHour == null || mmPerHour < 0.1) return "none";
  if (mmPerHour < 2.5) return "light";
  if (mmPerHour < 7.6) return "moderate";
  return "heavy";
}
