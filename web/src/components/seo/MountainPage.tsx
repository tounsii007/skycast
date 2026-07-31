// Per-summit page body for /mountains/<slug> and its /<lang>/ twins. Server component, ISR.
// Unlike the city-based /mountain-weather view, this is anchored to a NAMED peak from the
// curated dataset (mountains-data.ts) and references every reading to the summit's real height
// (summit-server.ts). It renders the tiered detail the user asked for: Stufe-1 fields for every
// mountain, plus the precise activity SCORES (hiking, climbing, trail-running, ski, powder,
// photography, stargazing) each with a best window, a hazard index, an altitude profile, a
// multi-day outlook and sun/moon astronomy. All copy localised via ps("…","summit.*").
import Link from "next/link";
import { Mountain as MountainIcon, MapPin, Globe2, ChevronRight } from "lucide-react";
import { Flag } from "@/components/ui/Flag";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { ViewHero } from "@/components/seo/ViewHero";
import { countryName } from "@/lib/seo/place-format";
import { localizedCountry } from "@/lib/place-i18n";
import { getSummitCached } from "@/lib/seo/summit-cached";
import { hasSummitData } from "@/lib/seo/data-quality";
import { compass, fmtNum } from "@/lib/units";
import { ACCENTS, tint } from "@/lib/colors";
import { HoverTip } from "@/components/ui/chart-tooltip";
import { ScrubOverlay } from "@/components/ui/ScrubOverlay";
import { trailLd, webPageLd, datasetLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { FaqList } from "@/components/seo/FaqList";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { BCP47, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import { SITE_URL } from "@/lib/site";
import { scoreAllActivities, peakHazard, interpToAltitude, type ActivityKey, type ActivityScore } from "@/lib/mountain-scores";
import { SummitProfile, type ProfileStage } from "@/components/seo/SummitProfile";
import { nearbyMountains, mountainsByCountry, mountainsByRange, mountainsByContinentGroups } from "@/lib/seo/mountains";
import { localizedMountainName, localizedMountainBlurb } from "@/lib/seo/mountains-l10n";
import type { Mountain } from "@/lib/mountains-data";

const ACTIVITY_ORDER: ActivityKey[] = ["hiking", "climbing", "trailRunning", "skiing", "powder", "photography", "stargazing"];

// Continent → the summit.continent.* i18n key suffix (matches the hub).
const CONTINENT_KEY: Record<string, string> = {
  Europe: "europe", Asia: "asia", "North America": "northAmerica", "South America": "southAmerica",
  Africa: "africa", Oceania: "oceania", Antarctica: "antarctica",
};

// Band → colour. band 4 excellent (green) … 0 poor (red). Hazard uses its own red ramp.
const BAND_COLOR = ["#9aa4b2", "#e07a3e", "#d9a441", "#3fa7c4", "#3fbf6f"] as const;
function hazardColor(index: number): string {
  if (index >= 70) return "#e0483e";
  if (index >= 45) return "#e07a3e";
  if (index >= 25) return "#d9a441";
  return "#3fbf6f";
}

export async function MountainPage({ mountain: mt, lang }: { mountain: Mountain; lang: PageLang }) {
  const bcp = BCP47[lang];
  const prefix = lang === "en" ? "" : `/${lang}`;
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, `summit.${k}`, vars);
  const n = (v: number | null | undefined, digits = 0) => (v == null ? "—" : fmtNum(v, bcp, { maximumFractionDigits: digits }));
  const m = (v: number | null | undefined) => (v == null ? "—" : `${fmtNum(v, bcp, { maximumFractionDigits: 0 })} m`);
  const country = localizedCountry(mt.countryCode, lang, countryName(mt.countryCode));
  const displayName = localizedMountainName(mt.slug, mt.name, lang);
  const displayBlurb = localizedMountainBlurb(mt.slug, mt.blurb, lang);
  const path = `${prefix}/mountains/${mt.slug}`;

  const data = await getSummitCached(mt);

  if (!data || !hasSummitData(data)) {
    return (
      <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="pb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{p("h1", { mountain: displayName })}</h1>
        <p className="mt-3 max-w-2xl text-sm text-ink-dim">{p("unavailable")}</p>
      </div>
    );
  }

  const now = data.now;
  const scores = scoreAllActivities(data.scoreHours, {
    summitM: mt.summitM,
    lat: mt.lat,
    snowDepthCm: now.snowDepthCm,
    recentSnowfallCm: data.recentSnowfallCm,
    moonIllumination: data.moon.illumination,
  });
  const hazard = peakHazard(data.scoreHours);

  // Altitude bands: valley (grid elevation) → each pressure level up to the summit → the summit itself.
  const bands = [
    ...(data.gridElevationM != null ? [{ altitudeM: data.gridElevationM, tempC: now.valleyTempC, windKmh: null as number | null, windDir: null as number | null, kind: "valley" as const }] : []),
    ...data.levels
      .filter((L) => L.altitudeM != null && L.altitudeM > (data.gridElevationM ?? 0) + 150 && L.altitudeM < mt.summitM - 150)
      .map((L) => ({ altitudeM: L.altitudeM, tempC: L.tempC, windKmh: L.windKmh, windDir: L.windDir, kind: "level" as const })),
    { altitudeM: mt.summitM, tempC: now.summitTempC, windKmh: now.summitWindKmh, windDir: now.windDir, kind: "summit" as const },
  ];
  const maxAlt = Math.max(1, ...bands.map((b) => b.altitudeM ?? 0));

  // Temperature interpolated to any altitude, from the surface (grid) reading + the pressure levels.
  // Used for the curated valley elevation and the mid-station, so the Tal→Gipfel contrast is real
  // even where the coarse model cell already sits near the summit.
  const levelsForInterp = data.levels.map((L) => ({ altM: L.altitudeM, val: L.tempC }));
  const tempAt = (alt: number): number | null => {
    const v = interpToAltitude(data.gridElevationM ?? alt, now.valleyTempC, levelsForInterp, alt);
    return v != null ? Math.round(v * 10) / 10 : null;
  };
  const valleyAltM = mt.valleyM ?? data.gridElevationM;
  const valleyStageTempC = mt.valleyM != null ? tempAt(mt.valleyM) : now.valleyTempC;

  const summary = p("summary", {
    mountain: displayName,
    height: m(mt.summitM),
    range: mt.range ?? country,
    summitTemp: `${n(now.summitTempC, 0)} °C`,
    freezing: m(now.freezingLevelM),
  });

  const nearby = nearbyMountains(mt.lat, mt.lon, 9, mt.slug).filter((x) => x.km < 4000).slice(0, 6);
  const inCountry = mountainsByCountry(mt.countryCode).filter((x) => x.slug !== mt.slug).slice(0, 8);
  const inRange = mt.range ? mountainsByRange(mt.range).filter((x) => x.slug !== mt.slug).slice(0, 8) : [];
  // Per-continent lists (the "browse the world's summits" block). Each group highest-first,
  // current peak removed, capped for a tidy footprint — pure internal-link surface for SEO.
  const continentGroups = mountainsByContinentGroups()
    .map((g) => ({ ...g, peaks: g.peaks.filter((x) => x.slug !== mt.slug).slice(0, 8) }))
    .filter((g) => g.peaks.length > 0);
  const updatedIso = new Date().toISOString();

  const faqs = [
    { q: p("faqQ1", { mountain: displayName }), a: p("faqA1", { mountain: displayName, height: m(mt.summitM), summitTemp: `${n(now.summitTempC, 0)} °C`, valleyTemp: `${n(now.valleyTempC, 0)} °C` }) },
    { q: p("faqQ2", { mountain: displayName }), a: p("faqA2", { mountain: displayName, score: n(scores.hiking.score), window: scores.hiking.best ? `${scores.hiking.best.start}–${scores.hiking.best.end}` : "—" }) },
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
    webPageLd({ path, name: p("h1", { mountain: displayName }), dateModified: updatedIso, inLanguage: bcp }),
    datasetLd({
      name: `${mt.name} summit weather — altitude forecast, freezing level & activity scores`,
      description: `Summit weather for ${mt.name} (${mt.summitM} m), ${countryName(mt.countryCode)}: temperature and wind interpolated to the real summit height, freezing level, snow line, hiking/climbing/ski scores and a multi-day outlook from the Open-Meteo forecast model.`,
      path,
      variables: ["Summit temperature (°C)", "Summit wind (km/h)", "Freezing-level height (m)", "Snow line (m)", "Hiking score", "Hazard index"],
      dateModified: updatedIso,
    }),
    faqLd(faqs),
  ]);

  const ScoreCard = ({ s }: { s: ActivityScore }) => {
    const color = BAND_COLOR[s.band];
    return (
      <HoverTip
        className="block"
        ariaLabel={`${p(`act.${s.key}`)}: ${s.score}/100`}
        tip={{ label: p(`act.${s.key}`), value: `${s.score}/100 · ${p(`band.${s.band}`)}`, sub: s.best ? p("bestWindow", { start: s.best.start, end: s.best.end }) : p("noWindow"), accent: color }}
      >
        <div className="metric-tile h-full px-3.5 py-3" style={{ borderInlineStartColor: color, borderInlineStartWidth: 3 }}>
          <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{p(`act.${s.key}`)}</div>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="tnum text-2xl font-semibold text-ink">{s.score}</span>
            <span className="text-[11px] text-ink-dim">/100</span>
          </div>
          <div className="mt-0.5 text-[11px] font-medium" style={{ color }}>{p(`band.${s.band}`)}</div>
          <div className="mt-0.5 text-[10px] text-ink-dim">{s.best ? p("bestWindow", { start: s.best.start, end: s.best.end }) : p("noWindow")}</div>
        </div>
      </HoverTip>
    );
  };

  // Flag avatar shared by the cross-link cards/chips.
  const FlagDot = ({ cc, lg = false }: { cc: string; lg?: boolean }) => (
    <span className={`grid ${lg ? "size-8" : "size-6"} shrink-0 place-items-center overflow-hidden rounded-full bg-white/[0.05] text-[13px] ring-1 ring-white/10 transition group-hover:ring-brand/30`}>
      <Flag code={cc} />
    </span>
  );

  // Prominent nearby-summit card (the primary "other mountains near here" suggestion).
  const NearbyCard = ({ x }: { x: Mountain & { km: number } }) => (
    <Link
      href={`${prefix}/mountains/${x.slug}`}
      className="group metric-tile flex items-center gap-3 px-3.5 py-3 transition duration-200 hover:-translate-y-0.5 hover:ring-1 hover:ring-brand/30"
    >
      <FlagDot cc={x.countryCode} lg />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] font-semibold text-ink transition group-hover:text-brand">{localizedMountainName(x.slug, x.name, lang)}</span>
        <span className="mt-0.5 flex items-center gap-1.5 text-[11px] text-ink-dim">
          <MountainIcon className="size-3 opacity-70" aria-hidden="true" />
          <span className="tnum">{m(x.summitM)}</span>
          <span className="opacity-40">·</span>
          <MapPin className="size-3 opacity-70" aria-hidden="true" />
          <span className="tnum">{n(x.km)} km</span>
        </span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-ink-dim transition group-hover:translate-x-0.5 group-hover:text-brand rtl:rotate-180" aria-hidden="true" />
    </Link>
  );

  // Compact chip for the country / range / continent link rows.
  const PeakChip = ({ x, meta }: { x: Mountain; meta: string }) => (
    <Link
      href={`${prefix}/mountains/${x.slug}`}
      className="group inset-surface flex items-center gap-2 rounded-full py-1.5 pe-3.5 ps-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.06] hover:text-ink hover:ring-1 hover:ring-brand/30"
    >
      <FlagDot cc={x.countryCode} />
      <span className="font-medium">{localizedMountainName(x.slug, x.name, lang)}</span>
      <span className="text-ink-dim">· {meta}</span>
    </Link>
  );

  const moonName = p(`moonPhase.${data.moon.phaseIndex}`);
  const today = data.days[0];

  return (
    <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="space-y-5 pb-6">
      <SetPagePlace name={mt.name} countryCode={mt.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={prefix || "/"} className="transition hover:text-ink">{ps(lang, "common.weatherForecast")}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <Link href={`${prefix}/mountains`} className="transition hover:text-ink">{p("breadcrumb")}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">{displayName}</span>
      </nav>

      <ViewHero view="summit" eyebrow={p("breadcrumb")} title={p("h1", { mountain: displayName })} summary={`${displayBlurb ? `${displayBlurb} ` : ""}${summary}`} dir={isRtlLang(lang) ? "rtl" : "ltr"} />
      <p className="px-1 text-[13px] text-ink-soft" dir="ltr">
        <span className="tnum font-semibold">{m(mt.summitM)}</span>
        {mt.range ? <> · {mt.range}</> : null} · {country}
        {mt.prominenceM ? <> · {p("prominence")} {m(mt.prominenceM)}</> : null}
        <> · {n(mt.lat, 3)}°, {n(mt.lon, 3)}°</>
      </p>

      {/* ── Now: summit vs valley, wind, freezing, snow line ─────────────────── */}
      <section className="rounded-3xl glass p-5" aria-label={p("nowHeading")}>
        <h2 className="mb-4 text-sm font-semibold text-ink">{p("nowHeading")}</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="metric-tile px-3.5 py-3">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{p("summitTemp")}</div>
            <div className="tnum mt-1 text-2xl font-semibold text-ink">{n(now.summitTempC, 0)}<span className="text-sm">°</span></div>
            <div className="mt-0.5 text-[11px] text-ink-dim">{p("feelsLike")} {n(now.summitApparentC, 0)}°</div>
          </div>
          <div className="metric-tile px-3.5 py-3">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{p("valleyTemp")}</div>
            <div className="tnum mt-1 text-2xl font-semibold text-ink">{n(valleyStageTempC, 0)}<span className="text-sm">°</span></div>
            <div className="mt-0.5 text-[11px] text-ink-dim">{p("valleyLabel")} {m(valleyAltM)}</div>
          </div>
          <div className="metric-tile px-3.5 py-3">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{p("wind")}</div>
            <div className="tnum mt-1 text-2xl font-semibold text-ink">{n(now.summitWindKmh)} <span className="text-xs font-normal text-ink-dim">km/h</span></div>
            <div className="mt-0.5 text-[11px] text-ink-dim">{now.windDir != null ? compass(now.windDir) : "—"} · {p("gusts")} {n(now.summitGustKmh)}</div>
          </div>
          <HoverTip className="block" ariaLabel={p("freezingLevel")} tip={{ label: p("freezingLevel"), value: m(now.freezingLevelM), sub: `${p("snowLine")}: ${m(now.snowLineM)}`, accent: ACCENTS.info }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{p("freezingLevel")}</div>
              <div className="tnum mt-1 text-2xl font-semibold text-ink">{m(now.freezingLevelM)}</div>
              <div className="mt-0.5 text-[11px] text-ink-dim">{p("snowLine")} {m(now.snowLineM)}</div>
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
              <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{p(x.k)}</div>
              <div className="tnum mt-0.5 text-base font-semibold text-ink">{x.v}</div>
            </div>
          ))}
        </div>
        {now.snowDepthCm != null && now.snowDepthCm > 0 && (
          <p className="mt-3 text-[12px] text-ink-dim">{p("snowDepthLead", { depth: `${n(now.snowDepthCm)} cm` })}</p>
        )}
      </section>

      {/* ── Activity scores (the headline feature) ──────────────────────────── */}
      <section className="rounded-3xl glass p-5" aria-label={p("scoresHeading")}>
        <h2 className="mb-1 text-sm font-semibold text-ink">{p("scoresHeading")}</h2>
        <p className="mb-4 max-w-3xl text-[12px] leading-relaxed text-ink-dim">{p("scoresNote")}</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ACTIVITY_ORDER.map((k) => (
            <ScoreCard key={k} s={scores[k]} />
          ))}
          {/* Hazard index — higher is worse. */}
          <HoverTip className="block" ariaLabel={p("hazard")} tip={{ label: p("hazard"), value: `${hazard.index}/100`, sub: hazard.drivers.length ? hazard.drivers.map((d) => p(`driver.${d}`)).join(" · ") : p("hazardLow"), accent: hazardColor(hazard.index) }}>
            <div className="metric-tile h-full px-3.5 py-3" style={{ borderInlineStartColor: hazardColor(hazard.index), borderInlineStartWidth: 3 }}>
              <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{p("hazard")}</div>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="tnum text-2xl font-semibold text-ink">{hazard.index}</span>
                <span className="text-[11px] text-ink-dim">/100</span>
              </div>
              <div className="mt-0.5 text-[10px] text-ink-dim">{hazard.drivers.length ? hazard.drivers.slice(0, 2).map((d) => p(`driver.${d}`)).join(" · ") : p("hazardLow")}</div>
            </div>
          </HoverTip>
        </div>
      </section>

      <AdInArticle />

      {/* ── Temperature by altitude stage (SVG cross-section) — richer peaks ── */}
      {mt.tier >= 2 && valleyAltM != null && mt.summitM - valleyAltM > 600 && (() => {
        const midM = Math.round((valleyAltM + mt.summitM) / 2);
        const stages: ProfileStage[] = [
          { altM: valleyAltM, tempC: valleyStageTempC, kind: "valley", label: p("valleyShort") },
          { altM: midM, tempC: tempAt(midM), kind: "mid", label: p("midShort") },
          { altM: mt.summitM, tempC: now.summitTempC, kind: "summit", label: p("summitShort") },
        ];
        return (
          <section className="rounded-3xl glass p-5" aria-label={p("profileHeading")}>
            <h2 className="mb-3 text-sm font-semibold text-ink">{p("profileHeading")}</h2>
            <div className="text-ink-soft">
              <SummitProfile stages={stages} freezingLevelM={now.freezingLevelM} freezingLabel={p("freezingLevel")} fmtTemp={(v) => `${n(v, 0)} °C`} fmtAlt={(v) => m(v)} />
            </div>
          </section>
        );
      })()}

      {/* ── Conditions by altitude (valley → summit) ────────────────────────── */}
      <section className="rounded-3xl glass p-5" aria-label={p("altitudeHeading")}>
        <h2 className="mb-1 text-sm font-semibold text-ink">{p("altitudeHeading")}</h2>
        <p className="mb-4 max-w-3xl text-[12px] leading-relaxed text-ink-dim">{p("altitudeNote")}</p>
        <ul className="space-y-2.5" dir="ltr">
          {bands.slice().reverse().map((b, i) => {
            const widthPct = Math.max(6, ((b.altitudeM ?? 0) / maxAlt) * 100);
            const cold = b.tempC != null && b.tempC <= 0;
            const label = b.kind === "summit" ? p("summitShort") : b.kind === "valley" ? p("valleyShort") : null;
            return (
              <li key={i}>
                <HoverTip
                  className="block"
                  ariaLabel={`${m(b.altitudeM)} · ${n(b.tempC, 1)} °C`}
                  tip={{ label: m(b.altitudeM), value: `${n(b.tempC, 1)} °C`, sub: b.windKmh != null ? `${p("wind")} ${n(b.windKmh)} km/h ${b.windDir != null ? compass(b.windDir) : ""}`.trim() : undefined, accent: cold ? "#7fb2ff" : ACCENTS.info }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-20 shrink-0 text-right text-[11px] font-semibold tabular-nums text-ink-soft">{m(b.altitudeM)}{label && <span className="ms-1 text-[9px] font-normal text-ink-dim">·{label}</span>}</div>
                    <div className="h-6 flex-1 overflow-hidden rounded-md" style={{ background: tint(cold ? "#7fb2ff" : ACCENTS.info, 10) }}>
                      <div className="flex h-full items-center rounded-md px-2" style={{ width: `${widthPct}%`, background: `linear-gradient(to right, ${tint(cold ? "#7fb2ff" : ACCENTS.info, 40)}, ${cold ? "#7fb2ff" : ACCENTS.info})` }}>
                        <span className="tnum text-[11px] font-bold text-white/95 [text-shadow:0_1px_2px_rgba(0,0,0,0.4)]">{n(b.tempC, 1)}°</span>
                      </div>
                    </div>
                    <div className="w-24 shrink-0 text-[11px] tabular-nums text-ink-dim">{b.windKmh != null ? `${n(b.windKmh)} km/h ${b.windDir != null ? compass(b.windDir) : ""}` : "—"}</div>
                  </div>
                </HoverTip>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ── Multi-day outlook (7 d tier 1 · 16 d tier 2/3) ──────────────────── */}
      {data.days.length >= 2 && (
        <section className="rounded-3xl glass p-5" aria-label={p("outlookHeading")}>
          <h2 className="mb-4 text-sm font-semibold text-ink">{p("outlookHeading", { days: data.days.length })}</h2>
          <ScrubOverlay
            ariaLabel={p("outlookHeading", { days: data.days.length })}
            cols={data.days.map((d, i) => ({
              xPct: ((i + 0.5) / data.days.length) * 100,
              accent: ACCENTS.info,
              content: {
                label: new Intl.DateTimeFormat(bcp, { weekday: "short" }).format(new Date(`${d.date}T12:00:00`)),
                value: `${n(d.tMaxC, 0)}° / ${n(d.tMinC, 0)}°`,
                sub: d.snowfallCm != null && d.snowfallCm > 0 ? `${p("snowfall")}: ${n(d.snowfallCm, 1)} cm` : d.precipSumMm != null && d.precipSumMm > 0 ? `${n(d.precipSumMm, 1)} mm` : undefined,
                accent: ACCENTS.info,
              },
            }))}
          >
            <div className="flex items-end justify-between gap-1.5" dir="ltr">
              {data.days.map((d) => {
                const snow = d.snowfallCm ?? 0;
                const maxSnow = Math.max(1, ...data.days.map((x) => x.snowfallCm ?? 0));
                return (
                  <div key={d.date} className="flex flex-1 flex-col items-center gap-1.5">
                    <span className="tnum text-[10px] font-semibold text-ink">{n(d.tMaxC, 0)}°</span>
                    <div className="flex h-24 w-full items-end justify-center">
                      <div className="w-full max-w-[2rem] rounded-t-md" style={{ height: `${Math.max(4, (snow / maxSnow) * 100)}%`, background: snow > 0 ? "linear-gradient(to top, #7fb2ff, #dbe7ff)" : tint(ACCENTS.info, 30) }} />
                    </div>
                    <span className="text-[9px] font-medium capitalize text-ink-soft">{new Intl.DateTimeFormat(bcp, { weekday: "short" }).format(new Date(`${d.date}T12:00:00`))}</span>
                  </div>
                );
              })}
            </div>
          </ScrubOverlay>
          <div className="mt-2 text-[10px] text-ink-dim">{p("snowfall")} · °C</div>
        </section>
      )}

      {/* ── Astronomy: sun & moon ───────────────────────────────────────────── */}
      {today && (
        <section className="rounded-3xl glass p-5" aria-label={p("astroHeading")}>
          <h2 className="mb-4 text-sm font-semibold text-ink">{p("astroHeading")}</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="inset-surface rounded-xl px-3 py-2">
              <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{p("sunrise")}</div>
              <div className="tnum mt-0.5 text-base font-semibold text-ink">{today.sunrise ? today.sunrise.slice(11, 16) : "—"}</div>
            </div>
            <div className="inset-surface rounded-xl px-3 py-2">
              <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{p("sunset")}</div>
              <div className="tnum mt-0.5 text-base font-semibold text-ink">{today.sunset ? today.sunset.slice(11, 16) : "—"}</div>
            </div>
            <div className="inset-surface rounded-xl px-3 py-2">
              <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{p("moon")}</div>
              <div className="mt-0.5 text-base font-semibold text-ink">{moonName}</div>
              <div className="text-[11px] text-ink-dim">{p("moonIllum", { pct: n(data.moon.illumination * 100) })}</div>
            </div>
          </div>
        </section>
      )}

      {/* ── Explore more summits: nearby (cards) + country / range (chips) ───── */}
      {(nearby.length > 0 || inCountry.length > 0 || inRange.length > 0) && (
        <section className="rounded-3xl glass p-5" aria-label={p("regionExplore")}>
          <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
            <MountainIcon className="size-4" style={{ color: ACCENTS.info }} aria-hidden="true" />
            {p("regionExplore")}
          </h2>

          {nearby.length > 0 && (
            <div className="mt-4">
              <p className="mb-2.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-ink-dim">
                <MapPin className="size-3.5" aria-hidden="true" /> {p("nearby")}
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {nearby.map((x) => (
                  <NearbyCard key={x.slug} x={x} />
                ))}
              </div>
            </div>
          )}

          {inCountry.length > 0 && (
            <div className="mt-5">
              <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wide text-ink-dim">{p("inCountry", { country })}</p>
              <div className="flex flex-wrap gap-2">
                {inCountry.map((x) => (
                  <PeakChip key={x.slug} x={x} meta={m(x.summitM)} />
                ))}
              </div>
            </div>
          )}

          {inRange.length > 0 && (
            <div className="mt-5">
              <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wide text-ink-dim">{p("inRange", { range: mt.range ?? "" })}</p>
              <div className="flex flex-wrap gap-2">
                {inRange.map((x) => (
                  <PeakChip key={x.slug} x={x} meta={m(x.summitM)} />
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* ── The world's summits, by continent (browse lists + internal links) ── */}
      {continentGroups.length > 0 && (
        <section className="rounded-3xl glass p-5" aria-label={p("byContinent")}>
          <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
            <Globe2 className="size-4" style={{ color: ACCENTS.info }} aria-hidden="true" />
            {p("byContinent")}
          </h2>
          <div className="mt-4 space-y-5">
            {continentGroups.map((g) => (
              <div key={g.continent}>
                <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wide text-ink-dim">{p(`continent.${CONTINENT_KEY[g.continent] ?? "europe"}`)}</p>
                <div className="flex flex-wrap gap-2">
                  {g.peaks.map((x) => (
                    <PeakChip key={x.slug} x={x} meta={m(x.summitM)} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <p className="px-1 text-[11px] leading-relaxed text-ink-dim">{p("source")}</p>
      <Link href={`${prefix}/about`} className="block px-1 text-[11px] text-ink-dim transition hover:text-ink-soft">{ps(lang, "common.freshness")}</Link>
    </div>
  );
}
