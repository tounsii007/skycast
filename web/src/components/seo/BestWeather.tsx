// Locale-aware best-weather ranking — /best-weather/<country> (en) and its /<lang>/
// variant. Keeps the live batched ranking; the lead + score note localize via ps(),
// city conditions via conditionLabel(kind, lang). Server component, ISR.
import Link from "next/link";
import { ArrowDown, ArrowUp, Droplet, Trophy, Wind } from "lucide-react";
import { countryName, countrySlug, cityPath } from "@/lib/seo/place-format";
import { topCitiesOf } from "@/lib/db/seo";
import { getBriefsSparse } from "@/lib/forecast-server";
import { collectionProse } from "@/lib/seo/collection-live";
import type { CollectionEntry } from "@/lib/seo/collection-facts";
import { cachedJson, RANK_BRIEFS_TTL } from "@/lib/server/kv-cache";
import { weatherScore } from "@/lib/seo/weather-score";
import { weatherInfo, conditionLabel } from "@/lib/weather-codes";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { ACCENTS, tint } from "@/lib/colors";
import { hotCls, hotStyle } from "@/lib/hot";
import { trailLd, itemListLd, webPageLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { FaqList } from "@/components/seo/FaqList";
import type { PageLang } from "@/lib/seo/i18n-seo";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { BCP47, isRtlLang } from "@/lib/seo/i18n-seo";
import { fmtNum, speedUnit } from "@/lib/units";
import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { FreshnessNote } from "@/components/seo/FreshnessNote";
import { RingGauge } from "@/components/dashboard/MetricViz";
import { tstr } from "@/lib/i18n-server";

const N = 24;
const round = (n: number) => Math.round(n);
function scoreColor(s: number): string {
  return s >= 80 ? ACCENTS.good : s >= 65 ? ACCENTS.mod : s >= 50 ? ACCENTS.warn : ACCENTS.bad;
}

export async function BestWeather({ countryCode, lang }: { countryCode: string; lang: PageLang }) {
  const countryEn = countryName(countryCode);
  // Visible country name follows the page language (Tunisia → Tunesien / Tunisie …),
  // consistent with the rest of the page's ps(lang, …) localization.
  const country = localizedCountry(countryCode, lang, countryEn);
  const cs = countrySlug(countryCode);
  const prefix = lang === "en" ? "" : `/${lang}`;
  const bcp = BCP47[lang];
  const cities = await topCitiesOf(countryCode, N);

  // Dieselben Briefs tragen ZWEI Dinge: die Rangliste und den Absatz darunter. Ein zweiter
  // Abruf fuer denselben Satz waere Verschwendung — die Fakten entstehen aus dem, was hier
  // ohnehin schon geholt wurde.
  let factEntries: CollectionEntry[] = [];
  let ranked: Array<{
    city: (typeof cities)[number];
    temp: number; tempMin: number; tempMax: number; code: number; isDay: boolean; windSpeed: number; precip: number; score: number;
  }> = [];
  try {
    // getBriefsSparse (NOT getBriefsDirect): index-aligned + GAP-TOLERANT. When Open-Meteo is
    // 429-throttled, getBriefsDirect's MET Norway fallback returns only the leading CONTIGUOUS run
    // of successes, so the whole country ranking collapsed to the first 2–3 cities — and that got
    // ISR-cached (Tunisia showed only Sfax + Tunis). Sparse falls back to a per-point MET Norway
    // sweep that fills ~every city, so the full country ranking survives a throttle. Never throws.
    // Cache the ranked-city briefs in shared Redis for RANK_BRIEFS_TTL (default 30 min), keyed by
    // country, so the up-to-24-call fetch (esp. the MET Norway sweep under a 429, which the Next
    // fetch cache doesn't cover) runs at most once per TTL across ALL replicas AND is SHARED with
    // the sibling country rankings (weather-records, activity) that need the same `rank:<cc>:<n>`.
    const briefs = await cachedJson(`rank:${countryCode}:${N}`, RANK_BRIEFS_TTL, () =>
      getBriefsSparse(cities.map((c) => ({ lat: c.lat, lon: c.lon })), { metnoCap: N }),
    );
    factEntries = cities.map((c, i) => ({
      name: localizedCity(c.name, lang, c.countryCode),
      lat: c.lat,
      lon: c.lon,
      brief: briefs[i] ?? null,
    }));
    ranked = cities
      .map((city, i) => {
        const b = briefs[i];
        return b
          ? { city, temp: b.temperature, tempMin: b.tempMin, tempMax: b.tempMax, code: b.weatherCode, isDay: b.isDay, windSpeed: b.windSpeed, precip: b.precipProbMax, score: weatherScore(b) }
          : null;
      })
      .filter((r): r is NonNullable<typeof r> => r !== null)
      .sort((a, b) => b.score - a.score);
  } catch {
    ranked = [];
  }

  const breadcrumb = (
    <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
      <Link href={prefix || "/"} className="inline-flex min-h-6 items-center transition hover:text-ink">{ps(lang, "common.weatherForecast")}</Link>
      <span className="mx-1.5">/</span>
      <Link href={`${prefix}/country/${cs}`} className="inline-flex min-h-6 items-center transition hover:text-ink">{country}</Link>
      <span className="mx-1.5">/</span>
      <span className="text-ink-soft">{ps(lang, "best.breadcrumb")}</span>
    </nav>
  );

  if (!ranked.length) {
    return (
      <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="space-y-4 pb-6">
        <SetPagePlace name={countryEn} countryCode={countryCode} isCountry />
        {breadcrumb}
        <h1 className="text-2xl font-semibold tracking-tight text-ink text-balance hyphens-auto break-words sm:text-3xl">{ps(lang, "best.h1", { country })}</h1>
        {/* DER LEERZUSTAND IST EINE KARTE, keine nackte Ueberschrift. Liefern Wetterdienst oder
            Ortsspeicher nichts, stand hier bisher nur der H1 (und, falls vorhanden, lose Chips) —
            gesehen am 21.09.2026 lokal ohne Backend. Jetzt: Hinweis in der Kartenform der App
            (vorhandener, in allen Sprachen gepruefter Text) und die Staedte des Landes als Weg
            weiter, damit die Seite auch dann eine Antwort hat. */}
        <section className="rounded-3xl glass p-5">
          <p className="text-sm text-ink-soft">{tstr(lang, "error.weather")}</p>
          {cities.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2 suggest-row">
              {cities.map((c) => (
                <Link key={c.name} href={`${prefix}${cityPath(c)}`} className="chip">{localizedCity(c.name, lang, c.countryCode)}</Link>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  // How far apart the two ends of THIS ranking actually are today. The first answer explains the
  // 0-100 score and that the cities run best to worst, in 47 words with no placeholder at all —
  // the same paragraph under every country. The individual scores sit in the list; nobody
  // subtracts them. Silent below three cities, where "the spread" is not a ranking, and below two
  // points, where it is rounding.
  const spread = ranked.length >= 3
    ? Math.round(ranked[0].score) - Math.round(ranked[ranked.length - 1].score)
    : 0;
  const faqs = [1, 2, 3].map((n) => {
    const a = ps(lang, `best.faqA${n}`, { country });
    return {
      q: ps(lang, `best.faqQ${n}`, { country }),
      a: n === 1 && spread >= 2 ? `${a} ${ps(lang, "best.faqA1Site", { span: fmtNum(spread, bcp) })}` : a,
    };
  });
  // Der eigene Absatz dieser Seite. Bis 18.09.2026 trug /best-weather/<land> 119 Woerter
  // Fliesstext — und zwar dieselben 119 auf Deutschland, Spanien und Frankreich. Jetzt spricht
  // er die Werte DIESER Rangliste aus: wo es am waermsten ist, wie weit Nord und Sued
  // auseinanderliegen, wer trocken bleibt.
  const siteProse = collectionProse(factEntries, {
    lang,
    vertical: "city",
    region: country,
    seedKey: `best:${countryCode}`,
  });

  const ld = jsonLdScript([
    trailLd([
      { name: ps(lang, "common.weatherForecast"), url: prefix || "/" },
      { name: country, url: `${prefix}/country/${cs}` },
      { name: ps(lang, "best.breadcrumb"), url: `${prefix}/best-weather/${cs}` },
    ]),
    itemListLd(ps(lang, "best.h1", { country }), ranked.map((r) => ({ name: localizedCity(r.city.name, lang, r.city.countryCode), url: cityPath(r.city) })), prefix, "Descending"),
    webPageLd({ path: `${prefix}/best-weather/${cs}`, name: ps(lang, "best.h1", { country }), description: ps(lang, "best.metaDesc", { country }), dateModified: new Date().toISOString(), inLanguage: bcp }),
    faqLd(faqs),
  ]);

  return (
    <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="space-y-4 pb-6">
      <SetPagePlace name={countryEn} countryCode={countryCode} isCountry />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      {breadcrumb}

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink text-balance hyphens-auto break-words sm:text-3xl">{ps(lang, "best.h1", { country })}</h1>
        <p className="mt-2 text-sm text-ink-soft">{ps(lang, "best.metaDesc", { country })}</p>
      </header>

      {siteProse && (
        <section className="rounded-3xl glass p-5">
          <p className="text-sm leading-relaxed text-ink-soft">{siteProse}</p>
        </section>
      )}

      {/* Mid-content ad — this content page shows 2 ads on small/medium. */}
      <AdInArticle />

      {/* #1 — a featured "winner" card so the leader reads at a glance: bigger
          icon, a trophy, the metric chips, and a prominent score, lifted above the
          rest of the list. Uses only the already-fetched brief data. */}
      {(() => {
        const r = ranked[0];
        const cond = conditionLabel(weatherInfo(r.code).kind, lang);
        const col = scoreColor(r.score);
        return (
          <Link
            href={`${prefix}${cityPath(r.city)}`}
            className="group animate-rise relative block overflow-hidden rounded-3xl glass p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_44px_-22px_rgba(0,0,0,0.8)]"
            style={{ boxShadow: `inset 0 0 0 1px ${tint(col, 23)}` }}
            aria-label={`#1 ${localizedCity(r.city.name, lang, r.city.countryCode)}`}
          >
            <span aria-hidden="true" className="pointer-events-none absolute -right-12 -top-12 size-48 rounded-full opacity-25 blur-3xl" style={{ background: col }} />
            <div className="relative flex items-center gap-4">
              <div className="relative shrink-0">
                <AnimatedWeatherIcon code={r.code} isDay={r.isDay} temp={r.temp} windSpeed={r.windSpeed} label={cond} className="size-16" />
                <span className="absolute -start-1.5 -top-1.5 grid size-6 place-items-center rounded-full text-[11px] font-bold tnum" style={{ background: "var(--color-medal-gold)", color: "var(--color-on-gold)", boxShadow: "0 0 12px color-mix(in srgb, var(--color-medal-gold) 53%, transparent)" }}>1</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <Trophy className="size-4 shrink-0" style={{ color: "var(--color-medal-gold)" }} aria-hidden="true" />
                  <span className="truncate text-xl font-semibold text-ink">{localizedCity(r.city.name, lang, r.city.countryCode)}</span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-ink-dim tnum">
                  <span className="text-ink-soft">{cond}</span>
                  <span className="inline-flex items-center gap-0.5">
                    <ArrowUp className="size-3 text-hot" aria-hidden="true" /><span className={hotCls("", r.tempMax)} style={hotStyle(r.tempMax)}>{fmtNum(round(r.tempMax), bcp)}°</span>
                    <ArrowDown className="ms-0.5 size-3 text-cold" aria-hidden="true" />{fmtNum(round(r.tempMin), bcp)}°
                  </span>
                  <span className="inline-flex items-center gap-0.5"><Wind className="size-3" aria-hidden="true" />{fmtNum(round(r.windSpeed), bcp)} {speedUnit("metric", lang)}</span>
                  <span className="inline-flex items-center gap-0.5"><Droplet className="size-3" aria-hidden="true" />{fmtNum(round(r.precip), bcp)}%</span>
                </div>
              </div>
              <div className="shrink-0">
                {/* Winner score as a radial gauge — unifies with the Travel/AQI/Compare ring language. */}
                <span className="relative grid place-items-center">
                  <RingGauge value={r.score} max={100} color={col} size={64} />
                  <span className="absolute text-xl font-bold tnum" style={{ color: col }}>{fmtNum(round(r.score), bcp)}</span>
                </span>
              </div>
            </div>
          </Link>
        );
      })()}

      <ol className="space-y-2" start={2}>
        {ranked.slice(1).map((r, i) => {
          const rank = i + 2;
          const cond = conditionLabel(weatherInfo(r.code).kind, lang);
          const col = scoreColor(r.score);
          // Podium colours for the top three so the leaders read at a glance (silver/bronze here; gold is the hero card).
          const medal = rank === 2 ? "#cdd5e0" : rank === 3 ? "#cd8e57" : null;
          return (
            <li key={`${r.city.name}-${r.city.lat}`} className="animate-rise" style={{ animationDelay: `${Math.min(i * 0.035, 0.6)}s` }}>
              <Link href={`${prefix}${cityPath(r.city)}`} className="group flex items-center gap-3 rounded-2xl glass px-4 py-3 transition duration-200 hover:-translate-y-0.5 hover:bg-veil hover:shadow-[0_10px_28px_-16px_rgba(0,0,0,0.7)] hover:ring-1 hover:ring-white/10">
                <span className={`w-6 shrink-0 text-center text-sm tnum ${medal ? "font-bold" : "font-semibold text-ink-dim"}`} style={medal ? { color: medal, textShadow: `0 0 10px ${tint(medal, 33)}` } : undefined}>{rank}</span>
                <AnimatedWeatherIcon code={r.code} isDay={r.isDay} temp={r.temp} windSpeed={r.windSpeed} label={cond} className="size-9 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-ink">{localizedCity(r.city.name, lang, r.city.countryCode)}</div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-ink-dim tnum">
                    <span className="text-ink-soft">{cond}</span>
                    <span className="inline-flex items-center gap-0.5">
                      <ArrowUp className="size-2.5 text-hot" aria-hidden="true" /><span className={hotCls("", r.tempMax)} style={hotStyle(r.tempMax)}>{fmtNum(round(r.tempMax), bcp)}°</span>
                      <ArrowDown className="ms-0.5 size-2.5 text-cold" aria-hidden="true" />{fmtNum(round(r.tempMin), bcp)}°
                    </span>
                    <span className="inline-flex items-center gap-0.5"><Wind className="size-2.5" aria-hidden="true" />{fmtNum(round(r.windSpeed), bcp)} {speedUnit("metric", lang)}</span>
                    <span className="inline-flex items-center gap-0.5"><Droplet className="size-2.5" aria-hidden="true" />{fmtNum(round(r.precip), bcp)}%</span>
                  </div>
                </div>
                <div className="hidden w-24 shrink-0 items-center sm:flex" aria-hidden="true">
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-veil-strong">
                    <span className="block h-full rounded-full" style={{ width: `${r.score}%`, background: col }} />
                  </span>
                </div>
                <span className="w-14 shrink-0 text-end text-sm font-semibold tnum" style={{ color: col }}>
                  {fmtNum(round(r.score), bcp)}
                  <span className="ms-0.5 text-[10px] font-normal text-ink-dim">/100</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
      <p className="text-[11px] text-ink-dim">{ps(lang, "best.scoreNote")}</p>
      {/* FAQ — crawlable Q&A matching the faqLd() above (Rich-Result on the ranking hub). */}
      <FaqList faqs={faqs} lang={lang} />
      {/* Pre-footer ad — after the full ranking list. */}
      <AdBanner />
      <AdMobileBanner />
      <FreshnessNote lang={lang} />
    </div>
  );
}
