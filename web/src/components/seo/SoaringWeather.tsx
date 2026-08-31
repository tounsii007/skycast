// Locale-aware thermal / soaring (paragliding & gliding) weather page body — rendered by
// /soaring-weather/<…> and its /<lang>/ twins. Server component, ISR. Built on the Open-Meteo
// forecast fields that matter to a free-flying pilot: the convective boundary-layer height (the
// "thermal top" a thermal can climb to), instability (CAPE, lifted index), the day's best thermal
// window, and wind at the 10 m / 925 hPa / 850 hPa flight levels. All copy localized.
import Link from "next/link";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { topCitiesOf } from "@/lib/db/seo";
import { citySecondaryIndexable, cityMicroNicheIndexable } from "@/lib/seo/robots";
import { localizedCountry, localizedCity } from "@/lib/place-i18n";
import { getSoaringCached } from "@/lib/seo/soaring-cached";
import { hasSoaringData } from "@/lib/seo/data-quality";
import { compass, fmtNum, speedUnit } from "@/lib/units";
import { ACCENTS } from "@/lib/colors";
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
import type { City } from "@/lib/world-cities";
import type { SoaringHour } from "@/lib/soaring-server";

const SOAR = "#f0a04b"; // warm thermal accent

// `slug` (the requested segments) is still accepted for route parity but deliberately NOT read:
// every URL this page publishes about itself is derived from the RESOLVED `city`.
export async function SoaringWeather({ city, lang }: { city: City; lang: PageLang; slug: string[] }) {
  const bcp = BCP47[lang];
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  const cityName = localizedCity(city.name, lang);
  // Same-name places carry their region in the HEADING here too, exactly as the /weather page
  // does — "UV Index in Friedberg" is as ambiguous as "Weather in Friedberg" was.
  const cityLabel = cityLabelWithRegion(cityName, city, lang);
  const prefix = lang === "en" ? "" : `/${lang}`;
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, `soaring.${k}`, vars);
  const n = (v: number | null, digits = 0) => (v == null ? "—" : fmtNum(v, bcp, { maximumFractionDigits: digits }));
  const m = (v: number | null) => (v == null ? "—" : `${fmtNum(v, bcp, { maximumFractionDigits: 0 })} m`);
  const hhmm = (iso: string | null) =>
    iso ? new Intl.DateTimeFormat(bcp, { hour: "2-digit", minute: "2-digit" }).format(new Date(iso.length <= 16 ? `${iso}:00` : iso)) : "—";
  const strengthLabel = (s: string | null) => (s ? p(`strength.${s}`) : "—");

  const data = await getSoaringCached(city.lat, city.lon);

  // ONE canonical path per render, built from the RESOLVED place: the breadcrumb leaf, the WebPage
  // @id/url and the Dataset url below all reuse this value. It was assembled from the REQUEST
  // segments before, so a superseded or mis-cased slug declared ITSELF canonical while the city
  // rung above it already named the resolved place. null ⇒ no publishable URL for this place in
  // this view; the url-bearing nodes are then dropped rather than aimed at a guess.
  const path = viewPagePath("soaring-weather", city, prefix);

  if (!data || !hasSoaringData(data)) {
    return (
      <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="pb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{p("h1", { city: cityLabel, country })}</h1>
        <p className="mt-3 text-sm text-ink-dim">{p("unavailable")}</p>
      </div>
    );
  }

  const cur = data.current;
  const win = data.bestWindow;

  // Hourly thermal profile: the first forecast day's daylight hours (fall back to the first 14
  // hours if the model reports no daytime slot, so the chart is never empty).
  const day0 = data.hours[0]?.time.slice(0, 10);
  const daylight = data.hours.filter((h) => h.time.slice(0, 10) === day0 && h.isDay && h.blHeightM != null);
  const chartHours: SoaringHour[] = (daylight.length >= 4 ? daylight : data.hours.slice(0, 14)).filter((h) => h.blHeightM != null);
  const maxBL = Math.max(1, ...chartHours.map((h) => h.blHeightM ?? 0));

  // The day's DEEPENING, for the "what is the boundary layer height?" answer. The peak is already
  // on this page twice — the best-window lead and the chart caption — so naming it a third time
  // would be noise. What no sentence says is where the layer starts and how much it gains, which
  // is the part that answers why a dead morning turns into a flyable afternoon. Only from a real
  // daylight profile: the 14-hour fallback starts at the current hour, so its first reading is not
  // a morning reading.
  const morningBL = daylight.length >= 4 ? (chartHours[0]?.blHeightM ?? null) : null;
  const blGain = morningBL != null && maxBL > morningBL ? maxBL - morningBL : null;

  const summary = p("summary", {
    top: cur.thermalTopM != null ? m(cur.thermalTopM) : "—",
    strength: strengthLabel(cur.strength),
    window: win ? `${hhmm(win.startTime)}–${hhmm(win.endTime)}` : "—",
  });

  // Cross-links: this country's other cities' soaring-weather pages.
  // The sibling mesh is a micro-niche vertical (300k gate); the same-city cross-vertical chips
  // point at 50k verticals (mountain/solar), so they use the secondary gate. Wider fetch keeps the
  // country strip full for small countries.
  const secondaryIndexable = citySecondaryIndexable(city);
  const others = (await topCitiesOf(city.countryCode, 24)).filter((c) => c.name.toLowerCase() !== city.name.toLowerCase()).filter(cityMicroNicheIndexable).slice(0, 12);
  // Built ONCE and reused by the breadcrumb crumb below, which rebuilt it: cityPath() costs
  // 13.1 us per call (a fresh Intl.DisplayNames per country slug; node 25, measured 30.08.2026).
  const weatherHref = `${prefix}${cityPath(city)}`;
  const updatedIso = new Date().toISOString();

  const faqs = [
    { q: p("faqQ1", { city: cityName }), a: p("faqA1", { city: cityName, top: m(cur.thermalTopM), strength: strengthLabel(cur.strength) }) },
    {
      q: p("faqQ2"),
      a: blGain != null && blGain >= 300
        ? `${p("faqA2")} ${p("faqA2Site", { morning: m(morningBL), gain: m(blGain) })}`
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
      variables: dsVars(lang, ["Boundary-layer height (m)", "CAPE (J/kg)", "Lifted index", "Cloud base (m)", "Wind aloft (km/h)"]),
      dateModified: updatedIso,
      inLanguage: bcp,
    }) : null,
    faqLd(faqs),
  ]);

  // Line-chart geometry for the thermal profile (SVG 0–100 viewBox space).
  const W = 100;
  const H = 100;
  const px = (i: number) => (chartHours.length > 1 ? (i / (chartHours.length - 1)) * W : W / 2);
  const py = (v: number | null) => H - ((v ?? 0) / maxBL) * (H - 8) - 4;
  const linePts = chartHours.map((h, i) => `${px(i).toFixed(2)},${py(h.blHeightM).toFixed(2)}`).join(" ");
  const areaPts = `0,${H} ${linePts} ${W},${H}`;

  const profileCols: ScrubCol[] = chartHours.map((h, i) => ({
    xPct: chartHours.length > 1 ? (i / (chartHours.length - 1)) * 100 : 50,
    yPct: (py(h.blHeightM) / H) * 100,
    accent: SOAR,
    content: {
      label: hhmm(h.time),
      value: m(h.blHeightM),
      sub: [
        h.cape != null ? `CAPE ${n(h.cape)}` : null,
        h.wind10 != null ? `${p("wind")} ${n(h.wind10)} ${speedUnit("metric", lang)}` : null,
      ]
        .filter(Boolean)
        .join(" · ") || undefined,
      accent: SOAR,
    },
  }));

  const windBands = [
    { key: "surface", label: p("windSurface"), v: cur.wind10, note: "10 m" },
    { key: "l925", label: p("wind925"), v: chartHours.length ? avg(chartHours.map((h) => h.wind925)) : null, note: "925 hPa · ~750 m" },
    { key: "l850", label: p("wind850"), v: chartHours.length ? avg(chartHours.map((h) => h.wind850)) : null, note: "850 hPa · ~1500 m" },
  ];

  // Evergreen, per-place context (place-sun-geometry.ts) — see city-vertical-context.ts.
  const sunContext = cityVerticalContext("soaring", lang as never, city);
  return (
    <AdsAllowedProvider value={cityMicroNicheIndexable(city)}>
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

      <ViewHero view="soaring" eyebrow={p("breadcrumb")} title={p("h1", { city: cityLabel, country })} summary={summary} dir={isRtlLang(lang) ? "rtl" : "ltr"} />

      {/* Evergreen per-place paragraph — derived from latitude, so it is exact everywhere,
          stable across crawls and genuinely about THIS city. */}
      {sunContext && <p className="px-1 text-[13px] leading-relaxed text-ink-soft">{sunContext}</p>}

      {/* ── Now: thermal top, strength, energy, wind ────────────────────────── */}
      <section className="rounded-3xl glass p-5" aria-label={p("nowHeading")}>
        <h2 className="mb-4 text-sm font-semibold text-ink">{p("nowHeading")}</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <HoverTip className="block" ariaLabel={p("thermalTop")} tip={{ label: p("thermalTop"), value: m(cur.thermalTopM), sub: p("thermalTopNote"), accent: SOAR }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{p("thermalTop")}</div>
              <div className="tnum mt-1 text-2xl font-semibold text-ink">{m(cur.thermalTopM)}</div>
              {cur.cloudBaseM != null && <div className="mt-0.5 text-[11px] text-ink-dim">{p("cloudBase")}: {m(cur.cloudBaseM)}</div>}
            </div>
          </HoverTip>
          <HoverTip className="block" ariaLabel={p("strength.label")} tip={{ label: p("strength.label"), value: strengthLabel(cur.strength), sub: p("strengthNote"), accent: SOAR }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{p("strength.label")}</div>
              <div className="mt-1 text-2xl font-semibold text-ink">{strengthLabel(cur.strength)}</div>
            </div>
          </HoverTip>
          <HoverTip className="block" ariaLabel={p("instability")} tip={{ label: p("instability"), value: `${n(cur.cape)} J/kg`, sub: p("instabilityNote"), accent: ACCENTS.info }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{p("instability")}</div>
              <div className="tnum mt-1 text-2xl font-semibold text-ink">{n(cur.cape)} <span className="text-xs font-normal text-ink-dim">J/kg</span></div>
              <div className="mt-0.5 text-[11px] text-ink-dim">{p("liftedIndex")}: {n(cur.liftedIndex, 1)}</div>
            </div>
          </HoverTip>
          <div className="metric-tile px-3.5 py-3">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{p("wind")}</div>
            <div className="tnum mt-1 text-2xl font-semibold text-ink">{n(cur.wind10)} <span className="text-xs font-normal text-ink-dim">{speedUnit("metric", lang)}</span></div>
            <div className="mt-0.5 text-[11px] text-ink-dim">{cur.windDir != null ? compass(cur.windDir) : "—"}</div>
          </div>
        </div>
        {win && (
          <p className="mt-3 text-[12px] text-ink-dim">
            {p("bestWindowLead", { window: `${hhmm(win.startTime)}–${hhmm(win.endTime)}`, peak: m(win.peakM), peakTime: hhmm(win.peakTime) })}
          </p>
        )}
      </section>

      {/* ── Thermal profile through the day (the hero chart) ─────────────────── */}
      <section className="rounded-3xl glass p-5" aria-label={p("profileHeading")}>
        <h2 className="mb-1 text-sm font-semibold text-ink">{p("profileHeading")}</h2>
        <p className="mb-4 text-[12px] leading-relaxed text-ink-dim">{p("profileNote")}</p>
        <ScrubOverlay ariaLabel={p("profileHeading")} cols={profileCols} className="w-full">
          <div className="relative h-40 w-full" dir="ltr">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full" aria-hidden>
              <defs>
                <linearGradient id="soarFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={SOAR} stopOpacity="0.35" />
                  <stop offset="100%" stopColor={SOAR} stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <polygon points={areaPts} fill="url(#soarFill)" />
              <polyline points={linePts} fill="none" stroke={SOAR} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </svg>
          </div>
        </ScrubOverlay>
        <div className="mt-2 flex justify-between text-[10px] text-ink-dim" dir="ltr">
          <span>{chartHours.length ? hhmm(chartHours[0].time) : ""}</span>
          <span>{p("thermalTop")} (m) · {p("peak")}: {m(maxBL)}</span>
          <span>{chartHours.length ? hhmm(chartHours[chartHours.length - 1].time) : ""}</span>
        </div>
      </section>

      <AdInArticle />

      {/* ── Wind at flight levels ───────────────────────────────────────────── */}
      <section className="rounded-3xl glass p-5" aria-label={p("windHeading")}>
        <h2 className="mb-1 text-sm font-semibold text-ink">{p("windHeading")}</h2>
        <p className="mb-4 text-[12px] leading-relaxed text-ink-dim">{p("windNote")}</p>
        <div className="grid gap-3 sm:grid-cols-3">
          {windBands.map((b) => (
            <HoverTip key={b.key} className="block" ariaLabel={`${b.label} ${n(b.v)} ${speedUnit("metric", lang)}`} tip={{ label: b.label, value: `${n(b.v)} ${speedUnit("metric", lang)}`, sub: b.note, accent: ACCENTS.info }}>
              <div className="metric-tile px-3.5 py-3">
                <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{b.label}</div>
                <div className="tnum mt-1 text-xl font-semibold text-ink">{n(b.v)} <span className="text-xs font-normal text-ink-dim">{speedUnit("metric", lang)}</span></div>
                <div className="mt-0.5 text-[11px] text-ink-dim">{b.note}</div>
              </div>
            </HoverTip>
          ))}
        </div>
      </section>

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
              <Link key={c.name} href={`${prefix}${cityPath(c).replace("/weather/", "/soaring-weather/")}`} className="inline-flex items-center gap-1.5 inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">
                <Flag code={city.countryCode} className="-ms-0.5" />
                {localizedCity(c.name, lang)}
              </Link>
            ))}
          </div>
        </section>
      )}

      <WorldViewStrip lang={lang} view="soaring-weather" heading={ps(lang, "common.worldwide")} prefix={prefix} />

      <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <p className="px-1 text-[11px] leading-relaxed text-ink-dim">{p("source")}</p>
      <Link href={`${prefix}/about`} className="block px-1 text-[11px] text-ink-dim transition hover:text-ink-soft">{ps(lang, "common.freshness")}</Link>
    </div>
    </AdsAllowedProvider>
  );
}

/** Mean of the finite entries in a series, rounded; null when none are finite. */
function avg(xs: Array<number | null>): number | null {
  const v = xs.filter((x): x is number => typeof x === "number" && Number.isFinite(x));
  if (!v.length) return null;
  return Math.round(v.reduce((a, b) => a + b, 0) / v.length);
}
