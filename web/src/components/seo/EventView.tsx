"use client";

// Client view for /event-weather/<event>. The server page fetches the data (climate
// normals for the event months + any live forecast) and emits English JSON-LD for SEO;
// this component renders the user-facing content in the APP locale (useLocale), so a
// German-selecting user sees German while Googlebot (default 'en') sees English that
// matches the JSON-LD. Most events fall outside the 16-day live window, so the climate
// normals for the event months are the headline "weather to expect".
import Link from "next/link";
import { m as motion, useReducedMotion } from "framer-motion";
import { CloudRain, Thermometer } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { useLocation } from "@/lib/location-context";
import { Tip } from "@/components/ui/chart-tooltip";
import { dtf } from "@/lib/intl-cache";
import { fmtNum, fmtSpeed, fmtTemp, compass } from "@/lib/units";
import { hotCls, hotStyle } from "@/lib/hot";
import { localizedCondition } from "@/lib/weather-codes";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { AdInArticle } from "@/components/ads";

export interface ClimMonth {
  month: number; // 1-12
  temp: number | null;
  precip: number | null;
}
export interface EventLive {
  temp: number; apparent: number; kind: string; tempMin: number; tempMax: number;
  precipProb: number; windSpeed: number; windDir: number; uv: number;
}
export interface EventViewProps {
  name: string;
  city: string;
  countryCode: string;
  country: string;
  months: number[];
  climate: ClimMonth[];
  baseline: string | null;
  live: EventLive | null;
  hosts: Array<{ city: string; temp: number; kind: string; precip: number }>;
  /** Server-rendered trailing content (e.g. the onward NearbyCityLink). */
  children?: React.ReactNode;
}

const round = (n: number) => Math.round(n);
// The app's t() returns the raw template; {param} placeholders are interpolated by the
// caller (same convention as StaleBadge).
const interp = (s: string, p: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => p[k] ?? "");

// Staggered entrance: each block fades up as the view mounts (reduced-motion safe).
const container = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };

