// Locale-aware best-weather ranking — /best-weather/<country> (en) and its /<lang>/
// variant. Keeps the live batched ranking; the lead + score note localize via ps(),
// city conditions via conditionLabel(kind, lang). Server component, ISR.
import Link from "next/link";
import { ArrowDown, ArrowUp, Droplet, Wind } from "lucide-react";
import { countryName, countrySlug, topCitiesOf, cityPath } from "@/lib/seo/locations";
import { getBriefsDirect } from "@/lib/forecast-server";
import { weatherScore } from "@/lib/seo/weather-score";
import { weatherInfo, conditionLabel } from "@/lib/weather-codes";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { ACCENTS } from "@/lib/colors";
import { hotCls, hotStyle } from "@/lib/hot";
import { trailLd, itemListLd, jsonLdScript } from "@/lib/seo/jsonld";
import { ps } from "@/lib/seo/i18n-seo-pages";
import type { PageLang } from "@/lib/seo/i18n-seo";
import { BCP47 } from "@/lib/seo/i18n-seo";
import { fmtNum } from "@/lib/units";
import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";
import { SetPagePlace } from "@/components/seo/SetPagePlace";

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
  const cities = topCitiesOf(countryCode, N);

  let ranked: Array<{
    city: (typeof cities)[number];
    temp: number; tempMin: number; tempMax: number; code: number; isDay: boolean; windSpeed: number; precip: number; score: number;
  }> = [];
  try {
    const briefs = await getBriefsDirect(cities.map((c) => ({ lat: c.lat, lon: c.lon })));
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
        <SetPagePlace name={countryEn} countryCode={countryCode} />
        {breadcrumb}
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{ps(lang, "best.h1", { country })}</h1>
        <div className="flex flex-wrap gap-2">
          {cities.map((c) => (
            <Link key={c.name} href={`${prefix}${cityPath(c)}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{localizedCity(c.name, lang)}</Link>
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
    itemListLd(`Best weather in ${countryEn}`, ranked.map((r) => ({ name: r.city.name, url: cityPath(r.city) })), prefix),
  ]);

  return (
    <div className="space-y-5 pb-6">
      <SetPagePlace name={countryEn} countryCode={countryCode} />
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
          // Podium colours for the top three so the leaders read at a glance (gold/silver/bronze).
          const medal = i === 0 ? "#f5c451" : i === 1 ? "#cdd5e0" : i === 2 ? "#cd8e57" : null;
          return (
            <li key={`${r.city.name}-${r.city.lat}`} className="animate-rise" style={{ animationDelay: `${Math.min(i * 0.035, 0.6)}s` }}>
              <Link href={`${prefix}${cityPath(r.city)}`} className="group flex items-center gap-3 rounded-2xl glass px-4 py-3 transition duration-200 hover:-translate-y-0.5 hover:bg-white/5 hover:shadow-[0_10px_28px_-16px_rgba(0,0,0,0.7)] hover:ring-1 hover:ring-white/10">
                <span className={`w-6 shrink-0 text-center text-sm tnum ${medal ? "font-bold" : "font-semibold text-ink-dim"}`} style={medal ? { color: medal, textShadow: `0 0 10px ${medal}55` } : undefined}>{i + 1}</span>
                <AnimatedWeatherIcon code={r.code} isDay={r.isDay} temp={r.temp} windSpeed={r.windSpeed} label={cond} className="size-9 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-ink">{localizedCity(r.city.name, lang)}</div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-ink-dim tnum">
                    <span className="text-ink-soft">{cond}</span>
                    <span className="inline-flex items-center gap-0.5">
                      <ArrowUp className="size-2.5 text-hot" aria-hidden="true" /><span className={hotCls("", r.tempMax)} style={hotStyle(r.tempMax)}>{fmtNum(round(r.tempMax), bcp)}°</span>
                      <ArrowDown className="ms-0.5 size-2.5 text-cold" aria-hidden="true" />{fmtNum(round(r.tempMin), bcp)}°
                    </span>
                    <span className="inline-flex items-center gap-0.5"><Wind className="size-2.5" aria-hidden="true" />{fmtNum(round(r.windSpeed), bcp)} km/h</span>
                    <span className="inline-flex items-center gap-0.5"><Droplet className="size-2.5" aria-hidden="true" />{fmtNum(round(r.precip), bcp)}%</span>
                  </div>
                </div>
                <div className="hidden w-24 shrink-0 items-center sm:flex" aria-hidden="true">
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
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
    </div>
  );
}
