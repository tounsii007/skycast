// Locale-aware best-weather ranking — /best-weather/<country> (en) and its /<lang>/
// variant. Keeps the live batched ranking; the lead + score note localize via ps(),
// city conditions via conditionLabel(kind, lang). Server component, ISR.
import Link from "next/link";
import { countryName, countrySlug, topCitiesOf, cityPath } from "@/lib/seo/locations";
import { getBriefsDirect } from "@/lib/forecast-server";
import { weatherScore } from "@/lib/seo/weather-score";
import { weatherInfo, conditionLabel } from "@/lib/weather-codes";
import { ACCENTS } from "@/lib/colors";
import { trailLd, itemListLd, jsonLdScript } from "@/lib/seo/jsonld";
import { ps } from "@/lib/seo/i18n-seo-pages";
import type { PageLang } from "@/lib/seo/i18n-seo";

const N = 24;
const round = (n: number) => Math.round(n);
function scoreColor(s: number): string {
  return s >= 80 ? ACCENTS.good : s >= 65 ? ACCENTS.mod : s >= 50 ? ACCENTS.warn : ACCENTS.bad;
}

export async function BestWeather({ countryCode, lang }: { countryCode: string; lang: PageLang }) {
  const country = countryName(countryCode);
  const cs = countrySlug(countryCode);
  const prefix = lang === "en" ? "" : `/${lang}`;
  const cities = topCitiesOf(countryCode, N);

  let ranked: Array<{ city: (typeof cities)[number]; tempMax: number; code: number; score: number }> = [];
  try {
    const briefs = await getBriefsDirect(cities.map((c) => ({ lat: c.lat, lon: c.lon })));
    ranked = cities
      .map((city, i) => {
        const b = briefs[i];
        return b ? { city, tempMax: b.tempMax, code: b.weatherCode, score: weatherScore(b) } : null;
      })
      .filter((r): r is NonNullable<typeof r> => r !== null)
      .sort((a, b) => b.score - a.score);
  } catch {
    ranked = [];
  }

  const breadcrumb = (
    <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
      <Link href={prefix || "/"} className="transition hover:text-ink">{ps(lang, "common.weatherForecast")}</Link>
      <span className="mx-1.5 opacity-40">/</span>
      <Link href={`${prefix}/country/${cs}`} className="transition hover:text-ink">{country}</Link>
      <span className="mx-1.5 opacity-40">/</span>
      <span className="text-ink-soft">{ps(lang, "best.breadcrumb")}</span>
    </nav>
  );

  if (!ranked.length) {
    return (
      <div className="space-y-4 pb-6">
        {breadcrumb}
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{ps(lang, "best.h1", { country })}</h1>
        <div className="flex flex-wrap gap-2">
          {cities.map((c) => (
            <Link key={c.name} href={`${prefix}${cityPath(c)}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{c.name}</Link>
          ))}
        </div>
      </div>
    );
  }

  const ld = jsonLdScript([
    trailLd([
      { name: ps(lang, "common.weatherForecast"), url: prefix || "/" },
      { name: country, url: `${prefix}/country/${cs}` },
      { name: ps(lang, "best.breadcrumb"), url: `${prefix}/best-weather/${cs}` },
    ]),
    itemListLd(`Best weather in ${country}`, ranked.map((r) => ({ name: r.city.name, url: cityPath(r.city) })), prefix),
  ]);

  return (
    <div className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      {breadcrumb}

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{ps(lang, "best.h1", { country })}</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{ps(lang, "best.metaDesc", { country })}</p>
      </header>

      <ol className="space-y-2">
        {ranked.map((r, i) => {
          const cond = conditionLabel(weatherInfo(r.code).kind, lang);
          const col = scoreColor(r.score);
          return (
            <li key={`${r.city.name}-${r.city.lat}`}>
              <Link href={`${prefix}${cityPath(r.city)}`} className="group flex items-center gap-3 rounded-2xl glass px-4 py-3 transition hover:bg-white/5">
                <span className="w-6 shrink-0 text-center text-sm font-semibold text-ink-dim">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-ink">{r.city.name}</div>
                  <div className="truncate text-xs text-ink-dim">{cond} · {round(r.tempMax)}°C</div>
                </div>
                <div className="flex w-28 shrink-0 items-center gap-2" aria-hidden="true">
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                    <span className="block h-full rounded-full" style={{ width: `${r.score}%`, background: col }} />
                  </span>
                </div>
                <span className="w-14 shrink-0 text-right text-sm font-semibold tnum" style={{ color: col }}>
                  {r.score}
                  <span className="ml-0.5 text-[10px] font-normal text-ink-dim">/100</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
      <p className="text-[11px] text-ink-dim">{ps(lang, "best.scoreNote")}</p>
    </div>
  );
}
