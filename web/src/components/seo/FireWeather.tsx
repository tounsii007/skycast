// Locale-aware fire-weather (wildfire-danger) page body — rendered by /fire-weather/<…> and its
// /<lang>/ twins. Server component, ISR. Open-Meteo has no ready fire index, so this derives a
// 0–100 danger score from heat, low humidity, wind and antecedent dryness (days since rain) and
// shows the driving ingredients + a 7-day outlook. Explicitly model guidance, NOT an official fire
// warning. Design exemplar for the modern view theme (ember gradient hero + coloured danger bar).
import Link from "next/link";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { ViewHero } from "@/components/seo/ViewHero";
import { cityVerticalContext } from "@/lib/seo/city-vertical-context";
import { fireSiteParagraph } from "@/lib/seo/fire-site-facts";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { topCitiesOf } from "@/lib/db/seo";
import { citySecondaryIndexable, citySecondaryIndexableLang } from "@/lib/seo/robots";
import { localizedCountry, localizedCity } from "@/lib/place-i18n";
import { getFireCached } from "@/lib/seo/fire-cached";
import { hasFireData } from "@/lib/seo/data-quality";
import type { FireDanger, FireDay } from "@/lib/fire-server";
import { fmtNum, speedUnit } from "@/lib/units";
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
import { BCP47, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import type { City } from "@/lib/world-cities";

const DANGER_COLOR: Record<FireDanger, string> = {
  low: ACCENTS.good,
  moderate: ACCENTS.mod,
  high: ACCENTS.warn,
  veryHigh: ACCENTS.bad,
  extreme: ACCENTS.extreme,
};

// `slug` (the requested segments) is still accepted for route parity but deliberately NOT read:
// every URL this page publishes about itself is derived from the RESOLVED `city`.
export async function FireWeather({ city, lang }: { city: City; lang: PageLang; slug: string[] }) {
  const bcp = BCP47[lang];
  const rtl = isRtlLang(lang);
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  const cityName = localizedCity(city.name, lang);
  // Same-name places carry their region in the HEADING here too, exactly as the /weather page
  // does — "UV Index in Friedberg" is as ambiguous as "Weather in Friedberg" was.
  const cityLabel = cityLabelWithRegion(cityName, city, lang);
  const prefix = lang === "en" ? "" : `/${lang}`;
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, `fire.${k}`, vars);
  const n = (v: number | null, digits = 0) => (v == null ? "—" : fmtNum(v, bcp, { maximumFractionDigits: digits }));
  const wd = (date: string) => new Intl.DateTimeFormat(bcp, { weekday: "short" }).format(new Date(`${date}T12:00:00`));

  const data = await getFireCached(city.lat, city.lon);
  // ONE canonical path per render, built from the RESOLVED place: the breadcrumb leaf, the WebPage
  // @id/url and the Dataset url below all reuse this value. It was assembled from the REQUEST
  // segments before, so a superseded or mis-cased slug declared ITSELF canonical while the city
  // rung above it already named the resolved place. null ⇒ no publishable URL for this place in
  // this view; the url-bearing nodes are then dropped rather than aimed at a guess.
  const path = viewPagePath("fire-weather", city, prefix);

  if (!data || !hasFireData(data)) {
    return (
      <div dir={rtl ? "rtl" : "ltr"} className="pb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{p("h1", { city: cityLabel, country })}</h1>
        <p className="mt-3 text-sm text-ink-dim">{p("unavailable")}</p>
      </div>
    );
  }

  const cur = data.current;
  const danger = data.danger;
  const dangerColor = danger ? DANGER_COLOR[danger] : ACCENTS.info;
  const dangerLabel = danger ? p(`danger.${danger}`) : "—";
  const score = data.score ?? 0;
  const dsr = data.daysSinceRain;
  const dsrLabel = dsr >= 10 ? `${n(dsr)}+` : n(dsr);
  const days = data.days.slice(0, 7);

  const summary = p("summary", { level: dangerLabel.toLowerCase(), score: n(data.score) });

  // Fire-danger gradient bar: green → amber → orange → red → purple with a marker at the score.
  const barGradient = `linear-gradient(90deg, ${ACCENTS.good} 0%, ${ACCENTS.good} 16%, ${ACCENTS.mod} 32%, ${ACCENTS.warn} 52%, ${ACCENTS.bad} 72%, ${ACCENTS.extreme} 92%, ${ACCENTS.extreme} 100%)`;

  // Only link siblings/cross-verticals that are indexable (50k gate); wider fetch keeps the
  // country strip full for small countries. Same predicate gates the same-city cross-vertical chips.
  const secondaryIndexable = citySecondaryIndexableLang(city, lang);
  const others = (await topCitiesOf(city.countryCode, 24)).filter((c) => c.name.toLowerCase() !== city.name.toLowerCase()).filter(citySecondaryIndexable).slice(0, 12);
  // Built ONCE and reused by the breadcrumb crumb below, which rebuilt it: cityPath() costs
  // 13.1 us per call (a fresh Intl.DisplayNames per country slug; node 25, measured 30.08.2026).
  const weatherHref = `${prefix}${cityPath(city)}`;
  const updatedIso = new Date().toISOString();

  const faqs = [
    { q: p("faqQ1", { city: cityName }), a: p("faqA1", { city: cityName, level: dangerLabel.toLowerCase(), days: dsrLabel }) },
    { q: p("faqQ2"), a: p("faqA2") },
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
      variables: dsVars(lang, ["Fire-danger score (0–100)", "Temperature (°C)", "Minimum humidity (%)", "Maximum wind (km/h)", "Days since rain"]),
      dateModified: updatedIso,
      inLanguage: bcp,
    }) : null,
    faqLd(faqs),
  ]);

  const tile = (label: string, value: string, sub: string, tipSub: string, accent: string = ACCENTS.info) => (
    <HoverTip className="block" ariaLabel={label} tip={{ label, value, sub: tipSub, accent }}>
      <div className="metric-tile px-3.5 py-3">
        <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{label}</div>
        <div className="tnum mt-1 text-2xl font-semibold text-ink">{value}</div>
        <div className="mt-0.5 text-[11px] text-ink-dim">{sub}</div>
      </div>
    </HoverTip>
  );

  // What is true of THIS site rather than of fire pages in general — when the next wet day lands
  // and what it brings, which ingredient is actually carrying the rating, the shape of the week,
  // the gust factor, and what the air is drying fine dead fuels toward. Measured 29.08.2026,
  // 78 % of a fire page stood word for word on every other one; this is the part that does not.
  // Silent on the score, today's band, and every raw tile value — all printed already, several
  // twice. See lib/seo/fire-site-facts.
  const siteStory = fireSiteParagraph(lang as PageLang, {
    name: cityName,
    current: { tempC: cur.tempC, rhPct: cur.rhPct, windKmh: cur.windKmh, gustKmh: cur.gustKmh },
    days: data.days,
    // The five band names the page already translates, handed over rather than duplicated into a
    // second dictionary that would then have to be kept in sync with this one.
    bandNames: {
      low: p("danger.low"),
      moderate: p("danger.moderate"),
      high: p("danger.high"),
      veryHigh: p("danger.veryHigh"),
      extreme: p("danger.extreme"),
    },
  });

  // Evergreen, per-place context (place-sun-geometry.ts) — see city-vertical-context.ts.
  const sunContext = cityVerticalContext("fire", lang as never, city);

  return (
    <AdsAllowedProvider value={secondaryIndexable}>
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-5 pb-6">
      <SetPagePlace name={city.name} countryCode={city.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={prefix || "/"} className="inline-flex min-h-6 items-center transition hover:text-ink">{ps(lang, "common.weatherForecast")}</Link>
        <span className="mx-1.5">/</span>
        <Link href={weatherHref} className="inline-flex min-h-6 items-center transition hover:text-ink">{cityName}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{p("breadcrumb")}</span>
      </nav>

      <ViewHero view="fire" eyebrow={p("breadcrumb")} title={p("h1", { city: cityLabel, country })} summary={summary} dir={rtl ? "rtl" : "ltr"} />

      {/* Evergreen per-place paragraph — derived from latitude, so it is exact everywhere,
          stable across crawls and genuinely about THIS city. */}
      {sunContext && <p className="px-1 text-[13px] leading-relaxed text-ink-soft">{sunContext}</p>}

      {/* Server-rendered, so it is in the crawlable HTML: what this SITE does, as opposed to
          what a fire page says. See lib/seo/fire-site-facts. */}
      {siteStory && <p className="px-1 text-[13px] leading-relaxed text-ink-soft">{siteStory}</p>}

      {/* ── Danger gauge ────────────────────────────────────────────────────── */}
      <section className="rounded-3xl glass p-5" aria-label={p("nowHeading")}>
        <h2 className="mb-4 text-sm font-semibold text-ink">{p("nowHeading")}</h2>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="shrink-0">
            <div className="flex items-baseline gap-2">
              <span className="tnum text-5xl font-bold leading-none" style={{ color: dangerColor }}>{n(data.score)}</span>
              <span className="text-sm text-ink-dim">/ 100</span>
            </div>
            <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold" style={{ background: tint(dangerColor, 16), color: dangerColor }}>
              <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ background: dangerColor }} />
              {dangerLabel}
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <div className="relative" dir="ltr">
              <div className="h-3 w-full rounded-full" style={{ background: barGradient }} />
              {/* marker */}
              <div className="absolute -top-1 h-5 w-[3px] -translate-x-1/2 rounded-full bg-white shadow-[0_0_0_1.5px_rgba(0,0,0,0.35)]" style={{ left: `${Math.max(1, Math.min(99, score))}%` }} />
            </div>
            <div className="mt-1.5 flex justify-between text-[9px] font-medium uppercase tracking-wide text-ink-dim" dir="ltr">
              <span>{p("danger.low")}</span>
              <span>{p("danger.moderate")}</span>
              <span>{p("danger.high")}</span>
              <span>{p("danger.veryHigh")}</span>
              <span>{p("danger.extreme")}</span>
            </div>
            <p className="mt-2 text-[12px] leading-relaxed text-ink-dim">{p("gaugeNote")}</p>
          </div>
        </div>

        {/* Ingredient tiles */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {tile(p("temp"), `${n(cur.tempC)}°`, `${p("vpd")} ${n(cur.vpdKpa, 1)} kPa`, p("tempNote"), ACCENTS.hot)}
          {tile(p("humidity"), `${n(cur.rhPct)}%`, p("humidityNote"), p("humidityTip"), ACCENTS.teal)}
          {tile(p("wind"), `${n(cur.windKmh)}`, `${speedUnit("metric", lang)} · ${p("gusts")} ${n(cur.gustKmh)}`, p("windTip"), ACCENTS.info)}
          {tile(p("daysSinceRain"), dsrLabel, p("daysSinceRainNote"), p("daysSinceRainTip"), dangerColor)}
          {tile(p("vpd"), `${n(cur.vpdKpa, 1)}`, "kPa", p("vpdTip"), ACCENTS.mod)}
        </div>
      </section>

      <AdInArticle />

      {/* ── 7-day fire-danger outlook ───────────────────────────────────────── */}
      {days.length >= 2 && (
        <section className="rounded-3xl glass p-5" aria-label={p("outlookHeading")}>
          <h2 className="mb-1 text-sm font-semibold text-ink">{p("outlookHeading")}</h2>
          <p className="mb-4 text-[12px] leading-relaxed text-ink-dim">{p("outlookNote")}</p>
          <ScrubOverlay
            ariaLabel={p("outlookHeading")}
            cols={days.map((day, i) => ({
              xPct: ((i + 0.5) / days.length) * 100,
              accent: day.danger ? DANGER_COLOR[day.danger] : ACCENTS.info,
              content: {
                label: wd(day.date),
                value: `${n(day.score)} · ${day.danger ? p(`danger.${day.danger}`) : "—"}`,
                sub: `${n(day.tMaxC, 0)}° · ${p("humidity")} ${n(day.rhMinPct)}% · ${p("wind")} ${n(day.windMaxKmh)} ${speedUnit("metric", lang)}`,
                accent: day.danger ? DANGER_COLOR[day.danger] : ACCENTS.info,
              },
            }))}
          >
            <div className="flex items-end justify-between gap-1.5" dir="ltr">
              {days.map((day: FireDay) => {
                const s = day.score ?? 0;
                const col = day.danger ? DANGER_COLOR[day.danger] : ACCENTS.info;
                return (
                  <div key={day.date} className="flex flex-1 flex-col items-center gap-1.5">
                    <span className="tnum text-[11px] font-semibold" style={{ color: col }}>{n(day.score)}</span>
                    <div className="flex h-24 w-full items-end justify-center">
                      <div className="w-full max-w-[2.25rem] rounded-t-md" style={{ height: `${Math.max(4, s)}%`, background: `linear-gradient(to top, ${col}, ${tint(col, 55)})` }} />
                    </div>
                    <span className="text-[10px] font-medium capitalize text-ink-soft">{wd(day.date)}</span>
                  </div>
                );
              })}
            </div>
          </ScrubOverlay>
          <div className="mt-2 text-[10px] text-ink-dim">{p("scoreLabel")} 0–100</div>
        </section>
      )}

      {/* ── Disclaimer ──────────────────────────────────────────────────────── */}
      <section className="rounded-3xl p-4" style={{ background: tint(ACCENTS.warn, 8), border: `1px solid ${tint(ACCENTS.warn, 22)}` }}>
        <p className="text-[12px] leading-relaxed text-ink-soft"><span className="font-semibold" style={{ color: ACCENTS.warn }}>⚠ {p("disclaimerLabel")}</span> {p("disclaimer")}</p>
      </section>

      {/* ── More for this city ──────────────────────────────────────────────── */}
      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{ps(lang, "common.moreFor", { city: cityName })}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={weatherHref} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{ps(lang, "common.weatherForecast")}</Link>
          {secondaryIndexable && (
            <>
              <Link href={weatherHref.replace("/weather/", "/heat-stress/")} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{ps(lang, "heatstress.breadcrumb")}</Link>
              <Link href={weatherHref.replace("/weather/", "/farming-weather/")} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{ps(lang, "farming.breadcrumb")}</Link>
            </>
          )}
        </div>
      </section>

      {others.length > 0 && (
        <section className="rounded-3xl glass p-5">
          <h2 className="text-sm font-semibold text-ink">{p("breadcrumb")} · {country}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {others.map((c) => (
              <Link key={c.name} href={`${prefix}${cityPath(c).replace("/weather/", "/fire-weather/")}`} className="inline-flex items-center gap-1.5 inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">
                <Flag code={city.countryCode} className="-ms-0.5" />
                {localizedCity(c.name, lang)}
              </Link>
            ))}
          </div>
        </section>
      )}

      <WorldViewStrip lang={lang} view="fire-weather" heading={ps(lang, "common.worldwide")} prefix={prefix} />

      <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <p className="px-1 text-[11px] leading-relaxed text-ink-dim">{p("source")}</p>
      <Link href={`${prefix}/about`} className="block px-1 text-[11px] text-ink-dim transition hover:text-ink-soft">{ps(lang, "common.freshness")}</Link>
    </div>
    </AdsAllowedProvider>
  );
}