export function EventView({ name, city, countryCode, country, months, climate, baseline, live, hosts, children }: EventViewProps) {
  const { t, tag, code } = useLocale();
  const { units } = useLocation();
  const reduce = useReducedMotion() ?? false;
  const item = {
    hidden: { opacity: reduce ? 1 : 0, y: reduce ? 0 : 10 },
    show: { opacity: 1, y: 0, transition: { duration: reduce ? 0 : 0.4, ease: [0.2, 0.8, 0.2, 1] as const } },
  };

  const lCity = localizedCity(city, code);
  const lCountry = localizedCountry(countryCode, code, country);
  const monthLong = (m: number) => dtf(tag, { month: "long", timeZone: "UTC" }).format(Date.UTC(2001, m - 1, 1));
  const monthsLabel = months.map(monthLong).join("–");

  const temps = climate.map((c) => c.temp).filter((x): x is number => x != null);
  const precs = climate.map((c) => c.precip).filter((x): x is number => x != null);
  const avgTemp = temps.length ? temps.reduce((a, b) => a + b, 0) / temps.length : null;
  const avgPrec = precs.length ? Math.round(precs.reduce((a, b) => a + b, 0) / precs.length) : null;
  const tempStr = avgTemp != null ? fmtTemp(avgTemp, units, true, tag) : "—";
  const rainStr = avgPrec != null ? `${fmtNum(avgPrec, tag)} mm` : "—";

  const lead = interp(t("ev.lead"), { name, city: lCity, country: lCountry });
  const faqs = [
    { q: interp(t("ev.faqQ1"), { name }), a: interp(t("ev.faqA1"), { name, city: lCity, country: lCountry, months: monthsLabel, temp: tempStr, rain: rainStr }) },
    { q: interp(t("ev.faqQ2"), { name }), a: interp(t("ev.faqA2"), { name, city: lCity, country: lCountry, months: monthsLabel }) },
  ];

  return (
    <motion.div className="space-y-5 pb-6" variants={container} initial="hidden" animate="show">
      <motion.nav variants={item} className="text-xs text-ink-dim" aria-label={t("lbl.breadcrumb")}>
        <Link href="/" className="transition hover:text-ink">{t("ev.home")}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">{t("ev.crumb")} · {name}</span>
      </motion.nav>

      <motion.header variants={item}>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{name}</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{lead}</p>
      </motion.header>

      {/* Single native in-article unit after the intro — the only ad on this event page. */}
      <motion.div variants={item}><AdInArticle /></motion.div>

      {live && (
        <motion.section variants={item} className="rounded-3xl glass p-5" aria-label={interp(t("ev.live"), { city: lCity })}>
          <div className="flex items-end gap-4">
            <span className={hotCls("tnum text-6xl font-light leading-none text-ink", live.temp)} style={hotStyle(live.temp)}>{fmtTemp(live.temp, units, false, tag)}°</span>
            <div className="pb-1">
              <div className="text-lg font-medium text-ink">{localizedCondition(weatherCodeFromKind(live.kind), code)}</div>
              <div className="text-sm text-ink-soft">{lCity} · {interp(t("ev.feels"), { temp: fmtTemp(live.apparent, units, true, tag) })}</div>
            </div>
          </div>
          <dl className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {([
              [t("ev.today"), `${fmtTemp(live.tempMin, units, false, tag)}–${fmtTemp(live.tempMax, units, true, tag)}`],
              [t("ev.rainChance"), `${fmtNum(round(live.precipProb), tag)}%`],
              [t("ev.wind"), `${fmtSpeed(live.windSpeed, units, tag)} ${units === "imperial" ? "mph" : "km/h"} ${compass(live.windDir)}`],
              [t("ev.uvIndex"), `${fmtNum(round(live.uv), tag)}`],
            ] as const).map(([k, v]) => (
              <div key={k} className="inset-surface rounded-2xl px-3 py-2.5">
                <dt className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{k}</dt>
                <dd className="tnum mt-1 text-sm font-medium text-ink">{v}</dd>
              </div>
            ))}
          </dl>
        </motion.section>
      )}

      {hosts.length > 0 && (
        <motion.section variants={item} className="rounded-3xl glass p-5" aria-label={t("ev.hosts")}>
          <h2 className="text-sm font-semibold text-ink">{t("ev.hosts")}</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {hosts.map((h) => (
              <div key={h.city} className="inset-surface flex items-center justify-between gap-3 rounded-2xl px-4 py-3">
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium text-ink">{localizedCity(h.city, code)}</div>
                  <div className="truncate text-xs text-ink-dim">{localizedCondition(weatherCodeFromKind(h.kind), code)} · {fmtNum(round(h.precip), tag)}%</div>
                </div>
                <span className={hotCls("tnum text-lg font-semibold text-ink", h.temp)} style={hotStyle(h.temp)}>{fmtTemp(h.temp, units, false, tag)}°</span>
              </div>
            ))}
          </div>
        </motion.section>
      )}

      {!live && hosts.length === 0 && (
        <p className="text-sm text-ink-dim">{t("ev.unavailable")}</p>
      )}

      {/* Typical weather for the event months — climate normals for the host city. */}
      {climate.length > 0 && (
        <motion.section variants={item} className="rounded-3xl glass p-5" aria-label={interp(t("ev.typical"), { name })}>
          <h2 className="text-sm font-semibold text-ink">{interp(t("ev.typical"), { name })}</h2>
          <p className="mt-1 text-xs text-ink-dim">{interp(t("ev.typicalSub"), { city: lCity, months: monthsLabel, baseline: baseline ? ` · ${baseline}` : "" })}</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {climate.map((cm) => (
              <div key={cm.month} className="inset-surface rounded-2xl px-4 py-3">
                <div className="text-sm font-medium text-ink">{monthLong(cm.month)}</div>
                <div className="mt-1.5 flex items-center gap-5 text-sm">
                  <Tip label={t("ev.avgTemp")} className="items-center gap-1.5 text-ink-soft">
                    <Thermometer className="size-4 text-hot" aria-hidden="true" />{cm.temp != null ? fmtTemp(cm.temp, units, true, tag) : "—"}
                  </Tip>
                  <Tip label={t("ev.rain")} className="items-center gap-1.5 text-ink-soft">
                    <CloudRain className="size-4 text-brand" aria-hidden="true" />{cm.precip != null ? `${fmtNum(round(cm.precip), tag)} mm` : "—"}
                  </Tip>
                </div>
              </div>
            ))}
          </div>
        </motion.section>
      )}

      <motion.section variants={item} className="rounded-3xl glass p-5" aria-label={t("ev.faqHeading")}>
        <h2 className="text-sm font-semibold text-ink">{t("ev.faqHeading")}</h2>
        <div className="mt-3 divide-y divide-white/[0.06]">
          {faqs.map((f, i) => (
            <details key={i} className="group py-3 first:pt-0 last:pb-0">
              <summary className="cursor-pointer list-none text-sm font-medium text-ink marker:hidden">{f.q}</summary>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{f.a}</p>
            </details>
          ))}
        </div>
      </motion.section>

      {children && <motion.div variants={item}>{children}</motion.div>}
    </motion.div>
  );
}

// The server passes the condition KIND (a stable string) rather than a raw code; map it
// back to a representative WMO code so localizedCondition can localize the label.
function weatherCodeFromKind(kind: string): number {
  switch (kind) {
    case "clear": return 0;
    case "partly": return 2;
    case "cloudy": return 3;
    case "fog": return 45;
    case "drizzle": return 51;
    case "rain": return 63;
    case "snow": return 73;
    case "thunder": return 95;
    default: return 0;
  }
}
