// Locale-aware wind-energy weather page body — rendered by /wind-energy/<…> and its /<lang>/ twins.
// Server component, ISR. Built on the Open-Meteo forecast API's HUB-HEIGHT wind fields: wind speed
// and direction at 10/80/120/180 m. Wind grows with height (boundary-layer shear), which is why
// turbines are tall — so a vertical wind profile plus a generic onshore turbine power curve turns
// the raw wind into a capacity-factor estimate for a modern turbine. All copy localized.
import Link from "next/link";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { topCitiesOf } from "@/lib/db/seo";
import { citySecondaryIndexable, citySecondaryIndexableLang } from "@/lib/seo/robots";
import { localizedCountry, localizedCity } from "@/lib/place-i18n";
import { getWindEnergyCached } from "@/lib/seo/wind-energy-cached";
import { capacityFactor } from "@/lib/wind-energy-server";
import { hasWindEnergyData } from "@/lib/seo/data-quality";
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
import { BCP47, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import { windSiteParagraph } from "@/lib/seo/wind-site-facts";
import type { City } from "@/lib/world-cities";

/** Capacity-factor → generation-rating key + accent colour. Storm shutdown (wind ≥ cut-out) is its
 *  own state because the capacity factor there is 0 for the opposite reason to a calm. */
function genRating(cf: number | null, hubWindKmh: number | null): { key: string; accent: string } | null {
  if (hubWindKmh != null && hubWindKmh / 3.6 >= 25) return { key: "shutdown", accent: ACCENTS.bad };
  if (cf == null) return null;
  if (cf < 0.15) return { key: "low", accent: ACCENTS.info };
  if (cf < 0.45) return { key: "moderate", accent: ACCENTS.teal };
  if (cf < 0.8) return { key: "strong", accent: ACCENTS.good };
  return { key: "excellent", accent: ACCENTS.good };
}

// `slug` (the requested segments) is still accepted for route parity but deliberately NOT read:
// every URL this page publishes about itself is derived from the RESOLVED `city`.
export async function WindEnergy({ city, lang }: { city: City; lang: PageLang; slug: string[] }) {
  const bcp = BCP47[lang];
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  const cityName = localizedCity(city.name, lang);
  // Same-name places carry their region in the HEADING here too, exactly as the /weather page
  // does — "UV Index in Friedberg" is as ambiguous as "Weather in Friedberg" was.
  const cityLabel = cityLabelWithRegion(cityName, city, lang);
  const prefix = lang === "en" ? "" : `/${lang}`;
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, `windenergy.${k}`, vars);
  const n = (v: number | null, digits = 0) => (v == null ? "—" : fmtNum(v, bcp, { maximumFractionDigits: digits }));
  const pct = (v: number | null) => (v == null ? "—" : `${Math.round(v * 100)}%`);
  const kmh = (v: number | null) => (v == null ? "—" : `${fmtNum(v, bcp, { maximumFractionDigits: 0 })} ${speedUnit("metric", lang)}`);

  const data = await getWindEnergyCached(city.lat, city.lon);

  // ONE canonical path per render, built from the RESOLVED place: the breadcrumb leaf, the WebPage
  // @id/url and the Dataset url below all reuse this value. It was assembled from the REQUEST
  // segments before, so a superseded or mis-cased slug declared ITSELF canonical while the city
  // rung above it already named the resolved place. null ⇒ no publishable URL for this place in
  // this view; the url-bearing nodes are then dropped rather than aimed at a guess.
  const path = viewPagePath("wind-energy", city, prefix);

  if (!data || !hasWindEnergyData(data)) {
    return (
      <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="pb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{p("h1", { city: cityLabel, country })}</h1>
        <p className="mt-3 text-sm text-ink-dim">{p("unavailable")}</p>
      </div>
    );
  }

  const cur = data.current;
  const rating = genRating(cur.capacityFactor, cur.hubWindKmh);
  const ratingLabel = rating ? p(`rating.${rating.key}`) : "—";

  // Vertical wind profile: ascending height. The bar length encodes wind speed so the shear
  // (faster with height) is obvious at a glance.
  const bands = data.levels.slice().sort((a, b) => a.heightM - b.heightM);
  const maxWind = Math.max(1, ...bands.map((b) => b.windKmh ?? 0));

  const summary = p("summary", {
    hub: kmh(cur.hubWindKmh),
    height: `${data.hubHeightM} m`,
    cf: pct(cur.capacityFactor),
  });

  // What is true of THIS site rather than of wind pages in general — shear against the 10 m wind,
  // elevation, whether the week has one wind or several, how far output swings. Measured
  // 26.08.2026, 82 % of a wind-energy page stood word for word on every other one; this is the
  // part that does not. See lib/seo/wind-site-facts.
  const siteStory = windSiteParagraph(lang as PageLang, {
    name: cityName,
    elevationM: data.elevationM,
    hubHeightM: data.hubHeightM,
    hubWindKmh: cur.hubWindKmh,
    surfaceWindKmh: cur.surfaceWindKmh,
    dayDirections: data.days.map((d) => d.windDirDominant),
    dayCapacity: data.days.map((d) => d.capacityFactorMean),
  });

  // ── Turbine power-curve samples (0 → 28 m/s). cf(v) via the shared model, so the illustration
  // can never drift from the numbers on the page. ────────────────────────────────────────────
  const V_MAX = 28;
  const W = 280;
  const H = 120;
  const x = (vMs: number) => (vMs / V_MAX) * W;
  const y = (cf: number) => H - cf * H;
  const curvePts: Array<{ v: number; cf: number }> = [];
  for (let v = 0; v <= V_MAX; v += 0.5) curvePts.push({ v, cf: capacityFactor(v * 3.6) ?? 0 });
  const curveD = curvePts.map((pt, i) => `${i === 0 ? "M" : "L"}${x(pt.v).toFixed(1)},${y(pt.cf).toFixed(1)}`).join(" ");
  const areaD = `${curveD} L${x(V_MAX).toFixed(1)},${H} L0,${H} Z`;
  const vCur = cur.hubWindKmh != null ? cur.hubWindKmh / 3.6 : null;
  const cfCur = cur.capacityFactor ?? 0;
  // One hover column per integer wind speed across the curve.
  const curveCols: ScrubCol[] = Array.from({ length: V_MAX + 1 }, (_, v) => {
    const cf = capacityFactor(v * 3.6) ?? 0;
    return {
      xPct: (v / V_MAX) * 100,
      yPct: (1 - cf) * 100,
      accent: ACCENTS.teal,
      content: {
        label: `${n(v * 3.6, 0)} ${speedUnit("metric", lang)}`,
        value: `${Math.round(cf * 100)}%`,
        sub: p("powerCurveTip", { ms: n(v, 0) }),
        accent: ACCENTS.teal,
      },
    };
  });

  // Cross-links: this country's other cities' wind-energy pages.
  // Only link siblings/cross-verticals that are indexable (50k gate); wider fetch keeps the
  // country strip full for small countries. Same predicate gates the same-city cross-vertical chips.
  const secondaryIndexable = citySecondaryIndexableLang(city, lang);
  const others = (await topCitiesOf(city.countryCode, 24)).filter((c) => c.name.toLowerCase() !== city.name.toLowerCase()).filter(citySecondaryIndexable).slice(0, 12);
  // Built ONCE and reused by the breadcrumb crumb below, which rebuilt it: cityPath() costs
  // 13.1 us per call (a fresh Intl.DisplayNames per country slug; node 25, measured 30.08.2026).
  const weatherHref = `${prefix}${cityPath(city)}`;
  const updatedIso = new Date().toISOString();

  const faqs = [
    { q: p("faqQ1", { city: cityName }), a: p("faqA1", { city: cityName, hub: kmh(cur.hubWindKmh), height: `${data.hubHeightM} m`, cf: pct(cur.capacityFactor) }) },
    {
      q: p("faqQ2"),
      // The methodology half is the same for every site and stays so; the closing sentence is
      // this site's own two readings. Measured 26.08.2026 this answer carried 62 words and not
      // one placeholder — the same shape the comparison view's "how is this calculated" had.
      a: cur.hubWindKmh != null && cur.surfaceWindKmh != null
        ? `${p("faqA2")} ${p("faqA2Site", { city: cityName, surface: kmh(cur.surfaceWindKmh), hub: kmh(cur.hubWindKmh), height: `${data.hubHeightM} m`, ratio: fmtNum(Math.round((cur.hubWindKmh / Math.max(1, cur.surfaceWindKmh)) * 10) / 10, bcp, { maximumFractionDigits: 1 }) })}`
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
      variables: dsVars(lang, ["Hub-height wind speed (km/h)", "Wind direction (°)", "Wind gusts (km/h)", "Capacity factor (%)"]),
      dateModified: updatedIso,
      inLanguage: bcp,
    }) : null,
    faqLd(faqs),
  ]);

  // Evergreen, per-place context (place-sun-geometry.ts) — see city-vertical-context.ts.
  const sunContext = cityVerticalContext("wind", lang as never, city);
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

      <ViewHero view="windenergy" eyebrow={p("breadcrumb")} title={p("h1", { city: cityLabel, country })} summary={summary} dir={isRtlLang(lang) ? "rtl" : "ltr"} />
      {/* Server-rendered, so it is in the crawlable HTML: what this SITE does, as opposed
          to what a wind page says. See lib/seo/wind-site-facts. */}
      {siteStory && <p className="px-1 text-[13px] leading-relaxed text-ink-soft">{siteStory}</p>}

      {/* Evergreen per-place paragraph — derived from latitude, so it is exact everywhere,
          stable across crawls and genuinely about THIS city. */}
      {sunContext && <p className="px-1 text-[13px] leading-relaxed text-ink-soft">{sunContext}</p>}

      {/* ── Now: hub-height wind, capacity factor, gusts, direction ──────────── */}
      <section className="rounded-3xl glass p-5" aria-label={p("nowHeading")}>
        <h2 className="mb-4 text-sm font-semibold text-ink">{p("nowHeading")}</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <HoverTip className="block" ariaLabel={p("hubWind")} tip={{ label: p("hubWind", { height: `${data.hubHeightM} m` }), value: kmh(cur.hubWindKmh), sub: p("hubWindNote", { height: `${data.hubHeightM} m` }), accent: ACCENTS.teal }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{p("hubWind", { height: `${data.hubHeightM} m` })}</div>
              <div className="tnum mt-1 text-2xl font-semibold text-ink">{n(cur.hubWindKmh)} <span className="text-xs font-normal text-ink-dim">{speedUnit("metric", lang)}</span></div>
              <div className="mt-0.5 text-[11px] text-ink-dim">{cur.windDir != null ? compass(cur.windDir) : "—"} · {p("surface")} {n(cur.surfaceWindKmh)}</div>
            </div>
          </HoverTip>
          <HoverTip className="block" ariaLabel={p("capacityFactor")} tip={{ label: p("capacityFactor"), value: pct(cur.capacityFactor), sub: p("capacityFactorNote"), accent: rating?.accent ?? ACCENTS.teal }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{p("capacityFactor")}</div>
              <div className="tnum mt-1 text-2xl font-semibold" style={{ color: rating?.accent ?? undefined }}>{pct(cur.capacityFactor)}</div>
              <div className="mt-0.5 text-[11px] font-medium" style={{ color: rating?.accent ?? undefined }}>{ratingLabel}</div>
            </div>
          </HoverTip>
          <HoverTip className="block" ariaLabel={p("gusts")} tip={{ label: p("gusts"), value: kmh(cur.gustKmh), sub: p("gustsNote"), accent: ACCENTS.info }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{p("gusts")}</div>
              <div className="tnum mt-1 text-2xl font-semibold text-ink">{n(cur.gustKmh)} <span className="text-xs font-normal text-ink-dim">{speedUnit("metric", lang)}</span></div>
            </div>
          </HoverTip>
          <div className="metric-tile px-3.5 py-3">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{p("direction")}</div>
            <div className="tnum mt-1 text-2xl font-semibold text-ink">{cur.windDir != null ? `${n(cur.windDir)}°` : "—"}</div>
            <div className="mt-0.5 text-[11px] text-ink-dim">{cur.windDir != null ? compass(cur.windDir) : "—"}</div>
          </div>
        </div>
      </section>

      {/* ── Wind profile by height (the shear hero) ─────────────────────────── */}
      <section className="rounded-3xl glass p-5" aria-label={p("profileHeading")}>
        <h2 className="mb-1 text-sm font-semibold text-ink">{p("profileHeading")}</h2>
        <p className="mb-4 text-[12px] leading-relaxed text-ink-dim">{p("profileNote")}</p>
        <ul className="space-y-2.5" dir="ltr">
          {bands.slice().reverse().map((b) => {
            const widthPct = Math.max(6, ((b.windKmh ?? 0) / maxWind) * 100);
            const isHub = b.heightM === data.hubHeightM;
            const accent = isHub ? ACCENTS.teal : ACCENTS.info;
            return (
              <li key={b.heightM}>
                <HoverTip
                  className="block"
                  ariaLabel={`${b.heightM} m · ${kmh(b.windKmh)}`}
                  tip={{ label: `${b.heightM} m`, value: kmh(b.windKmh), sub: b.windDir != null ? `${p("direction")} ${compass(b.windDir)}${isHub ? ` · ${p("hubShort")}` : ""}` : undefined, accent }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-16 shrink-0 text-right text-[11px] font-semibold tabular-nums text-ink-soft">{b.heightM} m{isHub && <span className="ms-1 text-[9px] font-normal text-ink-dim">·{p("hubShort")}</span>}</div>
                    <div className="h-6 flex-1 overflow-hidden rounded-md" style={{ background: tint(accent, 10) }}>
                      <div className="flex h-full items-center rounded-md px-2" style={{ width: `${widthPct}%`, background: `linear-gradient(to right, ${tint(accent, 40)}, ${accent})` }}>
                        <span className="tnum text-[11px] font-bold text-white/95 [text-shadow:0_1px_2px_rgba(0,0,0,0.4)]">{n(b.windKmh)}</span>
                      </div>
                    </div>
                    <div className="w-20 shrink-0 text-[11px] tabular-nums text-ink-dim">{b.windDir != null ? compass(b.windDir) : "—"}</div>
                  </div>
                </HoverTip>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ── Turbine power curve, with the current wind marked ───────────────── */}
      <section className="rounded-3xl glass p-5" aria-label={p("powerCurveHeading")}>
        <h2 className="mb-1 text-sm font-semibold text-ink">{p("powerCurveHeading")}</h2>
        <p className="mb-4 text-[12px] leading-relaxed text-ink-dim">{p("powerCurveNote")}</p>
        <ScrubOverlay ariaLabel={p("powerCurveHeading")} cols={curveCols}>
          <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" style={{ height: "9rem" }} preserveAspectRatio="none" role="img" aria-hidden="true">
            <defs>
              <linearGradient id="we-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={ACCENTS.teal} stopOpacity="0.35" />
                <stop offset="100%" stopColor={ACCENTS.teal} stopOpacity="0.03" />
              </linearGradient>
            </defs>
            {/* rated plateau band (12–25 m/s) */}
            <rect x={x(12)} y={0} width={x(25) - x(12)} height={H} fill={tint(ACCENTS.good, 8)} />
            <path d={areaD} fill="url(#we-fill)" />
            <path d={curveD} fill="none" stroke={ACCENTS.teal} strokeWidth={2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            {vCur != null && vCur <= V_MAX && (
              <g>
                <line x1={x(vCur)} y1={0} x2={x(vCur)} y2={H} stroke={ACCENTS.good} strokeWidth={1.5} strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
                <circle cx={x(vCur)} cy={y(cfCur)} r={4} fill={ACCENTS.good} stroke="#fff" strokeWidth={1.5} />
              </g>
            )}
          </svg>
        </ScrubOverlay>
        <div className="mt-2 flex items-center justify-between text-[10px] text-ink-dim">
          <span>{p("powerCurveCutIn")}</span>
          <span>{p("powerCurveRated")}</span>
          <span>{p("powerCurveCutOut")}</span>
        </div>
      </section>

      <AdInArticle />

      {/* ── 7-day generation outlook ────────────────────────────────────────── */}
      {data.days.length >= 2 && (
        <section className="rounded-3xl glass p-5" aria-label={p("outlookHeading")}>
          <h2 className="mb-4 text-sm font-semibold text-ink">{p("outlookHeading")}</h2>
          <ScrubOverlay
            ariaLabel={p("outlookHeading")}
            cols={data.days.map((d, i) => ({
              xPct: ((i + 0.5) / data.days.length) * 100,
              accent: ACCENTS.teal,
              content: {
                label: new Intl.DateTimeFormat(bcp, { weekday: "short" }).format(new Date(`${d.date}T12:00:00`)),
                value: pct(d.capacityFactorMean),
                sub: `${p("meanWind")}: ${kmh(d.hubWindMeanKmh)}${d.windDirDominant != null ? ` ${compass(d.windDirDominant)}` : ""}`,
                accent: ACCENTS.teal,
              },
            }))}
          >
            <div className="flex items-end justify-between gap-2" dir="ltr">
              {data.days.map((d) => {
                const cf = d.capacityFactorMean ?? 0;
                const r = genRating(d.capacityFactorMean, d.hubWindMeanKmh);
                return (
                  <div key={d.date} className="flex flex-1 flex-col items-center gap-1.5">
                    <span className="tnum text-[11px] font-semibold text-ink">{pct(d.capacityFactorMean)}</span>
                    <div className="flex h-24 w-full items-end justify-center">
                      <div className="w-full max-w-[2.25rem] rounded-t-md" style={{ height: `${Math.max(4, cf * 100)}%`, background: `linear-gradient(to top, ${r?.accent ?? ACCENTS.teal}, ${tint(r?.accent ?? ACCENTS.teal, 55)})` }} />
                    </div>
                    <span className="text-[10px] font-medium capitalize text-ink-soft">{new Intl.DateTimeFormat(bcp, { weekday: "short" }).format(new Date(`${d.date}T12:00:00`))}</span>
                    <span className="tnum text-[9px] text-ink-dim">{n(d.hubWindMeanKmh)}</span>
                  </div>
                );
              })}
            </div>
          </ScrubOverlay>
          <div className="mt-2 text-[10px] text-ink-dim">{p("capacityFactor")} · {p("meanWind")} ({speedUnit("metric", lang)})</div>
        </section>
      )}

      {/* ── More for this city ──────────────────────────────────────────────── */}
      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{ps(lang, "common.moreFor", { city: cityName })}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={weatherHref} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{ps(lang, "common.weatherForecast")}</Link>
          {secondaryIndexable && (
            <>
              <Link href={weatherHref.replace("/weather/", "/solar-weather/")} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{ps(lang, "solar.breadcrumb")}</Link>
              <Link href={weatherHref.replace("/weather/", "/mountain-weather/")} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{ps(lang, "mountain.breadcrumb")}</Link>
            </>
          )}
        </div>
      </section>

      {others.length > 0 && (
        <section className="rounded-3xl glass p-5">
          <h2 className="text-sm font-semibold text-ink">{p("breadcrumb")} · {country}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {others.map((c) => (
              <Link key={c.name} href={`${prefix}${cityPath(c).replace("/weather/", "/wind-energy/")}`} className="inline-flex items-center gap-1.5 inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">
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
      <WorldViewStrip lang={lang} view="wind-energy" heading={ps(lang, "common.worldwide")} prefix={prefix} />

      <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <p className="px-1 text-[11px] leading-relaxed text-ink-dim">{p("source")}</p>
      <Link href={`${prefix}/about`} className="block px-1 text-[11px] text-ink-dim transition hover:text-ink-soft">{ps(lang, "common.freshness")}</Link>
    </div>
    </AdsAllowedProvider>
  );
}
