// Locale-aware pollen page body — rendered by both /pollen/<…> (en) and
// /<lang>/pollen/<…>. Server component, ISR. All strings via the ps() secondary-page
// table; pollen-type + risk-band names localize per language.
import Link from "next/link";
import { Flower2, Leaf, Sprout, TreeDeciduous, TreePine, Trees, Wheat, type LucideIcon } from "lucide-react";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { countryName, cityPath, topCitiesOf } from "@/lib/seo/locations";
import { localizedCountry, localizedCity } from "@/lib/place-i18n";
import { getAirQualityExtended, getAirBriefs, type AirBrief } from "@/lib/forecast-server";
import { CITIES } from "@/lib/travel-data";
import { ACCENTS } from "@/lib/colors";
import { fmtNum } from "@/lib/units";
import { trailLd, placeLd, webPageLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { FaqList } from "@/components/seo/FaqList";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { LevelBar } from "@/components/seo/LevelBar";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { aqiUi, pollenUi } from "@/lib/seo/seo-page-labels";
import { pollenRank, RANK_COLOR } from "@/lib/seo/pollen-rank";
import { AirCityList, type AirCityItem } from "@/components/seo/AirCityList";
import { BCP47, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import type { City } from "@/lib/world-cities";

const round = (n: number) => Math.round(n);

const TYPES = ["grass", "birch", "mugwort", "ragweed", "olive", "alder"] as const;
// A distinct botanical icon per allergen so each card has its own identity at a glance
// (grasses vs. trees vs. weeds). Icons are language-neutral → no i18n impact.
const TYPE_ICON: Record<(typeof TYPES)[number], LucideIcon> = {
  grass: Wheat,
  birch: TreeDeciduous,
  mugwort: Leaf,
  ragweed: Sprout,
  olive: Trees,
  alder: TreePine,
};

export async function Pollen({ city, lang, slug }: { city: City; lang: PageLang; slug: string[] }) {
  const bcp = BCP47[lang];
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  const cityName = localizedCity(city.name, lang);
  const prefix = lang === "en" ? "" : `/${lang}`;
  const weatherHref = `${prefix}${cityPath(city)}`;
  const aqiHref = `${prefix}/air-quality/${slug.join("/")}`;

  let ext: Awaited<ReturnType<typeof getAirQualityExtended>> | null = null;
  try {
    ext = await getAirQualityExtended(city.lat, city.lon);
  } catch {
    ext = null;
  }

  const p = ext?.current.pollen;
  const rows = TYPES.map((key) => {
    const grains = p?.[key];
    const rank = pollenRank(grains);
    return { key, label: ps(lang, `pollen.type.${key}`), grains, rank, color: RANK_COLOR[rank], riskLabel: ps(lang, `pollen.risk.${rank}`) };
  });
  const hasData = rows.some((row) => row.grains != null);
  const worst = rows.reduce((a, b) => (b.rank > a.rank ? b : a), rows[0]);
  // Aggregate stats across all allergens today.
  const activeCount = rows.filter((row) => row.rank >= 1).length;
  const totalGrains = rows.reduce((s, row) => s + (row.grains ?? 0), 0);

  // Multi-day outlook: for each forecast day, the WORST allergen (highest risk rank) — the
  // at-a-glance "is it getting better or worse" strip that a current-only page can't show.
  const outlook = (ext?.pollenDays ?? []).map((d) => {
    const top = TYPES.map((k) => ({ key: k, rank: pollenRank(d[k] ?? undefined) })).reduce((a, b) => (b.rank > a.rank ? b : a));
    return { date: d.key, topKey: top.key, rank: top.rank, color: RANK_COLOR[top.rank], label: ps(lang, `pollen.risk.${top.rank}`) };
  });
  // Today's hourly pollen — the peak allergen rank + total grain load per hour, for a
  // rise-and-fall strip (pollen typically peaks mid-morning).
  const hourly = (ext?.pollenHours ?? []).map((h) => {
    const rank = TYPES.reduce((m, k) => Math.max(m, pollenRank(h[k] ?? undefined)), 0);
    const total = TYPES.reduce((s, k) => s + (h[k] ?? 0), 0);
    return { t: h.key, rank, total, color: RANK_COLOR[rank] };
  });
  const hourlyMax = Math.max(1, ...hourly.map((h) => h.total));
  const weekday = (date: string) => new Intl.DateTimeFormat(bcp, { weekday: "short" }).format(new Date(`${date}T12:00:00`));

  // "Pollen by city" crawlable link lists: this country's major cities + a worldwide set,
  // each with its peak pollen load. One batched call (getAirBriefs); dead upstream → plain links.
  const countrySrc = topCitiesOf(city.countryCode, 16).filter((c) => c.name.toLowerCase() !== city.name.toLowerCase()).slice(0, 12);
  // Pollen coverage (Open-Meteo CAMS) is Europe-only, so the "worldwide" list draws from the
  // curated European cities/holiday destinations — every entry then carries a real pollen
  // badge instead of a bare link. One city PER COUNTRY so the dozen spans diverse capitals /
  // resorts (Lisbon, Athens, Vienna, …) rather than clustering on one big-city country.
  const EUROPE_CC = new Set(["PT","ES","IT","GR","FR","GB","IE","NL","BE","DE","AT","CH","CZ","PL","SE","DK","NO","FI","HU","RO","BG","HR","SI","SK","RS","UA","IS","LT","LV","EE","TR"]);
  const worldSrc: typeof CITIES = [];
  const seenCc = new Set<string>([city.countryCode]);
  for (const c of CITIES) {
    if (!EUROPE_CC.has(c.countryCode) || seenCc.has(c.countryCode)) continue;
    seenCc.add(c.countryCode);
    worldSrc.push(c);
    if (worldSrc.length >= 12) break;
  }
  let listBriefs: (AirBrief | null)[] = [];
  try {
    listBriefs = await getAirBriefs([...countrySrc, ...worldSrc].map((c) => ({ lat: c.lat, lon: c.lon })));
  } catch {
    listBriefs = [];
  }
  const toItem = (c: { name: string; countryCode: string; lat: number; lon: number }, i: number): AirCityItem => ({ name: c.name, countryCode: c.countryCode, lat: c.lat, lon: c.lon, brief: listBriefs[i] ?? null });
  const countryItems = countrySrc.map((c, i) => toItem(c, i));
  const worldItems = worldSrc.map((c, i) => toItem(c, countrySrc.length + i));

  const advice = !hasData
    ? ps(lang, "pollen.adviceNone", { city: cityName })
    : worst.rank <= 1
      ? ps(lang, "pollen.adviceLow")
      : worst.rank === 2
        ? ps(lang, "pollen.adviceMod", { type: worst.label })
        : ps(lang, "pollen.adviceHigh", { type: worst.label });

  const faqs = [
    { q: ps(lang, "pollen.faqQ1", { city: cityName }), a: advice },
    { q: ps(lang, "pollen.faqQ2", { city: cityName }), a: advice },
  ];
  const updatedIso = new Date().toISOString();
  const ld = jsonLdScript([
    trailLd([
      { name: ps(lang, "common.weatherForecast"), url: prefix || "/" },
      { name: city.name, url: `${prefix}${cityPath(city)}` },
      { name: ps(lang, "pollen.breadcrumb"), url: `${prefix}/pollen/${slug.join("/")}` },
    ]),
    placeLd(city, prefix),
    webPageLd({ path: `${prefix}/pollen/${slug.join("/")}`, name: `${city.name} Pollen Forecast`, dateModified: updatedIso, inLanguage: BCP47[lang] }),
    faqLd(faqs),
  ]);

  return (
    <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="mx-auto max-w-5xl space-y-5 pb-6">
      <SetPagePlace name={city.name} countryCode={city.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={prefix || "/"} className="transition hover:text-ink">{ps(lang, "common.weatherForecast")}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <Link href={weatherHref} className="transition hover:text-ink">{cityName}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">{ps(lang, "pollen.breadcrumb")}</span>
      </nav>

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{ps(lang, "pollen.h1", { city: cityName, country })}</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{advice}</p>
      </header>

      {hasData && (
        <section className="rounded-3xl glass p-5">
          <div className="flex items-center justify-between gap-3">
            {/* Dominant allergen + overall risk today. */}
            <div className="min-w-0">
              <div className="text-2xl font-semibold leading-tight" style={{ color: worst.color }}>{worst.riskLabel}</div>
              <div className="mt-0.5 truncate text-xs text-ink-dim">{worst.label}</div>
            </div>
            {/* Aggregate counts: how many allergens are active + the total grain load. */}
            <div className="flex shrink-0 items-center gap-3 text-xs text-ink-dim">
              <span className="inline-flex items-center gap-1.5">
                <Flower2 className="size-4" style={{ color: ACCENTS.good }} aria-hidden="true" />
                <span className="tnum text-sm font-semibold text-ink">{fmtNum(activeCount, bcp)}/{TYPES.length}</span>
              </span>
              <span className="tnum">{fmtNum(round(totalGrains), bcp)}/m³</span>
            </div>
          </div>
          {/* Composition bar — each allergen contributes a slice proportional to its risk rank. */}
          <div className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-white/[0.06]">
            {rows.map((r) => (
              <span
                key={r.key}
                title={`${r.label}: ${r.riskLabel}`}
                className="transition-all"
                style={{ flexGrow: r.rank > 0 ? r.rank : 0.1, background: r.rank > 0 ? r.color : "transparent" }}
              />
            ))}
          </div>
        </section>
      )}

      {/* 4-day outlook — worst allergen per day, so allergy sufferers can plan ahead
          (the current-only page could never show whether tomorrow is better or worse). */}
      {outlook.length > 1 && (
        <section className="rounded-3xl glass p-5">
          <h2 className="mb-3 text-sm font-semibold text-ink">{pollenUi(lang, "outlook")}</h2>
          <div className="grid grid-cols-4 gap-2">
            {outlook.map((d) => (
              <div key={d.date} className="metric-tile flex flex-col items-center gap-1.5 px-2 py-3 text-center">
                <span className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{weekday(d.date)}</span>
                <span className="size-7 rounded-full" style={{ background: `${d.color}22`, border: `2px solid ${d.color}` }} aria-hidden="true" />
                <span className="text-[11px] font-semibold" style={{ color: d.rank > 0 ? d.color : undefined }}>{d.label}</span>
                {d.rank > 0 && <span className="w-full truncate text-[10px] text-ink-dim">{ps(lang, `pollen.type.${d.topKey}`)}</span>}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Today's hourly pollen curve — total grain load per hour, coloured by the peak
          allergen risk; pollen typically peaks in the late morning. */}
      {hasData && hourly.length > 1 && (
        <section className="rounded-3xl glass p-5">
          <h2 className="mb-3 text-sm font-semibold text-ink">{aqiUi(lang, "next24h")}</h2>
          <div className="flex h-16 items-end gap-[3px]" dir="ltr">
            {hourly.map((h) => {
              const pct = Math.max(4, Math.round((h.total / hourlyMax) * 100));
              return (
                <div
                  key={h.t}
                  className="flex-1 rounded-t-sm"
                  style={{ height: `${pct}%`, background: h.rank > 0 ? h.color : "#5b6b8c", opacity: 0.9 }}
                  title={`${h.t.slice(11, 16)} · ${fmtNum(round(h.total), bcp)}/m³`}
                />
              );
            })}
          </div>
          <div className="mt-1 flex justify-between text-[9px] tnum text-ink-dim" dir="ltr">
            <span>{hourly[0]?.t.slice(11, 16)}</span>
            <span>{hourly[Math.floor(hourly.length / 2)]?.t.slice(11, 16)}</span>
            <span>{hourly[hourly.length - 1]?.t.slice(11, 16)}</span>
          </div>
        </section>
      )}

      <section className="rounded-3xl glass p-5" aria-label={ps(lang, "pollen.heading")}>
        <h2 className="mb-3 text-sm font-semibold text-ink">{ps(lang, "pollen.heading")}</h2>
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {rows.map((row) => {
            const Icon = TYPE_ICON[row.key];
            return (
            <div key={row.key} className="metric-tile flex flex-col px-3.5 py-3">
              {row.rank > 0 && <span aria-hidden="true" className="pointer-events-none absolute -right-7 -top-7 size-20 rounded-full opacity-40 blur-2xl" style={{ background: row.color }} />}
              <dt className="relative flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-ink-dim">
                <Icon className="size-3.5 shrink-0" style={{ color: row.rank > 0 ? row.color : undefined }} aria-hidden="true" />
                <span className="truncate">{row.label}</span>
              </dt>
              <dd className="relative mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="size-2 shrink-0 rounded-full" style={{ background: row.color }} aria-hidden="true" />
                <span className="text-sm font-semibold" style={{ color: row.rank > 0 ? row.color : undefined }}>{row.riskLabel}</span>
                {row.grains != null && <span className="tnum text-[11px] text-ink-dim">{fmtNum(round(row.grains), bcp)}/m³</span>}
              </dd>
              <div className="relative"><LevelBar level={Math.min(3, row.rank) as 0 | 1 | 2 | 3} color={row.color} /></div>
            </div>
            );
          })}
        </dl>
        {!hasData && <p className="mt-3 text-[11px] text-ink-dim">{ps(lang, "pollen.noData")}</p>}
      </section>

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{ps(lang, "common.moreFor", { city: cityName })}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={weatherHref} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{ps(lang, "common.weatherForecast")}</Link>
          <Link href={aqiHref} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{ps(lang, "common.airQuality")}</Link>
        </div>
      </section>

      {/* Pollen in OTHER cities — the country's majors + a worldwide set, each a real <Link>
          with its peak pollen load coloured by risk. Server-rendered crawlable internal links. */}
      <AirCityList kind="pollen" heading={pollenUi(lang, "inCountry").replace("{country}", country)} items={countryItems} lang={lang} prefix={prefix} />
      <AirCityList kind="pollen" heading={pollenUi(lang, "worldwide")} items={worldItems} lang={lang} prefix={prefix} />

      {/* 2 ads on small/medium for this content page: in-article (above) + a
          mobile banner here (the desktop banner is hidden on mobile). */}
      <AdInArticle />
    <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <Link href="/about" className="block px-1 text-[11px] text-ink-dim transition hover:text-ink-soft">{ps(lang, "common.freshness")}</Link>
    </div>
  );
}
