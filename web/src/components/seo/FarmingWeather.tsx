// Locale-aware agricultural / farming weather page body — rendered by /farming-weather/<…> and its
// /<lang>/ twins. Server component, ISR. Built on the Open-Meteo soil fields (temperature and
// moisture at several depths), reference evapotranspiration (ET0 FAO) and precipitation: the root-
// zone state right now, the 7-day water balance (rain minus crop demand), a rough spray/irrigation
// window and a frost watch — the numbers a grower plans around. All copy localized via `ps`.
import Link from "next/link";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { topCitiesOf } from "@/lib/db/seo";
import { citySecondaryIndexable, citySecondaryIndexableLang } from "@/lib/seo/robots";
import { localizedCountry, localizedCity } from "@/lib/place-i18n";
import { getFarmingCached } from "@/lib/seo/farming-cached";
import { hasFarmingData } from "@/lib/seo/data-quality";
import { fmtNum } from "@/lib/units";
import { ACCENTS, tint } from "@/lib/colors";
import { HoverTip } from "@/components/ui/chart-tooltip";
import { ScrubOverlay } from "@/components/ui/ScrubOverlay";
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
import { farmingSiteParagraph } from "@/lib/seo/farming-site-facts";
import { BCP47, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import type { City } from "@/lib/world-cities";

// Soil-temperature accent (warm earth) and soil-moisture accent (water blue).
const SOIL = "#c08a5a";
const WATER = "#4aa3e0";

// `slug` (the requested segments) is still accepted for route parity but deliberately NOT read:
// every URL this page publishes about itself is derived from the RESOLVED `city`.
export async function FarmingWeather({ city, lang }: { city: City; lang: PageLang; slug: string[] }) {
  const bcp = BCP47[lang];
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  const cityName = localizedCity(city.name, lang);
  // Same-name places carry their region in the HEADING here too, exactly as the /weather page
  // does — "UV Index in Friedberg" is as ambiguous as "Weather in Friedberg" was.
  const cityLabel = cityLabelWithRegion(cityName, city, lang);
  const prefix = lang === "en" ? "" : `/${lang}`;
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, `farming.${k}`, vars);
  const n = (v: number | null | undefined, digits = 0) => (v == null ? "—" : fmtNum(v, bcp, { maximumFractionDigits: digits, minimumFractionDigits: digits }));
  const mm = (v: number | null | undefined) => (v == null ? "—" : `${n(v, 1)} mm`);
  const vwc = (v: number | null | undefined) => (v == null ? "—" : n(v, 3)); // m³/m³
  const depth = (cm: number) => `${n(cm)} cm`;
  const band = (top: number, bottom: number) => `${n(top)}–${n(bottom)} cm`;

  const data = await getFarmingCached(city.lat, city.lon);

  // ONE canonical path per render, built from the RESOLVED place: the breadcrumb leaf, the WebPage
  // @id/url and the Dataset url below all reuse this value. It was assembled from the REQUEST
  // segments before, so a superseded or mis-cased slug declared ITSELF canonical while the city
  // rung above it already named the resolved place. null ⇒ no publishable URL for this place in
  // this view; the url-bearing nodes are then dropped rather than aimed at a guess.
  const path = viewPagePath("farming-weather", city, prefix);

  if (!data || !hasFarmingData(data)) {
    return (
      <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="pb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{p("h1", { city: cityLabel, country })}</h1>
        <p className="mt-3 text-sm text-ink-dim">{p("unavailable")}</p>
      </div>
    );
  }

  const cur = data.current;
  const balance = data.waterBalanceMm;
  const balanceLabel = data.irrigationHint ? p(`irrigation.${data.irrigationHint}`) : "—";
  const soilStateLabel =
    cur.soilMoistureSurface == null
      ? "—"
      : cur.soilMoistureSurface < 0.15
        ? p("soilState.dry")
        : cur.soilMoistureSurface > 0.35
          ? p("soilState.wet")
          : p("soilState.moist");

  const summary = p("summary", {
    city: cityName,
    balance: balance != null ? `${balance > 0 ? "+" : ""}${mm(balance)}` : "—",
    state: soilStateLabel,
    hint: balanceLabel,
  });

  // Cross-links: this country's other cities' farming-weather pages.
  // Only link siblings/cross-verticals that are indexable (50k gate); wider fetch keeps the
  // country strip full for small countries. Same predicate gates the same-city cross-vertical chips.
  const secondaryIndexable = citySecondaryIndexableLang(city, lang);
  const others = (await topCitiesOf(city.countryCode, 24)).filter((c) => c.name.toLowerCase() !== city.name.toLowerCase()).filter(citySecondaryIndexable).slice(0, 12);
  // Built ONCE and reused by the breadcrumb crumb below, which rebuilt it: cityPath() costs
  // 13.1 us per call (a fresh Intl.DisplayNames per country slug; node 25, measured 30.08.2026).
  const weatherHref = `${prefix}${cityPath(city)}`;
  const updatedIso = new Date().toISOString();

  // The two halves the balance is made of, summed over the same outlook the answer talks about.
  // `data` is narrowed to non-null above, but a TYPE position (`typeof data.days`) reads the
  // DECLARED type, not the narrowed one — hence the local binding.
  const outlookDays = data.days;
  const sumOf = (pick: (d: (typeof outlookDays)[number]) => number | null | undefined) => {
    const vals = outlookDays.map(pick).filter((v): v is number => typeof v === "number" && Number.isFinite(v));
    return vals.length ? vals.reduce((a, b) => a + b, 0) : null;
  };
  const rainSum = sumOf((d) => d.precipSum);
  const et0Sum = sumOf((d) => d.et0);

  const faqs = [
    { q: p("faqQ1", { city: cityName }), a: p("faqA1", { city: cityName, temp: `${n(cur.soilTempSurfaceC, 1)} °C`, moisture: vwc(cur.soilMoistureSurface) }) },
    {
      q: p("faqQ2"),
      // The definition of the water balance is universal and stays; the NUMBER it defines is on
      // this very page and was not in the answer. Measured 26.08.2026 this was 47 words with no
      // placeholder at all, identical under every one of the 60,000 city pages.
      a: balance != null && rainSum != null && et0Sum != null
        ? `${p("faqA2")} ${p("faqA2Site", { city: cityName, balance: mm(balance), rain: mm(rainSum), et0: mm(et0Sum) })}`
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
      variables: dsVars(lang, ["Soil temperature by depth (°C)", "Soil moisture by depth (m³/m³)", "Reference ET0 (mm)", "Precipitation (mm)", "Water balance (mm)"]),
      dateModified: updatedIso,
      inLanguage: bcp,
    }) : null,
    faqLd(faqs),
  ]);

  // Depth ranges for the profile bars (deep-fraction so a 54 cm probe fills more of the row).
  const maxTempDepth = Math.max(1, ...data.soilTemps.map((l) => l.depthCm));
  const maxMoistDepth = Math.max(1, ...data.soilMoisture.map((l) => l.bottomCm));
  // Moisture is normalised against ~0.45 m³/m³ saturation for the bar fill.
  const MOIST_FULL = 0.45;

  const et0Days = data.days.filter((d) => d.et0 != null || d.precipSum != null);
  const maxFlow = Math.max(1, ...et0Days.map((d) => Math.max(d.et0 ?? 0, d.precipSum ?? 0)));

  // What is true of THIS soil rather than of farming pages in general — the seasonal heat front
  // between 18 and 54 cm, where in the profile the water sits, what the 81 cm column holds, the
  // week's degree days, and whether the rain arrives all at once. Measured 29.08.2026, 79 % of a
  // farming page stood word for word on every other one; this is the part that does not.
  // Deliberately silent on ET0 and the water balance — those already appear three times on this
  // page. See lib/seo/farming-site-facts.
  const siteStory = farmingSiteParagraph(lang as PageLang, {
    name: cityName,
    soilTemps: data.soilTemps,
    soilMoisture: data.soilMoisture,
    days: data.days,
  });

  // Evergreen, per-place context (place-sun-geometry.ts) — see city-vertical-context.ts.
  const sunContext = cityVerticalContext("farming", lang as never, city);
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

      <ViewHero view="farming" eyebrow={p("breadcrumb")} title={p("h1", { city: cityLabel, country })} summary={summary} dir={isRtlLang(lang) ? "rtl" : "ltr"} />

      {/* Server-rendered, so it is in the crawlable HTML: what this SOIL does, as opposed
          to what a farming page says. See lib/seo/farming-site-facts. */}
      {siteStory && <p className="px-1 text-[13px] leading-relaxed text-ink-soft">{siteStory}</p>}

      {/* Evergreen per-place paragraph — derived from latitude, so it is exact everywhere,
          stable across crawls and genuinely about THIS city. */}
      {sunContext && <p className="px-1 text-[13px] leading-relaxed text-ink-soft">{sunContext}</p>}

      {/* ── Now: soil temp, soil moisture, ET0 & rain today ─────────────────── */}
      <section className="rounded-3xl glass p-5" aria-label={p("nowHeading")}>
        <h2 className="mb-4 text-sm font-semibold text-ink">{p("nowHeading")}</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <HoverTip className="block" ariaLabel={p("soilTempSurface")} tip={{ label: p("soilTempSurface"), value: `${n(cur.soilTempSurfaceC, 1)} °C`, sub: p("soilTempSurfaceNote"), accent: SOIL }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{p("soilTempSurface")}</div>
              <div className="tnum mt-1 text-2xl font-semibold text-ink">{n(cur.soilTempSurfaceC, 1)}<span className="text-sm">°</span></div>
            </div>
          </HoverTip>
          <HoverTip className="block" ariaLabel={p("soilMoistureSurface")} tip={{ label: p("soilMoistureSurface"), value: `${vwc(cur.soilMoistureSurface)} m³/m³`, sub: soilStateLabel, accent: WATER }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{p("soilMoistureSurface")}</div>
              <div className="tnum mt-1 text-2xl font-semibold text-ink">{vwc(cur.soilMoistureSurface)}</div>
              <div className="mt-0.5 text-[11px] text-ink-dim">{soilStateLabel}</div>
            </div>
          </HoverTip>
          <HoverTip className="block" ariaLabel={p("et0Today")} tip={{ label: p("et0Today"), value: mm(data.et0Today), sub: p("et0Note"), accent: ACCENTS.hot }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{p("et0Today")}</div>
              <div className="tnum mt-1 text-2xl font-semibold text-ink">{n(data.et0Today, 1)} <span className="text-xs font-normal text-ink-dim">mm</span></div>
            </div>
          </HoverTip>
          <HoverTip className="block" ariaLabel={p("rainToday")} tip={{ label: p("rainToday"), value: mm(data.precipToday), sub: p("rainNote"), accent: WATER }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{p("rainToday")}</div>
              <div className="tnum mt-1 text-2xl font-semibold text-ink">{n(data.precipToday, 1)} <span className="text-xs font-normal text-ink-dim">mm</span></div>
            </div>
          </HoverTip>
        </div>
        {data.sprayWindow && (
          <p className="mt-3 text-[12px] text-ink-dim">{p("sprayLead", { window: p(`spray.${data.sprayWindow}`) })}</p>
        )}
        {data.frost.anyFrost && (
          <p className="mt-1.5 text-[12px] font-medium text-ink-soft">{p("frostLead", { nights: data.frost.nights, min: `${n(data.frost.minTMinC, 1)} °C` })}</p>
        )}
      </section>

      {/* ── Soil profile (the farming hero): temperature & moisture by depth ── */}
      <section className="rounded-3xl glass p-5" aria-label={p("profileHeading")}>
        <h2 className="mb-1 text-sm font-semibold text-ink">{p("profileHeading")}</h2>
        <p className="mb-4 text-[12px] leading-relaxed text-ink-dim">{p("profileNote")}</p>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Soil temperature by depth */}
          <div>
            <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-ink-dim">{p("soilTempProfile")}</h3>
            <ul className="space-y-2.5" dir="ltr">
              {data.soilTemps.map((l) => {
                const widthPct = Math.max(8, (l.depthCm / maxTempDepth) * 100);
                const cold = l.tempC != null && l.tempC <= 4;
                const c = cold ? "#7fb2ff" : SOIL;
                return (
                  <li key={l.depthCm}>
                    <HoverTip className="block" ariaLabel={`${depth(l.depthCm)} · ${n(l.tempC, 1)} °C`} tip={{ label: depth(l.depthCm), value: `${n(l.tempC, 1)} °C`, sub: p("soilTempProfile"), accent: c }}>
                      <div className="flex items-center gap-3">
                        <div className="w-14 shrink-0 text-right text-[11px] font-semibold tabular-nums text-ink-soft">{depth(l.depthCm)}</div>
                        <div className="h-6 flex-1 overflow-hidden rounded-md" style={{ background: tint(c, 10) }}>
                          <div className="flex h-full items-center rounded-md px-2" style={{ width: `${widthPct}%`, background: `linear-gradient(to right, ${tint(c, 40)}, ${c})` }}>
                            <span className="tnum text-[11px] font-bold text-white/95 [text-shadow:0_1px_2px_rgba(0,0,0,0.4)]">{n(l.tempC, 1)}°</span>
                          </div>
                        </div>
                      </div>
                    </HoverTip>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Soil moisture by depth */}
          <div>
            <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-ink-dim">{p("soilMoistureProfile")}</h3>
            <ul className="space-y-2.5" dir="ltr">
              {data.soilMoisture.map((l) => {
                const frac = l.value != null ? Math.min(1, l.value / MOIST_FULL) : 0;
                const widthPct = Math.max(8, frac * 100);
                return (
                  <li key={`${l.topCm}-${l.bottomCm}`}>
                    <HoverTip className="block" ariaLabel={`${band(l.topCm, l.bottomCm)} · ${vwc(l.value)} m³/m³`} tip={{ label: band(l.topCm, l.bottomCm), value: `${vwc(l.value)} m³/m³`, sub: p("soilMoistureProfile"), accent: WATER }}>
                      <div className="flex items-center gap-3">
                        <div className="w-16 shrink-0 text-right text-[11px] font-semibold tabular-nums text-ink-soft">{band(l.topCm, l.bottomCm)}</div>
                        <div className="h-6 flex-1 overflow-hidden rounded-md" style={{ background: tint(WATER, 10) }}>
                          <div className="flex h-full items-center rounded-md px-2" style={{ width: `${widthPct}%`, background: `linear-gradient(to right, ${tint(WATER, 40)}, ${WATER})` }}>
                            <span className="tnum text-[11px] font-bold text-white/95 [text-shadow:0_1px_2px_rgba(0,0,0,0.4)]">{vwc(l.value)}</span>
                          </div>
                        </div>
                      </div>
                    </HoverTip>
                  </li>
                );
              })}
            </ul>
            <p className="mt-2 text-[10px] text-ink-dim">{p("moistureScaleNote")}</p>
          </div>
        </div>
      </section>

      <AdInArticle />

      {/* ── 7-day water balance: ET0 vs precipitation ───────────────────────── */}
      {et0Days.length >= 2 && (
        <section className="rounded-3xl glass p-5" aria-label={p("balanceHeading")}>
          <h2 className="mb-1 text-sm font-semibold text-ink">{p("balanceHeading")}</h2>
          <p className="mb-4 text-[12px] leading-relaxed text-ink-dim">
            {p("balanceNote", { et0: mm(data.et0SumMm), rain: mm(data.precipSumMm), balance: balance != null ? `${balance > 0 ? "+" : ""}${mm(balance)}` : "—" })}
          </p>
          <ScrubOverlay
            ariaLabel={p("balanceHeading")}
            cols={et0Days.map((dgc, i) => ({
              xPct: ((i + 0.5) / et0Days.length) * 100,
              accent: WATER,
              content: {
                label: new Intl.DateTimeFormat(bcp, { weekday: "short" }).format(new Date(`${dgc.date}T12:00:00`)),
                value: `${p("rainShort")}: ${mm(dgc.precipSum)}`,
                sub: `${p("et0Short")}: ${mm(dgc.et0)}`,
                accent: WATER,
              },
            }))}
          >
            <div className="flex items-end justify-between gap-2" dir="ltr">
              {et0Days.map((dgc) => {
                const rainH = Math.max(3, ((dgc.precipSum ?? 0) / maxFlow) * 100);
                const et0H = Math.max(3, ((dgc.et0 ?? 0) / maxFlow) * 100);
                return (
                  <div key={dgc.date} className="flex flex-1 flex-col items-center gap-1.5">
                    <div className="flex h-24 w-full items-end justify-center gap-1">
                      <div className="w-1/2 max-w-[1.1rem] rounded-t-md" title={p("rainShort")} style={{ height: `${rainH}%`, background: `linear-gradient(to top, ${WATER}, ${tint(WATER, 55)})` }} />
                      <div className="w-1/2 max-w-[1.1rem] rounded-t-md" title={p("et0Short")} style={{ height: `${et0H}%`, background: `linear-gradient(to top, ${ACCENTS.hot}, ${tint(ACCENTS.hot, 55)})` }} />
                    </div>
                    <span className="text-[10px] font-medium capitalize text-ink-soft">{new Intl.DateTimeFormat(bcp, { weekday: "short" }).format(new Date(`${dgc.date}T12:00:00`))}</span>
                  </div>
                );
              })}
            </div>
          </ScrubOverlay>
          <div className="mt-2 flex items-center gap-4 text-[10px] text-ink-dim">
            <span className="inline-flex items-center gap-1.5"><span className="inline-block h-2 w-2 rounded-full" style={{ background: WATER }} />{p("rainShort")}</span>
            <span className="inline-flex items-center gap-1.5"><span className="inline-block h-2 w-2 rounded-full" style={{ background: ACCENTS.hot }} />{p("et0Short")}</span>
          </div>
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
              <Link key={c.name} href={`${prefix}${cityPath(c).replace("/weather/", "/farming-weather/")}`} className="inline-flex items-center gap-1.5 inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">
                <Flag code={city.countryCode} className="-ms-0.5" />
                {localizedCity(c.name, lang)}
              </Link>
            ))}
          </div>
        </section>
      )}

      <WorldViewStrip lang={lang} view="farming-weather" heading={ps(lang, "common.worldwide")} prefix={prefix} />

      <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <p className="px-1 text-[11px] leading-relaxed text-ink-dim">{p("source")}</p>
      <Link href={`${prefix}/about`} className="block px-1 text-[11px] text-ink-dim transition hover:text-ink-soft">{ps(lang, "common.freshness")}</Link>
    </div>
    </AdsAllowedProvider>
  );
}
