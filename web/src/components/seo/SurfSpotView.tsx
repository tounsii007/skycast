// Named surf-break entity page body — rendered by /surf-spots/<slug> and its /<lang>/ twins.
// Server component, ISR. A curated break (see lib/seo/surf-spots.ts) with its own editorial
// identity — break type, skill level, a short hook — over the SAME Open-Meteo marine sea-state the
// coordinate-driven /surf-weather/<city> pages use (getSurfCached): total wave height & period,
// swell split from wind-wave, wave direction and sea-surface temperature, a coarse surf-quality
// read and a 5-day wave outlook. Marine labels come from the shared surf.* keys; the break-identity
// chrome from surfspot.*. English is canonical; untranslated languages fall back through ps().
import Link from "next/link";
import { dtf } from "@/lib/intl-cache";
import { weekdayShortInPhrase } from "@/lib/weekday-in-phrase";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { WeatherExample } from "@/components/weather/WeatherExample";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { nearestNamedPlace } from "@/lib/db/seo";
import { localizedCountry, localizedCity } from "@/lib/place-i18n";
import { surfQuality } from "@/lib/surf-server";
import { getSurfCached } from "@/lib/seo/surf-cached";
import { getSurfWindCached } from "@/lib/seo/surf-wind-cached";
import { getSurfTideCached } from "@/lib/seo/surf-tide-cached";
import { getSurfCurrentCached } from "@/lib/seo/surf-current-cached";
import { getSurfClimateCached } from "@/lib/seo/surf-climate-cached";
import { windShore, type WindShore } from "@/lib/surf-wind";
import { currentStrength, type CurrentStrength } from "@/lib/surf-current";
import { SurfSstStrip } from "@/components/seo/SurfSstStrip";
import { SurfWindDial } from "@/components/seo/SurfWindDial";
import { SurfTideCurve } from "@/components/seo/SurfTideCurve";
import { SurfSeasonStrip } from "@/components/seo/SurfSeasonStrip";
import { peakSeason, seasonArc } from "@/lib/seo/surfspot-season";
import { hasSurfData } from "@/lib/seo/data-quality";
import { resolveSurfSpot, nearbySurfSpots, type SurfSpot } from "@/lib/seo/surf-spots";
import { cityVerticalContext } from "@/lib/seo/city-vertical-context";
import { localizedSurfBlurb } from "@/lib/seo/surfspot-blurbs";
import { surfDescOverride } from "@/lib/seo/surf-desc-overrides";
import { composeMetaDesc } from "@/lib/seo/meta-description";
import { slugify } from "@/lib/slug";
import { localizedSurfSpotName } from "@/lib/seo/surf-names-l10n";
import { compass, fmtNum, speedUnit } from "@/lib/units";
import { ACCENTS, tint } from "@/lib/colors";
import { HoverTip } from "@/components/ui/chart-tooltip";
import { ScrubOverlay, type ScrubCol } from "@/components/ui/ScrubOverlay";
import { trailLd, webPageLd, datasetLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { dsVars } from "@/lib/seo/dataset-variables";
import { FaqList } from "@/components/seo/FaqList";
import { ViewProse } from "@/components/seo/ViewProse";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { SurfWaveHero } from "@/components/seo/SurfWaveHero";
import { BCP47, isRtlLang, localizedHreflang, OG_LOCALE, type PageLang } from "@/lib/seo/i18n-seo";
import { dayColumnLabel } from "@/lib/day-column";
import { hasSurfSpotLocale } from "@/lib/seo/surfspot-i18n";
import { SITE_URL } from "@/lib/site";
import { wideRange, labelSep } from "@/lib/i18n-punctuation";
import { nlSurfSpotCopy } from "@/lib/seo/nl-beach-copy";

const SEA = ACCENTS.teal;
const SWELL = ACCENTS.info;

// Die fuenf Guetestufen als Farbrampe - dieselbe Rampe wie auf der Schwester-Ansicht
// (SurfWeather), damit ein Spot und die Stadt daneben nicht verschieden aussehen.
const TIER_COLOR: Record<string, string> = {
  flat: ACCENTS.info,
  poor: ACCENTS.info,
  fair: ACCENTS.mod,
  good: ACCENTS.good,
  epic: ACCENTS.teal,
};

// Shore band → tint colour, i18n label suffix and note family (green offshore → red onshore).
const SHORE_META: Record<WindShore, { color: string; band: string; note: "offshore" | "cross" | "onshore" }> = {
  offshore: { color: ACCENTS.good, band: "offshore", note: "offshore" },
  "cross-offshore": { color: ACCENTS.teal, band: "crossOffshore", note: "offshore" },
  cross: { color: ACCENTS.mod, band: "cross", note: "cross" },
  "cross-onshore": { color: ACCENTS.warn, band: "crossOnshore", note: "onshore" },
  onshore: { color: ACCENTS.bad, band: "onshore", note: "onshore" },
};

// Current strength → tint colour (calm slack = green, strong = red warning).
const CURRENT_COLOR: Record<CurrentStrength, string> = {
  slack: ACCENTS.good,
  weak: ACCENTS.teal,
  moderate: ACCENTS.mod,
  strong: ACCENTS.bad,
};

/** Localized, lowercased break/skill phrases for inline use in prose (summary + FAQ). */
function inlineBreak(spot: SurfSpot, lang: PageLang): string {
  return ps(lang, `surfspot.break.${spot.break}`).toLowerCase();
}
function inlineSkill(spot: SurfSpot, lang: PageLang): string {
  return ps(lang, `surfspot.skill.${spot.skill}`).toLowerCase();
}

export async function SurfSpotView({ slug, lang }: { slug: string; lang: PageLang }) {
  const spot = resolveSurfSpot(slug);
  if (!spot) return null; // the route calls notFound() before rendering; this satisfies the type

  const bcp = BCP47[lang];
  const prefix = lang === "en" ? "" : `/${lang}`;
  const country = localizedCountry(spot.countryCode, lang, countryName(spot.countryCode));
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, k, vars);
  const s = (k: string, vars?: Record<string, string | number>) => ps(lang, `surf.${k}`, vars);
  const n = (v: number | null, digits = 0) => (v == null ? "—" : fmtNum(v, bcp, { maximumFractionDigits: digits }));
  const mtr = (v: number | null) => (v == null ? "—" : `${fmtNum(v, bcp, { maximumFractionDigits: 1 })} m`);
  const sec = (v: number | null) => (v == null ? "—" : `${fmtNum(v, bcp, { maximumFractionDigits: 0 })} s`);
  const dir = (v: number | null) => (v == null ? "—" : compass(v, lang));

  const path = `${prefix}/surf-spots/${slug}`;
  const [data, wind, tide, current, climate, nearestCity] = await Promise.all([
    getSurfCached(spot.lat, spot.lon),
    getSurfWindCached(spot.lat, spot.lon),
    getSurfTideCached(spot.lat, spot.lon),
    getSurfCurrentCached(spot.lat, spot.lon),
    getSurfClimateCached(spot.lat, spot.lon),
    nearestNamedPlace(spot.lat, spot.lon).catch(() => null), // DB down → no area link
  ]);
  const rtl = isRtlLang(lang);
  // Standard weather for the town nearest the break — a real crawlable cross-link into the city
  // family (and a useful "what's the weather like there" jump for the reader).
  const areaHref = nearestCity ? `${prefix}${cityPath(nearestCity)}` : null;
  const areaLabel = nearestCity ? p("surfspot.areaWeather", { place: localizedCity(nearestCity.name, lang, nearestCity.countryCode) }) : null;

  const breakLabel = p(`surfspot.break.${spot.break}`);
  const skillLabel = p(`surfspot.skill.${spot.skill}`);
  // The self-exclusion matches on the ENGLISH name the pool is keyed by — not the display name.
  const nearby = nearbySurfSpots(spot.lat, spot.lon, 8, spot.name);
  // Every visible rendering of the break goes through the native name; only slugs, lookups and the
  // nearby self-exclusion keep the English spelling. See surf-names-l10n.ts.
  const spotName = localizedSurfSpotName(slug, spot.name, lang);
  // Flagship breaks carry a hand-written lead instead of the generated blurb; everything else
  // keeps the blurb. See surf-desc-overrides.ts.
  const descOverride = surfDescOverride(slug, lang, spotName);

  // No sea state (sheltered / micro-scale break, or the marine grid missed it) → a friendly notice
  // plus the nearby list, rather than an empty page. The metadata gate noindexes this case.
  if (!data || !hasSurfData(data)) {
    return (
      <div dir={rtl ? "rtl" : "ltr"} className="space-y-4 pb-6">
        <SetPagePlace name={spotName} countryCode={spot.countryCode} />
        <SurfWaveHero eyebrow={p("surfspot.breadcrumb")} title={p("surfspot.h1", { spot: spotName })} summary={p("surfspot.unavailable", { spot: spotName })} dir={rtl ? "rtl" : "ltr"} />
        {!data && <WeatherExample place={{ latitude: spot.lat, longitude: spot.lon }} refreshRoute />}
        {nearby.length > 0 && (
          <NearbySection spots={nearby} prefix={prefix} heading={p("surfspot.nearby")} lang={lang} />
        )}
      </div>
    );
  }

  const cur = data.current;
  const q = data.quality;
  const qTier = q?.tier ?? "flat";
  const qLabel = s(`quality.${qTier}`);

  const summary = p("surfspot.summary", {
    spot: spotName,
    country,
    quality: qLabel.toLowerCase(),
    wave: mtr(cur.waveH),
    period: sec(cur.waveP),
  });

  // Wind vs swell → offshore/onshore. Reference the swell direction (fall back to total wave, then
  // the day's dominant), so a flat, direction-less sea simply yields no read.
  const swellFrom = cur.swellDir ?? cur.waveDir ?? data.days.find((d) => d.waveDirDeg != null)?.waveDirDeg ?? null;
  const windFrom = wind?.dirFrom ?? null;
  const sh = windShore(windFrom, swellFrom);
  const shMeta = sh ? SHORE_META[sh.shore] : null;
  const kmh = (v: number | null | undefined) => (v == null ? "—" : `${fmtNum(v, bcp, { maximumFractionDigits: 0 })} ${speedUnit("metric", lang)}`);
  const kmh1 = (v: number | null | undefined) => (v == null ? "—" : `${fmtNum(v, bcp, { maximumFractionDigits: 1 })} ${speedUnit("metric", lang)}`);
  const hm = (t: string) => dtf(bcp, { hour: "2-digit", minute: "2-digit" }).format(new Date(t));
  const degC = (v: number) => `${fmtNum(v, bcp, { maximumFractionDigits: 1 })} °C`;

  // Curated best season (peak months). Contiguous runs get a compact "Apr – Oct" label.
  const curStrength = current ? currentStrength(current.velKmh) : null;
  const curColor = curStrength ? CURRENT_COLOR[curStrength] : null;
  const season = peakSeason(slug);
  const arc = season ? seasonArc(season) : null;
  const monShort = (m: number) => dtf(bcp, { month: "short" }).format(new Date(2020, m - 1, 1));
  const seasonLabel = arc ? wideRange(monShort(arc.start), monShort(arc.end), lang) : null;

  // Evergreen, per-break context: the swell-generating belt — see city-vertical-context.ts.
  const sunContext = cityVerticalContext("surf", lang as never, { name: spotName, lat: spot.lat, countryCode: spot.countryCode });
  // Nederlandse alinea voor de twee Nederlandse surfplekken (lib/seo/nl-beach-copy). Zij kijkt
  // bewust naar iets anders dan de strandalinea van dezelfde plaats: /beach-weather/domburg en
  // /surf-spots/domburg staan één klik uit elkaar en mogen niet hetzelfde zeggen.
  const nlContext = nlSurfSpotCopy(slug, lang, spot.countryCode, spotName);

  const updatedIso = new Date().toISOString();

  const faqs = [
    { q: p("surfspot.faqQ1", { spot: spotName }), a: p("surfspot.faqA1", { spot: spotName, wave: mtr(cur.waveH), period: sec(cur.waveP), quality: qLabel.toLowerCase(), break: inlineBreak(spot, lang), skill: inlineSkill(spot, lang) }) },
    { q: p("surfspot.faqQ2", { spot: spotName }), a: p("surfspot.faqA2", { spot: spotName, country, break: inlineBreak(spot, lang) }) },
    { q: p("surfspot.faqQ3", { spot: spotName }), a: p("surfspot.faqA3", { spot: spotName }) },
  ];

  const ld = jsonLdScript([
    trailLd([
      { name: ps(lang, "common.weatherForecast"), url: prefix || "/" },
      { name: p("surfspot.breadcrumb"), url: `${prefix}/surf-spots` },
      { name: spotName, url: path },
    ]),
    webPageLd({ path, name: p("surfspot.h1", { spot: spotName }), description: p("surfspot.metaDesc", { spot: spotName, country }), dateModified: updatedIso, inLanguage: bcp }),
    datasetLd({
      name: p("surfspot.metaTitle", { spot: spotName }),
      description: p("surfspot.metaDesc", { spot: spotName, country }),
      path,
      variables: dsVars(lang, ["Wave height (m)", "Wave period (s)", "Swell height (m)", "Wind-wave height (m)", "Sea-surface temperature (°C)"]),
      dateModified: updatedIso,
      inLanguage: bcp,
    }),
    faqLd(faqs),
  ]);

  // ── Der 5-Tage-Ausblick, jetzt nach GUETE eingestuft ──────────────────────────────────
  // Die Balken waren binaer gefaerbt: lange Periode oder nicht. Diese Seite rechnet oben aber
  // schon surfQuality() fuer ihre Kopfzeile - und der Ausblick darunter ignorierte sie und
  // erfand eine zweite, groebere Regel. Jetzt liest er dieselbe: Hoehe UND Periode zusammen,
  // in fuenf Stufen, wie die Schwester-Ansicht es fuer ihre Stundenreihe tut.
  const days = data.days.filter((d) => d.waveMaxM != null);
  const maxWave = Math.max(0.5, ...days.map((d) => d.waveMaxM ?? 0));
  // `weekdayShortInPhrase`, nicht `dtf(..., {weekday:"short"})`: der Tag steht hier HINTER
  // einem Etikett bzw. einer Praeposition, also in Satzstellung. CLDR haelt dafuer eine
  // eigene Form, und in Lettisch unterscheidet sie sich in der Grossschreibung
  // („ceturtd." statt „Ceturtd."). Siehe lib/weekday-in-phrase.ts.
  const wd = (date: string) => weekdayShortInPhrase(new Date(`${date}T12:00:00`), bcp);
  // Der AUSGESCHRIEBENE Tag fuer die nur VORGELESENEN Saetze. `wd` ist die Abkuerzung,
  // weil eine Spalte oder Pille schmal ist — ein sr-only-Absatz hat keine Breite. ICU
  // liefert fuer Japanisch 「木」 und Koreanisch 「목」, je ein einzelnes Zeichen, und eine
  // Vorlesestimme liest das isolierte 木 als „ki": „Baum". Estnisch bekommt den blanken
  // Buchstaben „N", Litauisch „kt". Siehe v1.37.34, wo dasselbe fuer SkiView behoben wurde.
  const spokenDay = (date: string) => dtf(bcp, { weekday: "long" }).format(new Date(`${date}T12:00:00`));
  const dayTier = (d: { waveMaxM: number | null; wavePeriodMaxS: number | null }) => surfQuality(d.waveMaxM, d.wavePeriodMaxS)?.tier ?? "flat";
  const dayColor = (d: { waveMaxM: number | null; wavePeriodMaxS: number | null }) => TIER_COLOR[dayTier(d)];
  const outlookCols: ScrubCol[] = days.map((d, i) => ({
    xPct: ((i + 0.5) / days.length) * 100,
    accent: dayColor(d),
    content: {
      label: wd(d.date),
      // Die Stufe steht in der Unterzeile: die Balkenfarbe bekommt damit ihr Wort.
      value: `${mtr(d.waveMaxM)} · ${s(`quality.${dayTier(d)}`)}`,
      sub: `${s("period")}${labelSep(lang)}${sec(d.wavePeriodMaxS)}${d.waveDirDeg != null ? ` · ${dir(d.waveDirDeg)}` : ""}`,
      accent: dayColor(d),
    },
  }));
  // Der beste Tag des Fensters nach GUETE - bei Gleichstand der mit der laengeren Periode, denn
  // sauberer Grundseegang ist bei gleicher Stufe die bessere Session. Stumm, wenn es der erste
  // Tag ist: den beschreibt die Kachel oben schon.
  const TIER_RANK = ["flat", "poor", "fair", "good", "epic"];
  const bestIdx = days.reduce((best, d, i) => {
    const rank = (x: typeof d) => TIER_RANK.indexOf(dayTier(x));
    const better = rank(d) > rank(days[best]) || (rank(d) === rank(days[best]) && (d.wavePeriodMaxS ?? 0) > (days[best].wavePeriodMaxS ?? 0));
    return better ? i : best;
  }, 0);
  const bestDay = days.length >= 2 && bestIdx > 0 ? days[bestIdx] : null;
  // Der Ausblick als Satz: je Tag Hoehe, Periode, Richtung und Stufe.
  const outlookText = days
    .map((d) => `${spokenDay(d.date)}${labelSep(lang)}${mtr(d.waveMaxM)}, ${s("period")} ${sec(d.wavePeriodMaxS)}${d.waveDirDeg != null ? `, ${dir(d.waveDirDeg)}` : ""} — ${s(`quality.${dayTier(d)}`)}`)
    .join(". ");

  return (
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-4 pb-6">
      <SetPagePlace name={spotName} countryCode={spot.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={prefix || "/"} className="crumb-link">{ps(lang, "common.weatherForecast")}</Link>
        <span className="mx-1.5">/</span>
        <Link href={`${prefix}/surf-spots`} className="crumb-link">{p("surfspot.breadcrumb")}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{spotName}</span>
      </nav>

      <SurfWaveHero eyebrow={p("surfspot.breadcrumb")} title={p("surfspot.h1", { spot: spotName })} summary={summary} dir={rtl ? "rtl" : "ltr"} />

      {/* ── About the break ─────────────────────────────────────────────────── */}
      <section className="rounded-3xl glass p-5" aria-labelledby="surf-spot-view-surfspot-break-info">
        <h2 id="surf-spot-view-surfspot-break-info" className="text-sm font-semibold text-ink">{p("surfspot.breakInfo")}</h2>
        <p className="mt-1.5 text-[13px] leading-relaxed text-ink-dim">{descOverride ?? localizedSurfBlurb(spot.blurb, lang)}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-ink" style={{ background: tint(SEA, 16) }}>
            <span className="text-ink-dim">{p("surfspot.breakType")}:</span> {breakLabel}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-ink" style={{ background: tint(SWELL, 16) }}>
            <span className="text-ink-dim">{p("surfspot.skillLevel")}:</span> {skillLabel}
          </span>
          <span className="chip-icon">
            {country}
          </span>
        </div>
      </section>

      {/* ── Best season ─────────────────────────────────────────────────────── */}
      {season && (
        <section className="rounded-3xl glass p-5" aria-labelledby="surf-spot-view-surfspot-season-heading">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="surf-spot-view-surfspot-season-heading" className="text-sm font-semibold text-ink">{p("surfspot.season.heading")}</h2>
            {seasonLabel && (
              <span className="rounded-full px-2.5 py-1 text-[11px] font-semibold text-ink" style={{ background: tint(SWELL, 18) }}>{seasonLabel}</span>
            )}
          </div>
          <div className="text-ink-soft">
            <SurfSeasonStrip months={season} bcp={bcp} color={SWELL} ariaLabel={`${p("surfspot.season.heading")}${seasonLabel ? `: ${seasonLabel}` : ""}`} />
          </div>
          <p className="mt-3 text-[12px] leading-relaxed text-ink-dim">{p("surfspot.season.note")}</p>
        </section>
      )}

      {/* ── Water temperature by month (SST climatology) ────────────────────── */}
      {climate && (
        <section className="rounded-3xl glass p-5" aria-labelledby="surf-spot-view-surfspot-sst-heading">
          <h2 id="surf-spot-view-surfspot-sst-heading" className="mb-3 text-sm font-semibold text-ink">{p("surfspot.sst.heading")}</h2>
          <div className="text-ink-soft">
            <SurfSstStrip monthly={climate.monthly} minM={climate.minM} maxM={climate.maxM} bcp={bcp} ariaLabel={p("surfspot.sst.heading")} />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:max-w-md">
            <div className="metric-tile px-3.5 py-3">
              <div className="hyphens-auto text-[11px] font-medium text-ink-dim [overflow-wrap:break-word]">{p("surfspot.sst.warmest")}</div>
              <div className="tnum mt-1 text-xl font-semibold text-ink">{degC(climate.maxM)}</div>
              <div className="mt-0.5 text-[11px] capitalize text-ink-dim">{monShort(climate.warmMonth)}</div>
            </div>
            <div className="metric-tile px-3.5 py-3">
              <div className="hyphens-auto text-[11px] font-medium text-ink-dim [overflow-wrap:break-word]">{p("surfspot.sst.coldest")}</div>
              <div className="tnum mt-1 text-xl font-semibold text-ink">{degC(climate.minM)}</div>
              <div className="mt-0.5 text-[11px] capitalize text-ink-dim">{monShort(climate.coldMonth)}</div>
            </div>
          </div>
          <p className="mt-3 text-[12px] leading-relaxed text-ink-dim">{p("surfspot.sst.note")}</p>
        </section>
      )}

      {/* ── Now: quality + wave / swell / wind-wave / temperature ───────────── */}
      <section className="rounded-3xl glass p-5" aria-labelledby="surf-spot-view-now-heading">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="surf-spot-view-now-heading" className="text-sm font-semibold text-ink">{s("nowHeading")}</h2>
          <span className="rounded-full px-2.5 py-1 text-[11px] font-semibold text-ink" style={{ background: tint(SEA, 18) }}>
            {s("qualityLabel")}{labelSep(lang)}{qLabel}
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <HoverTip className="block" ariaLabel={`${s("waveHeight")}${labelSep(lang)}${mtr(cur.waveH)} · ${s("period")}${labelSep(lang)}${sec(cur.waveP)} · ${dir(cur.waveDir)}`} tip={{ label: s("waveHeight"), value: mtr(cur.waveH), sub: s("waveHeightNote"), accent: SEA }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="hyphens-auto text-[11px] font-medium text-ink-dim [overflow-wrap:break-word]">{s("waveHeight")}</div>
              <div className="tnum mt-1 text-2xl font-semibold text-ink">{mtr(cur.waveH)}</div>
              <div className="mt-0.5 text-[11px] text-ink-dim">{s("period")}{labelSep(lang)}{sec(cur.waveP)} · {dir(cur.waveDir)}</div>
            </div>
          </HoverTip>
          <HoverTip className="block" ariaLabel={`${s("swell")}${labelSep(lang)}${mtr(cur.swellH)} · ${sec(cur.swellP)} · ${dir(cur.swellDir)}`} tip={{ label: s("swell"), value: mtr(cur.swellH), sub: s("swellNote"), accent: SWELL }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="hyphens-auto text-[11px] font-medium text-ink-dim [overflow-wrap:break-word]">{s("swell")}</div>
              <div className="tnum mt-1 text-2xl font-semibold text-ink">{mtr(cur.swellH)}</div>
              <div className="mt-0.5 text-[11px] text-ink-dim">{sec(cur.swellP)} · {dir(cur.swellDir)}</div>
            </div>
          </HoverTip>
          <HoverTip className="block" ariaLabel={`${s("windWave")}${labelSep(lang)}${mtr(cur.windWaveH)} · ${cur.windWaveP != null ? sec(cur.windWaveP) : "—"}`} tip={{ label: s("windWave"), value: mtr(cur.windWaveH), sub: s("windWaveNote"), accent: ACCENTS.mod }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="hyphens-auto text-[11px] font-medium text-ink-dim [overflow-wrap:break-word]">{s("windWave")}</div>
              <div className="tnum mt-1 text-2xl font-semibold text-ink">{mtr(cur.windWaveH)}</div>
              <div className="mt-0.5 text-[11px] text-ink-dim">{cur.windWaveP != null ? sec(cur.windWaveP) : "—"}</div>
            </div>
          </HoverTip>
          <HoverTip className="block" ariaLabel={`${s("waterTemp")}${labelSep(lang)}${n(cur.sst, 1)} °C · ${s("direction")}${labelSep(lang)}${dir(cur.waveDir)}`} tip={{ label: s("waterTemp"), value: `${n(cur.sst, 1)} °C`, sub: s("waterTempNote"), accent: ACCENTS.info }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="hyphens-auto text-[11px] font-medium text-ink-dim [overflow-wrap:break-word]">{s("waterTemp")}</div>
              <div className="tnum mt-1 text-2xl font-semibold text-ink">{n(cur.sst, 1)}<span className="text-sm">°</span></div>
              <div className="mt-0.5 text-[11px] text-ink-dim">{s("direction")}{labelSep(lang)}{dir(cur.waveDir)}</div>
            </div>
          </HoverTip>
        </div>
        <p className="mt-3 text-[12px] leading-relaxed text-ink-dim">{s("splitNote")}</p>
      </section>

      {/* ── Wind vs swell: offshore / onshore ───────────────────────────────── */}
      {(windFrom != null || sh) && (
        <section className="rounded-3xl glass p-5" aria-labelledby="surf-spot-view-surfspot-wind-heading">
          <h2 id="surf-spot-view-surfspot-wind-heading" className="mb-4 text-sm font-semibold text-ink">{p("surfspot.wind.heading")}</h2>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            {sh && swellFrom != null && windFrom != null && shMeta && (
              <div className="mx-auto text-ink-soft sm:mx-0" dir="ltr">
                <SurfWindDial lang={lang} windFrom={windFrom} swellFrom={swellFrom} windColor={shMeta.color} swellColor={SEA} windLabel={p("surfspot.wind.windLabel")} swellLabel={p("surfspot.wind.swellLabel")} />
              </div>
            )}
            <div className="min-w-0 flex-1">
              {shMeta && (
                <span className="inline-block rounded-full px-3 py-1 text-xs font-semibold text-ink" style={{ background: tint(shMeta.color, 22) }}>
                  {p(`surfspot.wind.band.${shMeta.band}`)}
                </span>
              )}
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="metric-tile px-3.5 py-3">
                  <div className="hyphens-auto text-[11px] font-medium text-ink-dim [overflow-wrap:break-word]">{p("surfspot.wind.speed")}</div>
                  <div className="tnum mt-1 text-xl font-semibold text-ink">{kmh(wind?.speedKmh)}</div>
                </div>
                <div className="metric-tile px-3.5 py-3">
                  <div className="hyphens-auto text-[11px] font-medium text-ink-dim [overflow-wrap:break-word]">{p("surfspot.wind.gust")}</div>
                  <div className="tnum mt-1 text-xl font-semibold text-ink">{kmh(wind?.gustKmh)}</div>
                </div>
                <div className="metric-tile px-3.5 py-3">
                  <div className="hyphens-auto text-[11px] font-medium text-ink-dim [overflow-wrap:break-word]">{p("surfspot.wind.direction")}</div>
                  <div className="tnum mt-1 text-xl font-semibold text-ink">{windFrom != null ? compass(windFrom, lang) : "—"}</div>
                </div>
              </div>
              <p className="mt-3 text-[12px] leading-relaxed text-ink-dim">{shMeta ? p(`surfspot.wind.note.${shMeta.note}`) : p("surfspot.wind.none")}</p>
              {sh && windFrom != null && swellFrom != null && shMeta && (
                <div className="mt-3 flex flex-wrap gap-4 text-[11px] text-ink-dim">
                  <span className="inline-flex items-center gap-1.5"><span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: shMeta.color }} />{p("surfspot.wind.windLabel")} · {compass(windFrom, lang)}</span>
                  <span className="inline-flex items-center gap-1.5"><span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: SEA }} />{p("surfspot.wind.swellLabel")} · {compass(swellFrom, lang)}</span>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ── Tide ────────────────────────────────────────────────────────────── */}
      {tide && (
        <section className="rounded-3xl glass p-5" aria-labelledby="surf-spot-view-surfspot-tide-heading">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="surf-spot-view-surfspot-tide-heading" className="text-sm font-semibold text-ink">{p("surfspot.tide.heading")}</h2>
            <span className="rounded-full px-2.5 py-1 text-[11px] font-semibold text-ink" style={{ background: tint(SEA, 18) }}>
              {p(`surfspot.tide.${tide.trend}`)}
            </span>
          </div>
          <div className="text-ink-soft">
            <SurfTideCurve tide={tide} color={SEA} ariaLabel={`${p("surfspot.tide.heading")} — ${p(`surfspot.tide.${tide.trend}`)}`} />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="metric-tile px-3.5 py-3">
              <div className="hyphens-auto text-[11px] font-medium text-ink-dim [overflow-wrap:break-word]">{p("surfspot.tide.now")}</div>
              <div className="tnum mt-1 text-xl font-semibold text-ink">{mtr(tide.levelM)}</div>
              {/* Fullness bar: where the live level sits between the local low and high. */}
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full" style={{ background: tint(SEA, 14) }}>
                <div className="h-full rounded-full" style={{ width: `${tide.fillPct}%`, background: SEA }} />
              </div>
              {/* Wraps: in a 67 px phone tile "▲ Auflaufend" + "73%" ran 3 px out (15.09.2026). */}
              <div className="mt-1 flex flex-wrap items-center justify-between gap-x-1 text-[10px] text-ink-dim">
                <span>{tide.trend === "rising" ? "▲" : "▼"} {p(`surfspot.tide.${tide.trend}`)}</span>
                <span className="tnum">{Math.round(tide.fillPct)}%</span>
              </div>
            </div>
            <div className="metric-tile px-3.5 py-3">
              <div className="hyphens-auto text-[11px] font-medium text-ink-dim [overflow-wrap:break-word]">{p("surfspot.tide.nextHigh")}</div>
              <div className="tnum mt-1 text-xl font-semibold text-ink">{tide.nextHigh ? hm(tide.nextHigh.time) : "—"}</div>
              <div className="mt-0.5 text-[11px] text-ink-dim">{tide.nextHigh ? mtr(tide.nextHigh.m) : ""}</div>
            </div>
            <div className="metric-tile px-3.5 py-3">
              <div className="hyphens-auto text-[11px] font-medium text-ink-dim [overflow-wrap:break-word]">{p("surfspot.tide.nextLow")}</div>
              <div className="tnum mt-1 text-xl font-semibold text-ink">{tide.nextLow ? hm(tide.nextLow.time) : "—"}</div>
              <div className="mt-0.5 text-[11px] text-ink-dim">{tide.nextLow ? mtr(tide.nextLow.m) : ""}</div>
            </div>
          </div>
          <p className="mt-3 text-[12px] leading-relaxed text-ink-dim">{p("surfspot.tide.note")}</p>
        </section>
      )}

      {/* ── Ocean current ───────────────────────────────────────────────────── */}
      {current && curStrength && curColor && (
        <section className="rounded-3xl glass p-5" aria-labelledby="surf-spot-view-surfspot-current-heading">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="surf-spot-view-surfspot-current-heading" className="text-sm font-semibold text-ink">{p("surfspot.current.heading")}</h2>
            <span className="rounded-full px-2.5 py-1 text-[11px] font-semibold text-ink" style={{ background: tint(curColor, 20) }}>
              {p(`surfspot.current.band.${curStrength}`)}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:max-w-md">
            <div className="metric-tile px-3.5 py-3">
              <div className="hyphens-auto text-[11px] font-medium text-ink-dim [overflow-wrap:break-word]">{p("surfspot.current.speed")}</div>
              <div className="tnum mt-1 text-xl font-semibold text-ink">{kmh1(current.velKmh)}</div>
            </div>
            <div className="metric-tile px-3.5 py-3">
              <div className="hyphens-auto text-[11px] font-medium text-ink-dim [overflow-wrap:break-word]">{p("surfspot.current.direction")}</div>
              <div className="tnum mt-1 text-xl font-semibold text-ink">{current.dirTo != null ? compass(current.dirTo, lang) : "—"}</div>
            </div>
          </div>
          <p className="mt-3 text-[12px] leading-relaxed text-ink-dim">{p("surfspot.current.note")}</p>
        </section>
      )}

      <AdInArticle />

      {/* ── 5-day wave outlook ──────────────────────────────────────────────── */}
      {days.length >= 2 && (
        <section className="rounded-3xl glass p-5" aria-labelledby="surf-spot-view-outlook-heading">
          <h2 id="surf-spot-view-outlook-heading" className="mb-1 text-sm font-semibold text-ink">{s("outlookHeading")}</h2>
          <p className="mb-3 text-[12px] leading-relaxed text-ink-dim">{s("outlookNote")}</p>
          {bestDay && (
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold" style={{ background: tint(dayColor(bestDay), 14), color: dayColor(bestDay) }}>
                {s("bestDay")}
                <span className="font-medium opacity-80">{wd(bestDay.date)}</span>
                <span className="tnum font-medium opacity-80">{mtr(bestDay.waveMaxM)}</span>
              </span>
            </div>
          )}
          <ScrubOverlay ariaLabel={s("outlookHeading")} cols={outlookCols}>
            <div className="flex items-end justify-between gap-2" dir="ltr">
              {days.map((d) => {
                const wave = d.waveMaxM ?? 0;
                return (
                  <div key={d.date} className="flex flex-1 flex-col items-center gap-1.5">
                    <span className="tnum text-[11px] font-semibold text-ink">{mtr(d.waveMaxM)}</span>
                    <div className="flex h-28 w-full items-end justify-center">
                      <div
                        className="w-full max-w-[2.5rem] rounded-t-md"
                        style={{
                          height: `${Math.max(6, (wave / maxWave) * 100)}%`,
                          // Die Farbe ist jetzt die GUETESTUFE des Tages, nicht mehr nur
                          // "lange Periode ja/nein".
                          background: `linear-gradient(to top, ${dayColor(d)}, ${tint(dayColor(d), 45)})`,
                        }}
                      />
                    </div>
                    <span className="text-[10px] font-medium capitalize text-ink-soft">{dayColumnLabel(d.date, bcp)}</span>
                    <span className="tnum text-[10px] text-ink-dim">{sec(d.wavePeriodMaxS)}</span>
                  </div>
                );
              })}
            </div>
          </ScrubOverlay>
          {/* Die Reihe als Satz: Hoehe, Periode, Richtung und Stufe je Tag. */}
          <p className="sr-only">{outlookText}</p>
          <div className="mt-2 text-[10px] text-ink-dim">{s("waveHeight")} · {s("period")}</div>
        </section>
      )}

      {/* ── Nearby surf spots + hub cross-links ─────────────────────────────── */}
      {nearby.length > 0 && <NearbySection spots={nearby} prefix={prefix} heading={p("surfspot.nearby")} lang={lang} />}

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{p("surfspot.moreLinks")}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {areaHref && areaLabel && (
            <Link href={areaHref} className="chip">{areaLabel}</Link>
          )}
          <Link href={`${prefix}/surf-spots`} className="chip">{p("surfspot.breadcrumb")}</Link>
          <Link href={`${prefix}/surf-weather`} className="chip">{s("breadcrumb")}</Link>
          <Link href={`${prefix}/beach-weather`} className="chip">{s("beachLink")}</Link>
        </div>
      </section>

      {/* This place's own paragraphs, moved here from under the hero (v1.26.11): see ViewProse. */}
      <ViewProse paragraphs={[sunContext, nlContext]} />
      <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <p className="px-1 text-[11px] leading-relaxed text-ink-dim">{s("source")}</p>
      <Link href={`${prefix}/about`} className="block px-1 py-1 text-[11px] text-ink-dim transition hover:text-ink-soft">{ps(lang, "common.freshness")}</Link>
    </div>
  );
}

/** Curated "surf spots nearby" chip list. */
function NearbySection({ spots, prefix, heading, lang }: { spots: SurfSpot[]; prefix: string; heading: string; lang: PageLang }) {
  return (
    <section className="rounded-3xl glass p-5">
      <h2 className="text-sm font-semibold text-ink">{heading}</h2>
      <div className="mt-3 flex flex-wrap gap-2 suggest-row">
        {spots.map((sp) => (
          <Link key={sp.name} href={`${prefix}/surf-spots/${slugify(sp.name)}`} className="chip">
            {localizedSurfSpotName(slugify(sp.name), sp.name, lang)}
          </Link>
        ))}
      </div>
    </section>
  );
}

/** Page metadata for a surf-break slug. index only when the marine model actually resolves a sea
 *  state here; otherwise noindex the thin fallback. A language with a native translation is its own
 *  canonical with a full hreflang cluster; an untranslated language canonicalises onto the English
 *  URL and is NOT advertised (gate = hasSurfSpotLocale), mirroring the summit / beach verticals. */
export async function surfSpotMetadata(slug: string, lang: PageLang) {
  const spot = resolveSurfSpot(slug);
  if (!spot) return { title: "Surf spot not found" };
  const country = localizedCountry(spot.countryCode, lang, countryName(spot.countryCode));
  const spotName = localizedSurfSpotName(slug, spot.name, lang);
  const title = ps(lang, "surfspot.metaTitle", { spot: spotName });
  // The template alone was one sentence shared by all 308 breaks, with only the spot and the
  // country swapped. Same precedence as the body's "About the break" lead: the hand-written
  // sentence where one exists, otherwise the break's own hook — so every break opens on its own
  // words, not just the flagships.
  const baseDesc = ps(lang, "surfspot.metaDesc", { spot: spotName, country });
  const lead = surfDescOverride(slug, lang, spotName) ?? localizedSurfBlurb(spot.blurb, lang);
  const description = composeMetaDesc(lead, baseDesc);
  const data = await getSurfCached(spot.lat, spot.lon);
  const noindex = !data || !hasSurfData(data);
  const translated = lang !== "en" && hasSurfSpotLocale(lang);
  const enPath = `/surf-spots/${slug}`;
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${enPath}`;
  const images = [
    {
      url: `${SITE_URL}/og/view?eyebrow=${encodeURIComponent("Surf")}&title=${encodeURIComponent(spotName)}&subtitle=${encodeURIComponent(country)}&k=surfspot`,
      width: 1200,
      height: 630,
      alt: title,
    },
  ];
  return {
    title,
    description,
    ...(noindex ? { robots: { index: false, follow: true } as const } : {}),
    alternates: noindex
      ? { canonical }
      : { canonical, languages: localizedHreflang(enPath, SITE_URL, hasSurfSpotLocale) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[(translated ? lang : "en") as PageLang], type: "website" as const, images },
    twitter: { card: "summary_large_image" as const, title, description, images },
  };
}
