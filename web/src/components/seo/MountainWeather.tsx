// Locale-aware mountain / altitude weather page body — rendered by /mountain-weather/<…> and its
// /<lang>/ twins. Server component, ISR. Built on the Open-Meteo pressure-level fields: the
// freezing-level height (Nullgradgrenze), a modelled snow line, and winds + temperature ALOFT at
// standard altitude bands (each band's real height from geopotential_height) — the numbers that
// change sharply with elevation and matter for hikers, alpinists and skiers. All copy localized.
import Link from "next/link";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { topCitiesOf } from "@/lib/db/seo";
import { citySecondaryIndexable, citySecondaryIndexableLang } from "@/lib/seo/robots";
import { localizedCountry, localizedCity } from "@/lib/place-i18n";
import { getMountainCached } from "@/lib/seo/mountain-cached";
import { hasMountainData } from "@/lib/seo/data-quality";
import { compass, fmtNum, speedUnit } from "@/lib/units";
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
import { mountainSiteParagraph } from "@/lib/seo/mountain-site-facts";
import { BCP47, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import type { City } from "@/lib/world-cities";

const round = (n: number) => Math.round(n);

// `slug` (the requested segments) is still accepted for route parity but deliberately NOT read:
// every URL this page publishes about itself is derived from the RESOLVED `city`.
export async function MountainWeather({ city, lang }: { city: City; lang: PageLang; slug: string[] }) {
  const bcp = BCP47[lang];
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  const cityName = localizedCity(city.name, lang);
  // Same-name places carry their region in the HEADING here too, exactly as the /weather page
  // does — "UV Index in Friedberg" is as ambiguous as "Weather in Friedberg" was.
  const cityLabel = cityLabelWithRegion(cityName, city, lang);
  const prefix = lang === "en" ? "" : `/${lang}`;
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, `mountain.${k}`, vars);
  const n = (v: number | null, digits = 0) => (v == null ? "—" : fmtNum(v, bcp, { maximumFractionDigits: digits }));
  const m = (v: number | null) => (v == null ? "—" : `${fmtNum(v, bcp, { maximumFractionDigits: 0 })} m`);

  const data = await getMountainCached(city.lat, city.lon);

  // ONE canonical path per render, built from the RESOLVED place: the breadcrumb leaf, the WebPage
  // @id/url and the Dataset url below all reuse this value. It was assembled from the REQUEST
  // segments before, so a superseded or mis-cased slug declared ITSELF canonical while the city
  // rung above it already named the resolved place. null ⇒ no publishable URL for this place in
  // this view; the url-bearing nodes are then dropped rather than aimed at a guess.
  const path = viewPagePath("mountain-weather", city, prefix);

  if (!data || !hasMountainData(data)) {
    return (
      <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="pb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{p("h1", { city: cityLabel, country })}</h1>
        <p className="mt-3 text-sm text-ink-dim">{p("unavailable")}</p>
      </div>
    );
  }

  const cur = data.current;
  const freezing = data.freezingLevelM;
  const snowLine = data.snowLineM;
  // Altitude bands: the location's own elevation as the base, then each pressure level above it.
  const bands = [
    { altitudeM: data.elevationM, tempC: cur.tempC, windKmh: cur.windKmh, windDir: cur.windDir, base: true as const },
    ...data.levels
      .filter((L) => L.altitudeM != null && (data.elevationM == null || L.altitudeM > data.elevationM + 100))
      .map((L) => ({ altitudeM: L.altitudeM, tempC: L.tempC, windKmh: L.windKmh, windDir: L.windDir, base: false as const })),
  ];
  const maxAlt = Math.max(1, ...bands.map((b) => b.altitudeM ?? 0));

  const summary = p("summary", {
    freezing: freezing != null ? m(freezing) : "—",
    base: data.elevationM != null ? m(data.elevationM) : "—",
  });

  // Cross-links: this country's other cities' mountain-weather pages.
  // Only link siblings/cross-verticals that are indexable (50k gate); wider fetch keeps the
  // country strip full for small countries. Same predicate gates the same-city cross-vertical chips.
  const secondaryIndexable = citySecondaryIndexableLang(city, lang);
  const others = (await topCitiesOf(city.countryCode, 24)).filter((c) => c.name.toLowerCase() !== city.name.toLowerCase()).filter(citySecondaryIndexable).slice(0, 12);
  // Built ONCE and reused by the breadcrumb crumb below, which rebuilt it: cityPath() costs
  // 13.1 us per call (a fresh Intl.DisplayNames per country slug; node 25, measured 30.08.2026).
  const weatherHref = `${prefix}${cityPath(city)}`;
  const updatedIso = new Date().toISOString();

  // The top of the ladder the answer below describes, as this location's model actually reports it.
  const bandAlts = bands.map((b) => b.altitudeM).filter((v): v is number => typeof v === "number");
  const topBandM = bandAlts.length ? Math.max(...bandAlts) : null;

  // What is true of THIS place rather than of mountain pages in general — the freezing level
  // measured against the GROUND rather than sea level, how fast the column actually cools,
  // whether the surface wind belongs to the flow above it, where the zero line travels across the
  // whole week, and how far the days swing. Measured 29.08.2026, 79 % of a mountain page stood
  // word for word on every other one.
  //
  // Silent on every printed value — the freezing level and the elevation each appear three times
  // already, and every band's height, temperature and wind is in the ladder. Silent too on the
  // textbook lapse rate, which one variant of the evergreen paragraph below already states.
  // See lib/seo/mountain-site-facts.
  const siteStory = mountainSiteParagraph(lang as PageLang, {
    name: cityName,
    elevationM: data.elevationM,
    freezingLevelM: data.freezingLevelM,
    baseWindKmh: cur.windKmh,
    baseWindDir: cur.windDir,
    bands,
    hourlyFreezingM: data.hours.map((h) => h.freezingLevelM),
    days: data.days.map((d) => ({ tMaxC: d.tMaxC, tMinC: d.tMinC })),
  });

  const faqs = [
    { q: p("faqQ1", { city: cityName }), a: p("faqA1", { city: cityName, base: m(data.elevationM), freezing: m(freezing) }) },
    {
      q: p("faqQ2"),
      // The answer explains that each band's height is the model's own geopotential height rather
      // than a fixed lapse-rate ladder — and the heights it is talking about are in the table
      // right above. Measured 26.08.2026 this was 41 words with no placeholder at all, identical
      // under every one of the 60,000 city pages.
      a: topBandM != null && data.elevationM != null
        ? `${p("faqA2")} ${p("faqA2Site", { topBand: m(topBandM), siteAlt: m(data.elevationM) })}`
        : p("faqA2"),
    },
    { q: p("faqQ3", { city: cityName }), a: p("faqA3", { city: cityName }) },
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
      variables: dsVars(lang, ["Freezing-level height (m)", "Snow line (m)", "Temperature aloft (°C)", "Wind aloft (km/h)", "Snowfall (cm)"]),
      dateModified: updatedIso,
      inLanguage: bcp,
    }) : null,
    faqLd(faqs),
  ]);

  // Temperature-by-altitude scrub columns for the profile chart.
  const profileCols: ScrubCol[] = bands.map((b, i) => ({
    xPct: bands.length > 1 ? (i / (bands.length - 1)) * 100 : 50,
    accent: ACCENTS.info,
    content: {
      label: b.altitudeM != null ? m(b.altitudeM) : "—",
      value: `${n(b.tempC, 1)} °C`,
      sub: b.windKmh != null ? `${p("wind")}: ${n(b.windKmh)} ${speedUnit("metric", lang)} ${b.windDir != null ? compass(b.windDir) : ""}`.trim() : undefined,
      accent: ACCENTS.info,
    },
  }));

  // Evergreen, per-place context (place-sun-geometry.ts) — see city-vertical-context.ts.
  const sunContext = cityVerticalContext("mountain", lang as never, city);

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

      <ViewHero view="mountain" eyebrow={p("breadcrumb")} title={p("h1", { city: cityLabel, country })} summary={summary} dir={isRtlLang(lang) ? "rtl" : "ltr"} />

      {/* Server-rendered, so it is in the crawlable HTML: what this COLUMN of air is doing, as
          opposed to what a mountain page says. See lib/seo/mountain-site-facts. */}
      {siteStory && <p className="px-1 text-[13px] leading-relaxed text-ink-soft">{siteStory}</p>}

      {/* Evergreen per-place paragraph — derived from latitude, so it is exact everywhere,
          stable across crawls and genuinely about THIS city. */}
      {sunContext && <p className="px-1 text-[13px] leading-relaxed text-ink-soft">{sunContext}</p>}

      {/* ── Now: freezing level, snow line, base conditions ─────────────────── */}
      <section className="rounded-3xl glass p-5" aria-label={p("nowHeading")}>
        <h2 className="mb-4 text-sm font-semibold text-ink">{p("nowHeading")}</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <HoverTip className="block" ariaLabel={p("freezingLevel")} tip={{ label: p("freezingLevel"), value: m(freezing), sub: p("freezingLevelNote"), accent: ACCENTS.info }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{p("freezingLevel")}</div>
              <div className="tnum mt-1 text-2xl font-semibold text-ink">{m(freezing)}</div>
            </div>
          </HoverTip>
          <HoverTip className="block" ariaLabel={p("snowLine")} tip={{ label: p("snowLine"), value: m(snowLine), sub: p("snowLineNote"), accent: "#dbe7ff" }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{p("snowLine")}</div>
              <div className="tnum mt-1 text-2xl font-semibold text-ink">{m(snowLine)}</div>
            </div>
          </HoverTip>
          <div className="metric-tile px-3.5 py-3">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{p("baseTemp")}</div>
            <div className="tnum mt-1 text-2xl font-semibold text-ink">{n(cur.tempC, 0)}<span className="text-sm">°</span></div>
            <div className="mt-0.5 text-[11px] text-ink-dim">{p("baseElevation")}: {m(data.elevationM)}</div>
          </div>
          <div className="metric-tile px-3.5 py-3">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{p("wind")}</div>
            <div className="tnum mt-1 text-2xl font-semibold text-ink">{n(cur.windKmh)} <span className="text-xs font-normal text-ink-dim">{speedUnit("metric", lang)}</span></div>
            <div className="mt-0.5 text-[11px] text-ink-dim">{cur.windDir != null ? compass(cur.windDir) : "—"} · {p("gusts")} {n(cur.gustKmh)}</div>
          </div>
        </div>
        {cur.snowDepthCm != null && cur.snowDepthCm > 0 && (
          <p className="mt-3 text-[12px] text-ink-dim">{p("snowDepthLead", { depth: `${n(cur.snowDepthCm)} cm` })}</p>
        )}
      </section>

      {/* ── Conditions by altitude (the mountain hero) ──────────────────────── */}
      <section className="rounded-3xl glass p-5" aria-label={p("altitudeHeading")}>
        <h2 className="mb-1 text-sm font-semibold text-ink">{p("altitudeHeading")}</h2>
        <p className="mb-4 text-[12px] leading-relaxed text-ink-dim">{p("altitudeNote")}</p>
        <ul className="space-y-2.5" dir="ltr">
          {bands.slice().reverse().map((b, i) => {
            const widthPct = Math.max(6, ((b.altitudeM ?? 0) / maxAlt) * 100);
            const cold = b.tempC != null && b.tempC <= 0;
            return (
              <li key={i}>
                <HoverTip
                  className="block"
                  ariaLabel={`${m(b.altitudeM)} · ${n(b.tempC, 1)} °C`}
                  tip={{ label: m(b.altitudeM), value: `${n(b.tempC, 1)} °C`, sub: b.windKmh != null ? `${p("wind")} ${n(b.windKmh)} ${speedUnit("metric", lang)} ${b.windDir != null ? compass(b.windDir) : ""}`.trim() : undefined, accent: cold ? "#7fb2ff" : ACCENTS.info }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-16 shrink-0 text-right text-[11px] font-semibold tabular-nums text-ink-soft">{m(b.altitudeM)}{b.base && <span className="ms-1 text-[9px] font-normal text-ink-dim">·{p("baseShort")}</span>}</div>
                    <div className="h-6 flex-1 overflow-hidden rounded-md" style={{ background: tint(cold ? "#7fb2ff" : ACCENTS.info, 10) }}>
                      <div className="flex h-full items-center rounded-md px-2" style={{ width: `${widthPct}%`, background: `linear-gradient(to right, ${tint(cold ? "#7fb2ff" : ACCENTS.info, 40)}, ${cold ? "#7fb2ff" : ACCENTS.info})` }}>
                        <span className="tnum text-[11px] font-bold text-white/95 [text-shadow:0_1px_2px_rgba(0,0,0,0.4)]">{n(b.tempC, 1)}°</span>
                      </div>
                    </div>
                    <div className="w-24 shrink-0 text-[11px] tabular-nums text-ink-dim">{b.windKmh != null ? `${n(b.windKmh)} ${speedUnit("metric", lang)} ${b.windDir != null ? compass(b.windDir) : ""}` : "—"}</div>
                  </div>
                </HoverTip>
              </li>
            );
          })}
        </ul>
      </section>

      <AdInArticle />

      {/* ── 7-day snowfall + temperature outlook ────────────────────────────── */}
      {data.days.length >= 2 && (
        <section className="rounded-3xl glass p-5" aria-label={p("outlookHeading")}>
          <h2 className="mb-4 text-sm font-semibold text-ink">{p("outlookHeading")}</h2>
          <ScrubOverlay
            ariaLabel={p("outlookHeading")}
            cols={data.days.map((d, i) => ({
              xPct: ((i + 0.5) / data.days.length) * 100,
              accent: ACCENTS.info,
              content: {
                label: new Intl.DateTimeFormat(bcp, { weekday: "short" }).format(new Date(`${d.date}T12:00:00`)),
                value: `${n(d.tMaxC, 0)}° / ${n(d.tMinC, 0)}°`,
                sub: d.snowfallCm != null && d.snowfallCm > 0 ? `${p("snowfall")}: ${n(d.snowfallCm, 1)} cm` : undefined,
                accent: ACCENTS.info,
              },
            }))}
          >
            <div className="flex items-end justify-between gap-2" dir="ltr">
              {data.days.map((d) => {
                const snow = d.snowfallCm ?? 0;
                const maxSnow = Math.max(1, ...data.days.map((x) => x.snowfallCm ?? 0));
                return (
                  <div key={d.date} className="flex flex-1 flex-col items-center gap-1.5">
                    <span className="tnum text-[11px] font-semibold text-ink">{n(d.tMaxC, 0)}°</span>
                    <div className="flex h-24 w-full items-end justify-center">
                      <div className="w-full max-w-[2.25rem] rounded-t-md" style={{ height: `${Math.max(4, (snow / maxSnow) * 100)}%`, background: snow > 0 ? "linear-gradient(to top, #7fb2ff, #dbe7ff)" : tint(ACCENTS.info, 30) }} />
                    </div>
                    <span className="text-[10px] font-medium capitalize text-ink-soft">{new Intl.DateTimeFormat(bcp, { weekday: "short" }).format(new Date(`${d.date}T12:00:00`))}</span>
                    <span className="tnum text-[9px] text-ink-dim">{snow > 0 ? `${n(snow, 1)}cm` : "—"}</span>
                  </div>
                );
              })}
            </div>
          </ScrubOverlay>
          <div className="mt-2 text-[10px] text-ink-dim">{p("snowfall")} · °C</div>
        </section>
      )}

      {/* ── More for this city ──────────────────────────────────────────────── */}
      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{ps(lang, "common.moreFor", { city: cityName })}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={weatherHref} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{ps(lang, "common.weatherForecast")}</Link>
          {secondaryIndexable && (
            <>
              <Link href={weatherHref.replace("/weather/", "/ski-weather/")} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{ps(lang, "ski.breadcrumb")}</Link>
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
              <Link key={c.name} href={`${prefix}${cityPath(c).replace("/weather/", "/mountain-weather/")}`} className="inline-flex items-center gap-1.5 inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">
                <Flag code={city.countryCode} className="-ms-0.5" />
                {localizedCity(c.name, lang)}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Second native unit before the FAQ — a 3rd ad on desktop AND mobile for this long,
          high-intent page, well separated from the first in-article unit up by the live data. */}
      <AdInArticle />
      <WorldViewStrip lang={lang} view="mountain-weather" heading={ps(lang, "common.worldwide")} prefix={prefix} />

      <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <p className="px-1 text-[11px] leading-relaxed text-ink-dim">{p("source")}</p>
      <Link href={`${prefix}/about`} className="block px-1 text-[11px] text-ink-dim transition hover:text-ink-soft">{ps(lang, "common.freshness")}</Link>
    </div>
    </AdsAllowedProvider>
  );
}
