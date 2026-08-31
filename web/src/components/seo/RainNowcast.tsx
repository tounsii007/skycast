// Locale-aware RAIN NOWCAST page body — rendered by /rain-nowcast/<…> and its /<lang>/ twins.
// Server component, ISR. Built on Open-Meteo's 15-minute precipitation series (`minutely_15`): a
// short-range "is it raining now, when does it start, when does it stop?" nowcast for roughly the
// next two hours, with an hourly rain-probability outlook underneath. Degrades to the hourly series
// where the 15-minute data is unavailable. All copy localized via ps(lang, "nowcast.…").
import Link from "next/link";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { topCitiesOf } from "@/lib/db/seo";
import { citySecondaryIndexable, citySecondaryIndexableLang } from "@/lib/seo/robots";
import { localizedCountry, localizedCity } from "@/lib/place-i18n";
import { getNowcastCached } from "@/lib/seo/nowcast-cached";
import { hasNowcastData } from "@/lib/seo/data-quality";
import type { RainIntensity, PrecipPhase } from "@/lib/nowcast-server";
import { fmtNum } from "@/lib/units";
import { ACCENTS, tint } from "@/lib/colors";
import { HoverTip } from "@/components/ui/chart-tooltip";
import { ScrubOverlay, type ScrubCol } from "@/components/ui/ScrubOverlay";
import { trailLd, placeLd, webPageLd, datasetLd, faqLd, jsonLdScript, viewPagePath } from "@/lib/seo/jsonld";
import { dsVars } from "@/lib/seo/dataset-variables";
import { FaqList } from "@/components/seo/FaqList";
import { Flag } from "@/components/ui/Flag";
import { WorldViewStrip } from "@/components/seo/WorldViewStrip";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { AdsAllowedProvider } from "@/lib/ads/AdsAllowedContext";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { ViewHero } from "@/components/seo/ViewHero";
import { cityVerticalContext } from "@/lib/seo/city-vertical-context";
import { nowcastSiteParagraph } from "@/lib/seo/nowcast-site-facts";
import { BCP47, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import type { City } from "@/lib/world-cities";

/** Qualitative-intensity → accent hue (light → heavy). Literals kept inline like the mountain view. */
const INTENSITY_COLOR: Record<RainIntensity, string> = {
  none: "#9fb2d8",
  light: "#9fd0ff",
  moderate: "#4f9bff",
  heavy: "#2563eb",
};

/** Precipitation-phase accents: liquid rain stays blue (uses the intensity ramp), a wintry mix
 *  reads violet, snow reads pale ice-blue. */
const PHASE_COLOR: Record<PrecipPhase, string> = {
  none: "#9fb2d8",
  rain: "#4f9bff",
  sleet: "#8b7bd8",
  snow: "#a9c7ff",
};

// `slug` (the requested segments) is still accepted for route parity but deliberately NOT read:
// every URL this page publishes about itself is derived from the RESOLVED `city`.
export async function RainNowcast({ city, lang }: { city: City; lang: PageLang; slug: string[] }) {
  const bcp = BCP47[lang];
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  const cityName = localizedCity(city.name, lang);
  // Same-name places carry their region in the HEADING here too, exactly as the /weather page
  // does — "UV Index in Friedberg" is as ambiguous as "Weather in Friedberg" was.
  const cityLabel = cityLabelWithRegion(cityName, city, lang);
  const prefix = lang === "en" ? "" : `/${lang}`;
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, `nowcast.${k}`, vars);
  const n = (v: number | null, digits = 0) => (v == null ? "—" : fmtNum(v, bcp, { maximumFractionDigits: digits }));
  const nMm = (v: number | null) => (v == null ? "—" : fmtNum(v, bcp, { maximumFractionDigits: v < 1 ? 2 : 1 }));
  const clock = (t: string) => new Intl.DateTimeFormat(bcp, { hour: "2-digit", minute: "2-digit" }).format(new Date(t));
  const hourClock = (t: string) => new Intl.DateTimeFormat(bcp, { hour: "2-digit" }).format(new Date(t));
  const intensityLabel = (i: RainIntensity) => p(`intensity_${i}`);
  const phaseLabel = (ph: PrecipPhase) => p(`phase_${ph}`);
  const isFrozen = (ph: PrecipPhase) => ph === "snow" || ph === "sleet";

  const data = await getNowcastCached(city.lat, city.lon);

  // ONE canonical path per render, built from the RESOLVED place: the breadcrumb leaf, the WebPage
  // @id/url and the Dataset url below all reuse this value. It was assembled from the REQUEST
  // segments before, so a superseded or mis-cased slug declared ITSELF canonical while the city
  // rung above it already named the resolved place. null ⇒ no publishable URL for this place in
  // this view; the url-bearing nodes are then dropped rather than aimed at a guess.
  const path = viewPagePath("rain-nowcast", city, prefix);

  if (!data || !hasNowcastData(data)) {
    return (
      <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="pb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{p("h1", { city: cityLabel, country })}</h1>
        <p className="mt-3 text-sm text-ink-dim">{p("unavailable")}</p>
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
  const maxProb = Math.max(1, ...hours.map((hr) => hr.probabilityPct ?? 0));

  // Cross-links: this country's other cities' rain-nowcast pages.
  // Only link siblings/cross-verticals that are indexable (50k gate); wider fetch keeps the
  // country strip full for small countries. Same predicate gates the same-city cross-vertical chips.
  const secondaryIndexable = citySecondaryIndexableLang(city, lang);
  const others = (await topCitiesOf(city.countryCode, 24)).filter((c) => c.name.toLowerCase() !== city.name.toLowerCase()).filter(citySecondaryIndexable).slice(0, 12);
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
    placeLd(city, prefix),
    path ? webPageLd({ path, name: p("h1", { city: cityLabel, country }), description: p("metaDesc", { city: cityName, country }), dateModified: updatedIso, inLanguage: bcp }) : null,
    path ? datasetLd({
      name: p("metaTitle", { city: cityLabel }),
      description: p("metaDesc", { city: cityName, country }),
      path,
      variables: dsVars(lang, ["Precipitation (mm/15 min)", "Rain intensity", "Rain start / stop time", "Hourly rain probability (%)"]),
      dateModified: updatedIso,
      inLanguage: bcp,
    }) : null,
    faqLd(faqs),
  ]);

  // Scrub columns for the 15-minute timeline.
  const stepCols: ScrubCol[] = steps.map((s, i) => {
    const rate = s.precipMm != null ? (s.precipMm / stepUnit) * 60 : null;
    const active = (s.precipMm != null && s.precipMm > 0) || s.phase !== "none";
    const accent = !active ? INTENSITY_COLOR.none : isFrozen(s.phase) ? PHASE_COLOR[s.phase] : INTENSITY_COLOR[intensityOf(rate)];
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

  const startIdx = data.startsInMin != null ? steps.findIndex((s) => s.minFromNow >= (data.startsInMin as number)) : -1;
  const stopIdx = data.stopsInMin != null ? steps.findIndex((s) => s.minFromNow >= (data.stopsInMin as number)) : -1;

  const statusColor = cur.rainingNow
    ? (isFrozen(cur.phase) ? PHASE_COLOR[cur.phase] : INTENSITY_COLOR[cur.intensity === "none" ? "light" : cur.intensity])
    : ACCENTS.good;
  // Phase-aware wording: "Raining" / "Snowing" / "Wintry mix" and a matching headline word.
  const precipStatusLabel = cur.phase === "snow" ? p("statusSnowing") : cur.phase === "sleet" ? p("statusSleet") : p("statusRaining");
  const precipHeadline = isFrozen(cur.phase) ? phaseLabel(cur.phase) : intensityLabel(cur.intensity);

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

  return (
    <AdsAllowedProvider value={secondaryIndexable}>
    <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="space-y-5 pb-6">
      <SetPagePlace name={city.name} countryCode={city.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={prefix || "/"} className="inline-flex min-h-6 items-center transition hover:text-ink">{ps(lang, "common.weatherForecast")}</Link>
        <span className="mx-1.5">/</span>
        <Link href={weatherHref} className="inline-flex min-h-6 items-center transition hover:text-ink">{cityName}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{p("breadcrumb")}</span>
      </nav>

      <ViewHero view="nowcast" eyebrow={p("breadcrumb")} title={p("h1", { city: cityLabel, country })} summary={summary} dir={isRtlLang(lang) ? "rtl" : "ltr"} />

      {/* Server-rendered, so it is in the crawlable HTML: what this PLACE is doing to the
          precipitation, as opposed to what a nowcast page says. See lib/seo/nowcast-site-facts. */}
      {siteStory && <p className="px-1 text-[13px] leading-relaxed text-ink-soft">{siteStory}</p>}

      {/* Evergreen per-place paragraph — derived from latitude, so it is exact everywhere,
          stable across crawls and genuinely about THIS city. */}
      {sunContext && <p className="px-1 text-[13px] leading-relaxed text-ink-soft">{sunContext}</p>}

      {/* ── Big status tile: is it raining NOW? ─────────────────────────────── */}
      <section className="rounded-3xl glass p-5" aria-label={p("nowHeading")}>
        <h2 className="mb-4 text-sm font-semibold text-ink">{p("nowHeading")}</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <HoverTip
            className="block sm:col-span-2 lg:col-span-2"
            ariaLabel={cur.rainingNow ? precipStatusLabel : p("statusDry")}
            tip={{ label: cur.rainingNow ? precipStatusLabel : p("statusDry"), value: cur.rainingNow ? precipHeadline : p("statusDry"), sub: cur.rainingNow ? p("precipNow", { mm: nMm(cur.precipMm) }) : p("dryNote"), accent: statusColor }}
          >
            <div className="metric-tile flex items-center gap-3 px-4 py-4" style={{ borderColor: tint(statusColor, 40) }}>
              <span className="size-3 shrink-0 rounded-full" style={{ background: statusColor, boxShadow: `0 0 10px 1px ${statusColor}` }} />
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{cur.rainingNow ? precipStatusLabel : p("statusDry")}</div>
                <div className="mt-0.5 text-2xl font-semibold text-ink">{cur.rainingNow ? precipHeadline : p("statusDryHeadline")}</div>
                <div className="mt-0.5 text-[11px] text-ink-dim">
                  {cur.rainingNow
                    ? data.stopsInMin != null ? p("stopsIn", { min: data.stopsInMin }) : p("summaryContinues")
                    : data.startsInMin != null ? p("startsIn", { min: data.startsInMin }) : p("dryWindow")}
                </div>
              </div>
            </div>
          </HoverTip>
          <div className="metric-tile px-3.5 py-3">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{p("precipRate")}</div>
            <div className="tnum mt-1 text-2xl font-semibold text-ink">{nMm(cur.precipMm)} <span className="text-xs font-normal text-ink-dim">{p("mmPerH")}</span></div>
            <div className="mt-0.5 text-[11px] text-ink-dim">{p("peakLabel")}: {nMm(data.peakRateMmH)} {p("mmPerH")}</div>
          </div>
          <div className="metric-tile px-3.5 py-3">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{p("temperature")}</div>
            <div className="tnum mt-1 text-2xl font-semibold text-ink">{n(cur.tempC, 0)}<span className="text-sm">°</span></div>
            <div className="mt-0.5 text-[11px] text-ink-dim">{p("humidity")}: {cur.humidity != null ? `${n(cur.humidity)} %` : "—"}</div>
          </div>
        </div>
        {data.degraded && <p className="mt-3 text-[12px] text-ink-dim">{p("degradedNote")}</p>}
      </section>

      {/* ── Nowcast timeline (the hero) ─────────────────────────────────────── */}
      {steps.length >= 2 && (
        <section className="rounded-3xl glass p-5" aria-label={p("timelineHeading")}>
          <h2 className="mb-1 text-sm font-semibold text-ink">{p("timelineHeading")}</h2>
          <p className="mb-4 text-[12px] leading-relaxed text-ink-dim">{data.degraded ? p("timelineNoteHourly") : p("timelineNote")}</p>
          <ScrubOverlay ariaLabel={p("timelineHeading")} cols={stepCols}>
            <div className="flex items-end justify-between gap-1" dir="ltr">
              {steps.map((s, i) => {
                const val = s.precipMm ?? 0;
                const rate = s.precipMm != null ? (s.precipMm / stepUnit) * 60 : null;
                const active = val > 0 || s.phase !== "none";
                const col = !active ? INTENSITY_COLOR.none : isFrozen(s.phase) ? PHASE_COLOR[s.phase] : INTENSITY_COLOR[intensityOf(rate)];
                const isStart = i === startIdx;
                const isStop = i === stopIdx;
                return (
                  <div key={s.time} className="flex flex-1 flex-col items-center gap-1.5">
                    <div className="relative flex h-28 w-full items-end justify-center">
                      {(isStart || isStop) && (
                        <span className="absolute -top-0.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-1.5 py-px text-[10px] font-bold uppercase tracking-wide" style={{ background: tint(isStart ? ACCENTS.info : ACCENTS.good, 22), color: isStart ? ACCENTS.info : ACCENTS.good }}>
                          {isStart ? p("startMarker") : p("stopMarker")}
                        </span>
                      )}
                      <div className="w-full max-w-[1.75rem] rounded-t-md" style={{ height: `${Math.max(3, (val / maxStep) * 100)}%`, background: val > 0 ? `linear-gradient(to top, ${col}, ${tint(col, 55)})` : tint(ACCENTS.info, 22) }} />
                    </div>
                    <span className="tnum text-[9px] text-ink-dim">{val > 0 ? nMm(s.precipMm) : "·"}</span>
                    {i % 2 === 0 && <span className="tnum text-[9px] font-medium text-ink-soft">{clock(s.time)}</span>}
                  </div>
                );
              })}
            </div>
          </ScrubOverlay>
          <div className="mt-2 text-[10px] text-ink-dim">{p("mm")} {data.degraded ? p("perHour") : p("perStep", { min: stepUnit })}</div>
        </section>
      )}

      <AdInArticle />

      {/* ── Hourly rain probability ─────────────────────────────────────────── */}
      {hours.length >= 3 && (
        <section className="rounded-3xl glass p-5" aria-label={p("probHeading")}>
          <h2 className="mb-1 text-sm font-semibold text-ink">{p("probHeading")}</h2>
          <p className="mb-4 text-[12px] leading-relaxed text-ink-dim">{p("probNote")}</p>
          <ScrubOverlay
            ariaLabel={p("probHeading")}
            cols={hours.map((hr, i) => ({
              xPct: ((i + 0.5) / hours.length) * 100,
              accent: ACCENTS.info,
              content: {
                label: hourClock(hr.time),
                value: `${hr.probabilityPct != null ? n(hr.probabilityPct) : "—"} %`,
                sub: hr.precipMm != null && hr.precipMm > 0 ? `${nMm(hr.precipMm)} ${p("mm")}` : p("intensity_none"),
                accent: ACCENTS.info,
              },
            }))}
          >
            <div className="flex items-end justify-between gap-1.5" dir="ltr">
              {hours.map((hr) => {
                const prob = hr.probabilityPct ?? 0;
                return (
                  <div key={hr.time} className="flex flex-1 flex-col items-center gap-1.5">
                    <span className="tnum text-[9px] font-semibold text-ink">{hr.probabilityPct != null ? `${n(prob)}%` : "—"}</span>
                    <div className="flex h-20 w-full items-end justify-center">
                      <div className="w-full max-w-[1.75rem] rounded-t-md" style={{ height: `${Math.max(3, (prob / maxProb) * 100)}%`, background: prob > 0 ? `linear-gradient(to top, ${ACCENTS.info}, ${tint(ACCENTS.info, 55)})` : tint(ACCENTS.info, 20) }} />
                    </div>
                    <span className="tnum text-[9px] font-medium text-ink-soft">{hourClock(hr.time)}</span>
                  </div>
                );
              })}
            </div>
          </ScrubOverlay>
          <div className="mt-2 text-[10px] text-ink-dim">{p("probAxis")}</div>
        </section>
      )}

      {/* ── More for this city ──────────────────────────────────────────────── */}
      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{ps(lang, "common.moreFor", { city: cityName })}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={weatherHref} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{ps(lang, "common.weatherForecast")}</Link>
          {secondaryIndexable && (
            <>
              <Link href={weatherHref.replace("/weather/", "/mountain-weather/")} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{ps(lang, "mountain.breadcrumb")}</Link>
              <Link href={weatherHref.replace("/weather/", "/solar-weather/")} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{ps(lang, "solar.breadcrumb")}</Link>
            </>
          )}
        </div>
      </section>

      {others.length > 0 && (
        <section className="rounded-3xl glass p-5">
          <h2 className="text-sm font-semibold text-ink">{p("breadcrumb")} · {country}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {others.map((c) => (
              <Link key={c.name} href={`${prefix}${cityPath(c).replace("/weather/", "/rain-nowcast/")}`} className="inline-flex items-center gap-1.5 inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">
                <Flag code={city.countryCode} className="-ms-0.5" />
                {localizedCity(c.name, lang)}
              </Link>
            ))}
          </div>
        </section>
      )}

      <WorldViewStrip lang={lang} view="rain-nowcast" heading={ps(lang, "common.worldwide")} prefix={prefix} />

      <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <p className="px-1 text-[11px] leading-relaxed text-ink-dim">{p("source")}</p>
      <Link href={`${prefix}/about`} className="block px-1 text-[11px] text-ink-dim transition hover:text-ink-soft">{ps(lang, "common.freshness")}</Link>
    </div>
    </AdsAllowedProvider>
  );
}

/** Local mirror of the data layer's rate → band mapping, for per-bar colouring on the client-free
 *  server render (kept in sync with rainIntensity in nowcast-server.ts). */
function intensityOf(mmPerHour: number | null): RainIntensity {
  if (mmPerHour == null || mmPerHour < 0.1) return "none";
  if (mmPerHour < 2.5) return "light";
  if (mmPerHour < 7.6) return "moderate";
  return "heavy";
}
