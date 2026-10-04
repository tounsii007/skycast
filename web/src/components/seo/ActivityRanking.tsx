// Global "best weather for <activity> right now" ranking — shared by the
// /best-weather-for-hiking|running|cycling|camping|grilling routes. Scores the
// world's major cities by the activity engine off one batched briefs call.
import { speedUnit } from "@/lib/units";
import type { Metadata } from "next";
import Link from "next/link";
import { Activity as ActivityIcon, ArrowDown, ArrowUp, Bike, Droplet, Flame, Footprints, Tent, Trophy, Wind, type LucideIcon } from "lucide-react";
import { cityPath, countryName, countrySlug } from "@/lib/seo/place-format";
import { topWorldCities } from "@/lib/db/seo";
import { getBriefsSparse } from "@/lib/forecast-server";
import { cachedJson, RANK_BRIEFS_TTL } from "@/lib/server/kv-cache";
import { activityScore, activityBand, type Activity } from "@/lib/seo/activity-score";
import { activityStrings, activityName, hasActivityLocale, type ActivityLang } from "@/lib/seo/activity-i18n";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { weatherInfo, conditionLabel } from "@/lib/weather-codes";
import { ACCENTS, ACCENT, BRAND, tint } from "@/lib/colors";
import { hotCls, hotStyle } from "@/lib/hot";
import { AdInArticle } from "@/components/ads";
import { SITE_URL } from "@/lib/site";
import { absoluteTitle, fullWidthTitle } from "@/lib/seo/title-clamp";
import { clampMeta } from "@/lib/seo/meta-description";
import { trailLd, itemListLd, webPageLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { localizedHreflang, OG_LOCALE, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";
import { RankBadge } from "@/components/ui/RankBadge";
import { RingGauge } from "@/components/dashboard/MetricViz";
import { ViewRecovery } from "./ViewRecovery";
import { ActivityGuide } from "@/components/seo/ActivityGuide";
import { FaqList } from "@/components/seo/FaqList";

/**
 * Die Groesse des Bewertungspools und die Zahl der gezeigten Zeilen.
 *
 * Beide waren 60 und 30 — und das war der arithmetische Grund, warum die fuenf Ranglisten
 * einander glichen: wer die HAELFTE eines Pools zeigt, zeigt zwangslaeufig weitgehend dieselben
 * Orte, egal wie die Reihenfolge zustande kommt. Gemessen am 02.10.2026 ueber die Produktion
 * teilten sich die fuenf Seiten in den ersten 30 Plaetzen 92 % derselben Staedte.
 *
 * Simuliert ueber dieselbe Bewertungsfunktion (Pool x gezeigte Zeilen -> mittlere Schnittmenge):
 *
 *      60 x 30  81 %      120 x 30  62 %      240 x 20  51 %
 *      60 x 20  71 %      120 x 20  57 %      300 x 16  44 %
 *
 * 150 x 20 ist der Punkt, an dem die Schnittmenge deutlich faellt, OHNE dass ein zweiter
 * Netzabruf noetig wird (getBriefsSparse buendelt bis 200 Koordinaten in eine Anfrage) und ohne
 * dass die Rangliste in Orte abrutscht, die niemand sucht.
 *
 * Unter 15 % kommt man damit NICHT, und das ist kein Einstellungsfehler: vier der fuenf
 * Taetigkeiten wollen trockenes, windstilles, nicht extremes Wetter, also bewerten sie
 * denselben Tag aehnlich. Der Rest ist eine Produktfrage (fuenf Seiten oder eine mit Umschalter),
 * keine, die sich hier ehrlich wegrechnen laesst.
 */
const N = 150;
const SHOWN = 20;
const round = (n: number) => Math.round(n);
const scoreColor = (s: number) => (s >= 80 ? ACCENTS.good : s >= 60 ? ACCENTS.mod : s >= 40 ? ACCENTS.warn : ACCENTS.bad);

const SLUG: Record<Activity, string> = {
  hiking: "best-weather-for-hiking",
  running: "best-weather-for-running",
  cycling: "best-weather-for-cycling",
  camping: "best-weather-for-camping",
  grilling: "best-weather-for-grilling",
};

// Each activity carries its own glyph + signature accent so the page reads as
// "cycling" / "hiking" pre-attentively — a bike, hiking boot-prints, tent, etc. —
// instead of five near-identical ranking pages. Icon-only, so no new i18n strings.
const ACT_ICON: Record<Activity, LucideIcon> = {
  hiking: Footprints,
  running: ActivityIcon,
  cycling: Bike,
  camping: Tent,
  grilling: Flame,
};
const ACT_ACCENT: Record<Activity, string> = {
  hiking: ACCENTS.teal,
  running: BRAND,
  cycling: ACCENT,
  camping: ACCENTS.good,
  grilling: ACCENTS.hot,
};

export async function activityMetadata(a: Activity, lang: ActivityLang = "en"): Promise<Metadata> {
  const S = activityStrings(lang);
  const name = activityName(lang, a);
  // English embeds the lowercased name in running text; ar/fa have no case.
  const act = lang === "en" ? name.toLowerCase() : name;
  // These five hubs were the last SEO vertical whose <title> reached the SERP unmeasured: the
  // accessor built it straight from the template and called no clamp at all — the class from
  // clamp-bypassed-by-accessor, found again here. Measured over the shipped tables (34 languages
  // × 5 activities = 170 titles): 154 exceeded the 49-unit body budget, the widest ca/running at
  // 77. The live audit of 25.09. saw only the five English ones plus /event-weather, because it
  // sampled the un-prefixed routes; every localized /<lang>/best-weather-for-* was over too.
  //
  // WHY absoluteTitle AND NOT clampTitle. The plain body clamp budgets 49 because the template
  // appends " — Weathervio", and it pays for that brand by dropping the descriptive tail. Here the
  // tail IS the keyword ("Live City Ranking", "Live-Städteranking") and the head is the phrase
  // every one of the five pages shares, so that trade is backwards — measured, the body clamp
  // leaves only 16 of 170 titles with their tail and guts the other 154 to the head alone
  // ("Best Weather for Hiking Right Now", 33 units of 49 used). absoluteTitle budgets the page's
  // own text at the full SERP width and appends the brand only when it still fits: 94 of 170 keep
  // the complete tail, the rest get a partial tail or head + brand, and none exceeds 62. Same
  // decision, for the same reason, as the /weather-news rankings.
  const rawTitle = S.title(name);
  const title = absoluteTitle(rawTitle);
  // Nobody appends a brand to the social fields, so they are not taxed 13 units for one.
  const socialTitle = fullWidthTitle(rawTitle);
  // The descriptions ran long the same way — 69 of 170 over the 160 characters Google renders,
  // the widest ca/running at 173. clampMeta cuts on a word boundary, which every one of them has.
  const description = clampMeta(S.description(act));
  const translated = lang !== "en" && hasActivityLocale(lang);
  const enPath = `/${SLUG[a]}`;
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${enPath}`;
  const ogLocale = OG_LOCALE[(translated ? lang : "en") as PageLang];
  // Branded social card via the shared /og/view route (localized headline).
  const ogImage = `${SITE_URL}/og/view?eyebrow=${encodeURIComponent(name)}&title=${encodeURIComponent(S.h1(name))}&k=outdoor`;
  const images = [{ url: ogImage, width: 1200, height: 630, alt: socialTitle }];
  // Thin-content guard: the page's unique substance IS the live world ranking; the prose
  // (H1/summary/FAQ) is a keyword-swap template shared across the five activities. If the
  // ranking can't be built (total upstream failure → ranked === []), the page degrades to a
  // near-duplicate template, so noindex,follow it until the ranking is back. Reuses the same
  // shared-cache briefs the render awaits (one fetch per TTL across all activities + replicas).
  const rankable = await rankBriefsAvailable();
  return {
    ...(rankable ? {} : { robots: { index: false, follow: true } as const }),
    // `absolute` because absoluteTitle has already decided whether the brand fits; without it
    // Next's "%s — Weathervio" template would append a second one.
    title: { absolute: title },
    description,
    alternates: rankable
      ? { canonical, languages: localizedHreflang(enPath, SITE_URL, hasActivityLocale) }
      : { canonical },
    openGraph: { title: socialTitle, description, url: canonical, siteName: "Weathervio", locale: ogLocale, type: "website", images },
    twitter: { card: "summary_large_image", title: socialTitle, description, images },
  };
}

/** True when the world-ranking briefs can be built (≥1 usable city). Probes the SAME shared
 *  cache key the render awaits, so this adds no extra upstream fetch beyond the per-TTL one.
 *  False on total upstream failure → drives the metadata thin-content noindex gate. */
async function rankBriefsAvailable(): Promise<boolean> {
  try {
    const cities = await topWorldCities(N);
    const briefs = await cachedJson(`rank:world:${N}`, RANK_BRIEFS_TTL, () =>
      getBriefsSparse(cities.map((c) => ({ lat: c.lat, lon: c.lon })), { metnoCap: cities.length }),
    );
    return Array.isArray(briefs) && briefs.filter(Boolean).length >= 10;
  } catch {
    return false;
  }
}

export async function ActivityRanking({ activity, lang = "en" }: { activity: Activity; lang?: ActivityLang }) {
  const S = activityStrings(lang);
  const name = activityName(lang, activity);
  const act = lang === "en" ? name.toLowerCase() : name;
  const prefix = lang === "en" ? "" : `/${lang}`;
  const accent = ACT_ACCENT[activity];
  const ActIcon = ACT_ICON[activity];
  const cities = await topWorldCities(N);

  let ranked: Array<{ city: (typeof cities)[number]; score: number; temp: number; tempMin: number; tempMax: number; code: number; isDay: boolean; windSpeed: number; precip: number }> = [];
  try {
    // Gap-tolerant (see BestWeather): getBriefsDirect truncates to the leading contiguous run
    // under an Open-Meteo 429, collapsing the activity ranking to 2–3 cities; sparse fills ~all.
    // The world-city briefs are activity-INDEPENDENT (only the scoring differs), so cache them once
    // per TTL under a shared key — one upstream fetch then serves EVERY activity ranking + replica.
    const briefs = await cachedJson(`rank:world:${N}`, RANK_BRIEFS_TTL, () =>
      getBriefsSparse(cities.map((c) => ({ lat: c.lat, lon: c.lon })), { metnoCap: cities.length }),
    );
    ranked = cities
      .map((city, i) => {
        const b = briefs[i];
        if (!b) return null;
        const score = activityScore(activity, { temp: b.temperature, windSpeed: b.windSpeed, precipProb: b.precipProbMax, cloudCover: b.cloudCover, weatherCode: b.weatherCode });
        return { city, score, temp: b.temperature, tempMin: b.tempMin, tempMax: b.tempMax, code: b.weatherCode, isDay: b.isDay, windSpeed: b.windSpeed, precip: b.precipProbMax };
      })
      .filter((r): r is NonNullable<typeof r> => r !== null)
      .sort((a, b) => b.score - a.score)
      .slice(0, SHOWN);
  } catch {
    ranked = [];
  }

  const best = ranked[0];

  // Die Laender dieser Rangliste in ihrer Reihenfolge, jedes einmal, mit der besten Punktzahl, die
  // ein Ort dieses Landes HIER erreicht. Reihenfolge und Punktzahl kommen aus der Rangliste, sind
  // also je Aktivitaet verschieden — anders als eine feste Laenderliste, die auf allen fuenf
  // Seiten dieselbe waere und das Duplikatproblem nur verlagert haette.
  const rankedCountries = (() => {
    const seen = new Map<string, { cc: string; slug: string; name: string; best: number }>();
    for (const r of ranked) {
      const cc = r.city.countryCode;
      if (seen.has(cc)) continue;
      const slug = countrySlug(cc);
      if (!slug) continue;
      seen.set(cc, { cc, slug, name: localizedCountry(cc, lang, countryName(cc)), best: r.score });
    }
    return [...seen.values()].slice(0, 24);
  })();

  const summary = best
    ? S.summaryBest(act, localizedCity(best.city.name, lang, best.city.countryCode), `${best.score}`)
    : S.summaryNone(act);
  const faqs = [
    // Own answer instead of the page summary verbatim — the ranking's own leader, and why it leads.
    { q: S.faqQ1(act), a: best ? S.faqA1(act, localizedCity(best.city.name, lang, best.city.countryCode), `${best.score}`) : S.faqA1none(act) },
    { q: S.faqQ2(act), a: S.faqA2(act) },
    { q: S.faqQ3(act), a: S.faqA3(act) },
  ];
  const ld = jsonLdScript([
    trailLd([{ name: S.crumbHome, url: `${prefix}/` }, { name: S.crumbBest(act), url: `${prefix}/${SLUG[activity]}` }]),
    itemListLd(S.crumbBest(act), ranked.map((r) => ({ name: localizedCity(r.city.name, lang, r.city.countryCode), url: `${prefix}${cityPath(r.city)}` })), "", "Descending"),
    webPageLd({ path: `${prefix}/${SLUG[activity]}`, name: S.h1(name), description: S.description(name), dateModified: new Date().toISOString(), inLanguage: lang }),
    faqLd(faqs),
  ]);

  return (
    // Direction follows the CONTENT language, not the app shell — so the English SEO
    // page renders LTR (correct punctuation/number order) even when the app UI is
    // Arabic/Persian, and the /<lang>/ page renders RTL. Prevents the bidi artefacts
    // (dot on the wrong side, left-side name truncation) seen when EN text inherited rtl.
    <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="space-y-4 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label={S.breadcrumbAria}>
        <Link href={`${prefix}/`} className="crumb-link">{S.crumbHome}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{S.crumbBest(act)}</span>
      </nav>

      {/* Heading FIRST in the DOM, decorative icon after it — order-* keeps the row looking
          identical. Why it matters: seo/heading-icon-order.guard.test.ts. */}
      <header className="flex items-start gap-3.5 sm:gap-4">
        <div className="order-2 min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight text-ink text-balance hyphens-auto break-words sm:text-3xl">{S.h1(name)}</h1>
          <p className="mt-2 text-sm text-ink-soft">{summary}</p>
        </div>
        {/* Activity glyph in its signature accent — the page's visual anchor. */}
        <span
          aria-hidden="true"
          className="order-1 grid size-12 shrink-0 place-items-center rounded-2xl sm:size-14"
          style={{ background: `${tint(accent, 11)}`, color: accent, boxShadow: `inset 0 0 0 1px ${tint(accent, 25)}` }}
        >
          <ActIcon className="size-6 sm:size-7" strokeWidth={2} aria-hidden="true" />
        </span>
      </header>

      {ranked.length === 0 ? (
        <ViewRecovery lang={lang} segment="outdoor-weather" message={S.unavailable} />
      ) : (
        <>
          {/* #1 — featured winner card, matching the /best-weather ranking hero. */}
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
                {/* Oversized activity glyph, barely-there — reinforces "this is the cycling page". */}
                <ActIcon aria-hidden="true" strokeWidth={1.25} className="pointer-events-none absolute -bottom-5 end-3 size-28 opacity-[0.07]" style={{ color: accent }} />
                <div className="relative flex items-center gap-4">
                  <div className="relative shrink-0">
                    <AnimatedWeatherIcon code={r.code} isDay={r.isDay} temp={r.temp} windSpeed={r.windSpeed} label={cond} className="size-16" />
                    <span className="absolute -start-1.5 -top-1.5 grid size-6 place-items-center rounded-full text-[11px] font-bold tnum" style={{ background: "var(--color-medal-gold)", color: "var(--color-on-gold)", boxShadow: "0 0 12px color-mix(in srgb, var(--color-medal-gold) 53%, transparent)" }}>1</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <Trophy className="size-4 shrink-0" style={{ color: "var(--color-medal-gold)" }} aria-hidden="true" />
                      <span className="min-w-0 text-xl font-semibold leading-tight text-ink">{localizedCity(r.city.name, lang, r.city.countryCode)}<span className="ms-1.5 text-sm font-normal text-ink-dim">{localizedCountry(r.city.countryCode, lang, countryName(r.city.countryCode))}</span></span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-ink-dim tnum">
                      <span className="text-ink-soft">{cond} · {S.band[activityBand(r.score)]}</span>
                      <span className="inline-flex items-center gap-0.5">
                        <ArrowUp className="size-3 text-hot" aria-hidden="true" /><span className={hotCls("", r.tempMax)} style={hotStyle(r.tempMax)}>{round(r.tempMax)}°</span>
                        <ArrowDown className="ms-0.5 size-3 text-cold" aria-hidden="true" />{round(r.tempMin)}°
                      </span>
                      <span className="inline-flex items-center gap-0.5"><Wind className="size-3" aria-hidden="true" />{round(r.windSpeed)} {speedUnit("metric", lang)}</span>
                      <span className="inline-flex items-center gap-0.5"><Droplet className="size-3" aria-hidden="true" />{round(r.precip)}%</span>
                    </div>
                  </div>
                  <div className="shrink-0">
                    {/* Winner score as a radial gauge — unifies with the Travel/AQI/Compare ring language. */}
                    <span className="relative grid place-items-center">
                      <RingGauge value={r.score} max={100} color={col} size={64} />
                      <span className="absolute text-xl font-bold tnum" style={{ color: col }}>{r.score}</span>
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
              return (
                <li key={`${r.city.name}-${r.city.lat}`} className="animate-rise" style={{ animationDelay: `${Math.min(i * 0.035, 0.6)}s` }}>
                  <Link href={`${prefix}${cityPath(r.city)}`} className="group flex items-center gap-3 rounded-2xl glass px-4 py-3 transition duration-200 hover:-translate-y-0.5 hover:bg-veil hover:shadow-[0_10px_28px_-16px_rgba(0,0,0,0.7)] hover:ring-1 hover:ring-white/15">
                    <RankBadge rank={rank} size="sm" />
                    <AnimatedWeatherIcon code={r.code} isDay={r.isDay} temp={r.temp} windSpeed={r.windSpeed} label={cond} className="size-9 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium leading-tight text-ink">{localizedCity(r.city.name, lang, r.city.countryCode)}<span className="ms-1.5 text-xs font-normal text-ink-dim">{localizedCountry(r.city.countryCode, lang, countryName(r.city.countryCode))}</span></div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-ink-dim tnum">
                        <span className="text-ink-soft">{cond} · {S.band[activityBand(r.score)]}</span>
                        <span className="inline-flex items-center gap-0.5">
                          <ArrowUp className="size-2.5 text-hot" aria-hidden="true" /><span className={hotCls("", r.tempMax)} style={hotStyle(r.tempMax)}>{round(r.tempMax)}°</span>
                          <ArrowDown className="ms-0.5 size-2.5 text-cold" aria-hidden="true" />{round(r.tempMin)}°
                        </span>
                        <span className="inline-flex items-center gap-0.5"><Wind className="size-2.5" aria-hidden="true" />{round(r.windSpeed)} {speedUnit("metric", lang)}</span>
                        <span className="inline-flex items-center gap-0.5"><Droplet className="size-2.5" aria-hidden="true" />{round(r.precip)}%</span>
                      </div>
                    </div>
                    <div className="hidden w-24 shrink-0 items-center sm:flex" aria-hidden="true">
                      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-veil-strong">
                        <span className="block h-full rounded-full" style={{ width: `${r.score}%`, background: col }} />
                      </span>
                    </div>
                    <span className="w-14 shrink-0 text-end text-sm font-semibold tnum" style={{ color: col }}>{r.score}<span className="text-[10px] font-normal text-ink-dim">/100</span></span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </>
      )}
      <p className="text-[11px] text-ink-dim">{S.scoredNote(act)}</p>

      {/* Activity-DISTINCT, SSR guide (what the score rewards for this activity) — lifts the
          page out of the keyword-swap-template tier with genuine, per-activity substance.
          Localized across every SEO language (data-driven distinctness), so the /<lang>/
          variants get it in their own language too. */}
      <ActivityGuide activity={activity} lang={lang} act={act} />

      {/* These "best weather for <activity>" pages answer concrete, high-intent queries
          and drive long sessions → one native in-article unit between the ranking and
          the related-links block (all viewports). Skipped on total upstream failure
          (ranked === []), where the page is noindexed and degrades to the shared
          keyword-swap template — no ad on that thin/unindexed state. */}
      {ranked.length > 0 && <AdInArticle />}

      {/* ── Die Laender dieser Rangliste, als Verweis in den /best-weather-Baum ──────────────
          Befund vom 02.10.2026: diese fuenf Seiten verteilten in KEINEN Baum. Ihre 30 Stadtlinks
          zeigen in den /weather-Baum (richtig und unveraendert — das ist die kanonische Ortsseite),
          aber auf die Laender-Ranglisten unter /best-weather/<land>, also auf die Seiten, fuer die
          diese Familie der Verteiler ist, zeigte von hier keine einzige.
          Die Liste ist je Aktivitaet eine ANDERE, weil die Rangfolge es ist — das ist dieselbe
          Unterscheidung, die auch die Tabelle darueber traegt, nur verdichtet. */}
      {rankedCountries.length > 0 && (
        <section className="rounded-3xl glass p-5" aria-labelledby="activity-ranking-best-countries">
          <h2 id="activity-ranking-best-countries" className="text-sm font-semibold text-ink">{S.crumbBest(act)}</h2>
          <div className="mt-3 flex flex-wrap gap-2 suggest-row">
            {rankedCountries.map((c) => (
              <Link key={c.cc} href={`${prefix}/best-weather/${c.slug}`} className="chip">
                {c.name}
                {/* Die beste Punktzahl, die ein Ort dieses Landes in DIESER Rangliste erreicht —
                    ein Messwert je Zeile, und je Aktivitaet ein anderer. */}
                <span className="ms-1.5 tnum font-semibold text-ink-dim">{c.best}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Interlink the activity family so none of the five rankings is orphaned. */}
      <section className="rounded-3xl glass p-5" aria-label={S.otherAria}>
        <h2 className="text-sm font-semibold text-ink">{S.otherHeading}</h2>
        <div className="mt-3 flex flex-wrap gap-2 suggest-row">
          {(Object.keys(SLUG) as Activity[]).filter((a) => a !== activity).map((a) => {
            const otherName = activityName(lang, a);
            const OIcon = ACT_ICON[a];
            return (
              <Link key={a} href={`${prefix}/${SLUG[a]}`} className="chip-icon">
                <OIcon className="size-3.5 shrink-0" style={{ color: ACT_ACCENT[a] }} aria-hidden="true" />
                {S.otherLink(lang === "en" ? otherName.toLowerCase() : otherName)}
              </Link>
            );
          })}
        </div>
      </section>

      <FaqList faqs={faqs} heading={S.faqHeading} />
    </div>
  );
}
