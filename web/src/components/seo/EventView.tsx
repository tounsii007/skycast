"use client";

// Client view for /event-weather/<event>. The server page computes the CURRENT edition's
// dates + lifecycle phase (see event-schedule.ts) and fetches the data (climate normals for
// the event months, plus a live forecast ONLY when the event is within the forecast window),
// then emits English JSON-LD for SEO; this component renders the user-facing content in the
// APP locale (useLocale), so a German-selecting user sees German while Googlebot (default
// 'en') sees English that matches the JSON-LD.
//
// Freshness discipline is the whole point of this view: outside the ~16-day window it leads
// with climate normals CLEARLY LABELLED as "typical", never as a forecast; inside the window
// it shows the live forecast. A countdown + a data-basis note make the distinction explicit.
import Link from "next/link";
import { m as motion, useReducedMotion } from "framer-motion";
import { CloudRain, Thermometer, Sun, Moon, Droplets, Wind, Shirt, Umbrella, Footprints, CalendarCheck } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { localePath } from "@/lib/seo-url";
import { useLocation } from "@/lib/location-context";
import { Tip } from "@/components/ui/chart-tooltip";
import { dtf } from "@/lib/intl-cache";
import { compass, fmtNum, fmtPercent, fmtSpeed, fmtTemp, speedUnit } from "@/lib/units";
import { hotCls, hotStyle } from "@/lib/hot";
import { localizedCondition } from "@/lib/weather-codes";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { AdInArticle } from "@/components/ads";
import { EventDaysGrid } from "@/components/seo/EventDaysGrid";
import { EventScene } from "@/components/seo/EventScene";
import { EventCountdownRing } from "@/components/seo/EventCountdownRing";
import { mattersKeyFor } from "@/lib/seo/event-theme";
import type { EventTheme } from "@/lib/seo/event-theme";
import type { EventPhase } from "@/lib/seo/event-schedule";
import type { FestDay } from "@/lib/seo/oktoberfest";
import { FaqList } from "@/components/seo/FaqList";
import { frInterpolate } from "@/lib/seo/fr-liaison";
import { numRange, wideRange } from "@/lib/i18n-punctuation";

export interface ClimMonth {
  month: number; // 1-12
  temp: number | null;
  precip: number | null;
}
export interface EventLive {
  temp: number; apparent: number; kind: string; tempMin: number; tempMax: number;
  precipProb: number; windSpeed: number; windDir: number; uv: number;
}
export interface EventEdition {
  start: string; // ISO date
  end: string; // ISO date
  year: number;
  exact: boolean;
}
export interface EventViewProps {
  /** Event slug — identifies the event in links and analytics. */
  slug: string;
  name: string;
  /** ENGLISH base blurb. Not rendered — it only feeds the genre inference below, which must
   *  pick the same "why weather matters" line in every language. */
  blurb: string;
  /** The name to DISPLAY: the established native form where one exists, else `name`. Resolved
   *  on the server with the rest of the copy. */
  displayName: string;
  /** The two unique-per-event prose fields, already resolved to the ROUTE's language on the
   *  server (see lib/seo/event-copy). Resolving them here would mean shipping all 33 languages
   *  of all 724 events to the browser. */
  copy: { blurb: string; context: string | null };
  city: string;
  countryCode: string;
  country: string;
  months: number[];
  climate: ClimMonth[];
  baseline: string | null;
  /** Per-day weather series for the whole edition (climatology → live forecast within 16
   *  days). When present, the day grid replaces the coarser month-normals cards. */
  days: FestDay[];
  live: EventLive | null;
  hosts: Array<{ city: string; temp: number; kind: string; precip: number }>;
  /** Current edition dates + year (from the schedule) — the freshness anchor. */
  edition: EventEdition;
  /** Lifecycle phase relative to today. */
  phase: EventPhase;
  /** Decorative hero theme (drives the animated EventScene image at the top of the page). */
  theme: EventTheme;
  /** Coarse category — selects the localized "why weather matters" intro line. */
  category: "sports" | "music" | "festivals";
  /** Whole days until the edition opens (0 while running; used for the countdown). */
  daysUntil: number;
  /** Server-rendered trailing content (e.g. the onward NearbyCityLink). */
  children?: React.ReactNode;
}

const round = (n: number) => Math.round(n);
// The app's t() returns the raw template; {param} placeholders are interpolated by the
// caller (same convention as StaleBadge).
const interp = (s: string, p: Record<string, string>, lang?: string) =>
  // French contracts the word in front of the slot — "se déroule à {city}, en {country}"
  // has to come out "…au Portugal". See lib/seo/fr-liaison.
  lang === "fr" ? frInterpolate(s, p, false) : s.replace(/\{(\w+)\}/g, (_, k) => p[k] ?? "");
const atUTC = (iso: string) => new Date(`${iso}T00:00:00Z`);

// Staggered entrance: each block fades up as the view mounts (reduced-motion safe).
const container = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };

export function EventView({ slug, name, displayName, blurb, copy, city, countryCode, country, months, climate, baseline, days, live, hosts, edition, phase, theme, category, daysUntil, children }: EventViewProps) {
  const { t, tag, code } = useLocale();
  const { units } = useLocation();
  const reduce = useReducedMotion() ?? false;
  const item = {
    hidden: { opacity: reduce ? 1 : 0, y: reduce ? 0 : 10 },
    show: { opacity: 1, y: 0, transition: { duration: reduce ? 0 : 0.4, ease: [0.2, 0.8, 0.2, 1] as const } },
  };

  const lCity = localizedCity(city, code, countryCode);
  const lCountry = localizedCountry(countryCode, code, country);
  const monthLong = (m: number) => dtf(tag, { month: "long", timeZone: "UTC" }).format(Date.UTC(2001, m - 1, 1));
  const monthsLabel = months.map(monthLong).join("–");

  // Localized date range for the current edition (e.g. "12–18 February 2026"), single-day
  // events collapse to one date. This is the headline "when", not a vague month.
  const dayMonth = { day: "numeric", month: "long", timeZone: "UTC" } as const;
  const fmtStart = dtf(tag, dayMonth).format(atUTC(edition.start));
  const fmtEndY = dtf(tag, { ...dayMonth, year: "numeric" }).format(atUTC(edition.end));
  const datesLabel = edition.start === edition.end ? fmtEndY : wideRange(fmtStart, fmtEndY, tag);

  const temps = climate.map((c) => c.temp).filter((x): x is number => x != null);
  const precs = climate.map((c) => c.precip).filter((x): x is number => x != null);
  const avgTemp = temps.length ? temps.reduce((a, b) => a + b, 0) / temps.length : null;
  const avgPrec = precs.length ? Math.round(precs.reduce((a, b) => a + b, 0) / precs.length) : null;
  const tempStr = avgTemp != null ? fmtTemp(avgTemp, units, true, tag) : "—";
  const rainStr = avgPrec != null ? `${fmtNum(avgPrec, tag)} mm` : "—";

  // ── Per-day aggregates (present for most events via the day series) — power the
  // professional "what to expect", best-day, packing and weekend/weekday blocks. Everything
  // below REUSES the already-localized okt.* labels, so it adds zero new i18n keys. ──────────
  const dNums = (sel: (d: FestDay) => number | null) => days.map(sel).filter((x): x is number => x != null);
  const dMean = (a: number[]) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : null);
  const avgMax = dMean(dNums((d) => d.tempMax));
  const avgMin = dMean(dNums((d) => d.tempMin));
  const avgWind = dMean(dNums((d) => d.windMax));
  const avgRainProb = dMean(dNums((d) => d.rainProb));
  const wetDays = Math.round(dNums((d) => d.rainProb).reduce((s, x) => s + x, 0) / 100);
  // Best day = warmest, driest, calmest (same comfort score the Oktoberfest page uses).
  const bestDay = (() => {
    const scored = days.filter((d) => d.tempMax != null).map((d) => ({ d, s: (d.tempMax as number) - (d.rainProb ?? 0) * 0.4 - Math.max(0, (d.windMax ?? 0) - 20) * 0.3 }));
    return scored.length ? scored.reduce((a, b) => (b.s > a.s ? b : a)).d : null;
  })();
  const bestDayLabel = bestDay ? dtf(tag, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(atUTC(bestDay.date)) : null;
  // Human-readable verdict chip: temperature band · dryness, from the day aggregates.
  const tempVerdict = avgMax == null ? null : avgMax >= 30 ? t("ev.vHot") : avgMax >= 22 ? t("ev.vWarm") : avgMax >= 14 ? t("ev.vMild") : avgMax >= 6 ? t("ev.vCool") : t("ev.vCold");
  const rainVerdict = avgRainProb == null ? null : avgRainProb >= 50 || (days.length > 0 && wetDays >= Math.ceil(days.length / 2)) ? t("ev.vWet") : avgRainProb >= 25 ? t("ev.vSome") : t("ev.vDry");
  const verdict = [tempVerdict, rainVerdict].filter(Boolean).join(" · ");
  // Data-driven packing list: always-true basics plus climate-conditional items.
  const packTips: Array<{ Icon: typeof Sun; text: string }> = [{ Icon: Shirt, text: t("okt.packLayers") }];
  if (avgMin != null && avgMin <= 9) packTips.push({ Icon: Thermometer, text: t("okt.packWarm") });
  if ((avgRainProb != null && avgRainProb >= 40) || (days.length > 0 && wetDays >= Math.ceil(days.length / 2))) packTips.push({ Icon: Umbrella, text: t("okt.packRain") });
  if (avgMax != null && avgMax >= 20) packTips.push({ Icon: Sun, text: t("okt.packSun") });
  packTips.push({ Icon: Footprints, text: t("okt.packShoes") });
  // Weekend vs. weekday split (only meaningful when the run spans both).
  const isWknd = (iso: string) => { const wd = atUTC(iso).getUTCDay(); return wd === 0 || wd === 6; };
  const splitAvg = (pred: (iso: string) => boolean) => {
    const set = days.filter((d) => pred(d.date));
    return { hi: dMean(set.map((d) => d.tempMax).filter((x): x is number => x != null)), rain: dMean(set.map((d) => d.rainProb).filter((x): x is number => x != null)), n: set.length };
  };
  const wknd = splitAvg(isWknd);
  const wday = splitAvg((iso) => !isWknd(iso));
  const showWx = wknd.n > 0 && wday.n > 0;

  // Session labels for a motorsport race weekend (Fri practice → Sat qualifying → Sun race),
  // so the day cards read like an F1 timetable. Only for a short motorsport run.
  const sessions: Record<string, string> = {};
  if (theme === "motorsport" && days.length >= 2 && days.length <= 4) {
    for (const d of days) {
      const wd = atUTC(d.date).getUTCDay();
      if (wd === 5) sessions[d.date] = t("ev.sessionPractice");
      else if (wd === 6) sessions[d.date] = t("ev.sessionQualifying");
      else if (wd === 0) sessions[d.date] = t("ev.sessionRace");
    }
  }

  const lead = interp(t("ev.datedLead"), { name: displayName, dates: datesLabel, city: lCity, country: lCountry }, code);
  // Genre-specific "why weather matters" line (music → jazz/classical/rock/electronic/folk),
  // inferred from the English name + blurb so two same-city events don't read identically.
  const mattersKey = mattersKeyFor(category, theme, name, blurb);
  const matters = interp(t(mattersKey), { name: displayName }, code);

  // Per-event UNIQUE prose (the differentiators beyond the templated sentences above): the
  // descriptive blurb + an optional venue/character/history context line. Already native for
  // this route's language — see lib/seo/event-copy for why the lookup is server-side.
  const { blurb: locBlurb, context: locContext } = copy;
  const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
  const blurbSentence = locBlurb ? `${cap(locBlurb.trim()).replace(/[.]$/, "")}.` : null;

  // Countdown / status badge: "Happening now" while running, else a day countdown.
  const badge =
    phase === "running"
      ? t("ev.runningNow")
      : daysUntil <= 0
        ? t("ev.startsToday")
        : daysUntil === 1
          ? t("ev.startsTomorrow")
          : interp(t("ev.countdown"), { days: fmtNum(daysUntil, tag) }, code);

  // Data-basis note: inside the window the numbers are a live forecast; outside it they are
  // climate normals, said plainly (the core freshness signal).
  const showLive = live != null || hosts.length > 0;
  const basisNote = showLive
    ? interp(t("ev.forecastNote"), { city: lCity }, code)
    : interp(t("ev.climateNote"), { city: lCity, days: fmtNum(Math.max(daysUntil, 0), tag) }, code);

  const faqs = [
    { q: interp(t("ev.faqQ1"), { name: displayName }, code), a: interp(t("ev.faqA1"), { name: displayName, city: lCity, country: lCountry, months: monthsLabel, dates: datesLabel, temp: tempStr, rain: rainStr }, code) },
    { q: interp(t("ev.faqQ2"), { name: displayName }, code), a: interp(t("ev.faqA2"), { name: displayName, city: lCity, country: lCountry, months: monthsLabel, dates: datesLabel }, code) },
  ];
  // Data-driven rain FAQ — unique numbers per event, so it's substance not boilerplate.
  if (days.length > 0 && avgRainProb != null) {
    faqs.push({ q: interp(t("ev.faqQ3"), { name: displayName }, code), a: interp(t("ev.faqA3"), { name: displayName, wet: fmtNum(wetDays, tag), total: fmtNum(days.length, tag), rainProb: fmtNum(round(avgRainProb), tag) }, code) });
  }

  return (
    <motion.div className="space-y-4 pb-6" variants={container} initial="hidden" animate="show">
      <motion.nav variants={item} className="text-xs text-ink-dim" aria-label={t("lbl.breadcrumb")}>
        <Link href="/" className="crumb-link">{t("ev.home")}</Link>
        <span className="mx-1.5">/</span>
        <Link href={localePath("/event-weather", code)} className="crumb-link">{t("evh.heading")}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{displayName}</span>
      </motion.nav>

      {/* Decorative animated hero — a themed scene (like Oktoberfest's Bavarian one) chosen
          from the event kind. Purely presentational (aria-hidden); stills under reduced-motion. */}
      <motion.div variants={item}><EventScene theme={theme} /></motion.div>

      <motion.header variants={item}>
        <div className="flex flex-wrap items-center gap-2">
          {/* Append the edition year unless the name already carries one (e.g. "FIFA World Cup 2026"). */}
          <h1 className="text-2xl font-semibold tracking-tight text-ink text-balance hyphens-auto break-words sm:text-3xl">{/\b\d{4}\b/.test(displayName) ? displayName : `${displayName} ${edition.year}`}</h1>
          {phase !== "running" && daysUntil >= 2 && (
            <EventCountdownRing days={daysUntil} dayLabel={fmtNum(daysUntil, tag)} ariaLabel={badge} />
          )}
          <span className="rounded-full bg-brand/15 px-2.5 py-1 text-[11px] font-semibold text-brand">{badge}</span>
        </div>
        {blurbSentence && <p className="mt-2 text-sm font-medium text-ink-soft">{blurbSentence}</p>}
        <p className="mt-2 text-sm text-ink-soft">{lead}</p>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">{matters}</p>
        {locContext && (
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">{locContext}</p>
        )}
        {!edition.exact && (
          <p className="mt-1 text-xs text-ink-dim">{interp(t("ev.approxDates"), { year: String(edition.year) }, code)}</p>
        )}
      </motion.header>

      {/* Single native in-article unit after the intro — the only ad on this event page. */}
      <motion.div variants={item}><AdInArticle /></motion.div>

      {/* Data-basis note: makes "forecast vs typical climate" explicit before any numbers. */}
      <motion.p variants={item} className="rounded-2xl bg-brand/5 px-4 py-3 text-xs leading-relaxed text-ink-soft ring-1 ring-brand/10">{basisNote}</motion.p>

      {live && (
        <motion.section variants={item} className="rounded-3xl glass p-5" aria-label={interp(t("ev.live"), { city: lCity }, code)}>
          <div className="flex items-end gap-4">
            <span className={hotCls("tnum text-6xl font-light leading-none text-ink", live.temp)} style={hotStyle(live.temp)}>{fmtTemp(live.temp, units, false, tag)}°</span>
            <div className="pb-1">
              <div className="text-lg font-medium text-ink">{localizedCondition(weatherCodeFromKind(live.kind), code)}</div>
              <div className="text-sm text-ink-soft">{lCity} · {interp(t("ev.feels"), { temp: fmtTemp(live.apparent, units, true, tag) }, code)}</div>
            </div>
          </div>
          <dl className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {([
              [t("ev.today"), numRange(fmtTemp(live.tempMin, units, false, tag), fmtTemp(live.tempMax, units, true, tag), tag)],
              [t("ev.rainChance"), fmtPercent(round(live.precipProb), tag)],
              [t("ev.wind"), `${fmtSpeed(live.windSpeed, units, tag)} ${speedUnit(units, tag)} ${compass(live.windDir, code)}`],
              [t("ev.uvIndex"), `${fmtNum(round(live.uv), tag)}`],
            ] as const).map(([k, v]) => (
              <div key={k} className="inset-surface rounded-2xl px-3 py-2.5">
                <dt className="text-[11px] font-medium text-ink-dim">{k}</dt>
                <dd className="tnum mt-1 text-sm font-medium text-ink">{v}</dd>
              </div>
            ))}
          </dl>
        </motion.section>
      )}

      {hosts.length > 0 && (
        <motion.section variants={item} className="rounded-3xl glass p-5" aria-labelledby="event-view-ev-hosts">
          <h2 id="event-view-ev-hosts" className="text-sm font-semibold text-ink">{t("ev.hosts")}</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {hosts.map((h) => (
              <div key={h.city} className="inset-surface flex items-center justify-between gap-3 rounded-2xl px-4 py-3">
                <div className="min-w-0">
                  {/* NO country code here, on purpose. A multi-venue event can span countries:
                      the 2026 World Cup lists Mexico City and Toronto under an event whose own
                      countryCode is US, Euro 2028 lists Dublin under GB, and World Cup 2030 lists
                      Lisbon and Casablanca under ES. Passing `countryCode` would SUPPRESS those
                      exonyms (EXONYM_CC binds Mexico City to MX). EventLoc carries no country of
                      its own, and all 17 host rows in events.ts are either unbound or bound to
                      their real country, so two arguments is the correct call today. Give EventLoc
                      a `cc` before adding a host whose name belongs to another country. */}
                  <div className="truncate text-sm font-medium text-ink">{localizedCity(h.city, code)}</div>
                  <div className="truncate text-xs text-ink-dim">{localizedCondition(weatherCodeFromKind(h.kind), code)} · {fmtNum(round(h.precip), tag)}%</div>
                </div>
                <span className={hotCls("tnum text-lg font-semibold text-ink", h.temp)} style={hotStyle(h.temp)}>{fmtTemp(h.temp, units, false, tag)}°</span>
              </div>
            ))}
          </div>
        </motion.section>
      )}

      {phase === "forecast" && !showLive && (
        <p className="text-sm text-ink-dim">{t("ev.unavailable")}</p>
      )}

      {/* "What weather to expect" — fest-wide averages + the best day to go. Only shown when a
          per-day series is available; reuses the localized okt.* labels. */}
      {days.length > 0 && avgMax != null && (
        <motion.section variants={item} className="rounded-3xl glass p-5" aria-labelledby="event-view-okt-expect-title">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="event-view-okt-expect-title" className="text-sm font-semibold text-ink">{t("okt.expectTitle")}</h2>
            {verdict && <span className="rounded-full bg-brand/15 px-2.5 py-1 text-[11px] font-semibold text-brand">{verdict}</span>}
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {([
              [Sun, t("okt.avgHigh"), avgMax != null ? fmtTemp(avgMax, units, true, tag) : "—"],
              [Moon, t("okt.avgLow"), avgMin != null ? fmtTemp(avgMin, units, true, tag) : "—"],
              [Droplets, t("okt.rainChance"), avgRainProb != null ? fmtPercent(round(avgRainProb), tag) : "—"],
              [Wind, t("okt.avgWind"), avgWind != null ? `${fmtSpeed(avgWind, units, tag)} ${speedUnit(units, tag)}` : "—"],
            ] as const).map(([Icon, k, v]) => (
              <div key={k} className="inset-surface rounded-2xl px-3 py-2.5">
                <dt className="flex items-center gap-1.5 text-[11px] font-medium text-ink-dim"><Icon className="size-3.5 text-brand" aria-hidden="true" />{k}</dt>
                <dd className="tnum mt-1 text-sm font-medium text-ink">{v}</dd>
              </div>
            ))}
          </dl>
          {bestDay && bestDayLabel && (
            <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl bg-brand/5 px-4 py-3 ring-1 ring-brand/10">
              <CalendarCheck className="size-4 text-brand" aria-hidden="true" />
              <span className="text-sm font-semibold text-brand">{t("okt.bestDay")}</span>
              <span className="text-sm text-ink">{bestDayLabel}</span>
              <span className="tnum text-sm text-ink-soft">· {bestDay.tempMax != null ? fmtTemp(bestDay.tempMax, units, true, tag) : "—"}{bestDay.rainProb != null ? ` · ${fmtPercent(round(bestDay.rainProb), tag)} ${t("okt.rainChance")}` : ""}</span>
            </div>
          )}
        </motion.section>
      )}

      {/* Typical weather for the event dates — climate normals for the host city. Always
          present, so the page has substance even months out (and framed as climate, not a
          forecast, by the note above). */}
      {(days.length > 0 || climate.length > 0) && (
        <motion.section variants={item} className="rounded-3xl glass p-5" aria-labelledby="event-view-ev-typical-dated">
          <h2 id="event-view-ev-typical-dated" className="text-sm font-semibold text-ink">{interp(t("ev.typicalDated"), { dates: datesLabel }, code)}</h2>
          <p className="mt-1 text-xs text-ink-dim">{interp(t("ev.typicalDatedSub"), { city: lCity, baseline: baseline ? ` · ${baseline}` : "" }, code)}</p>
          {days.length > 0 ? (
            // Day-by-day series for the whole edition (the Oktoberfest treatment, generalised).
            <div className="mt-3"><EventDaysGrid days={days} sessions={sessions} /></div>
          ) : (
            // Fallback when the per-day archive is unavailable: coarser month normals.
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
          )}
        </motion.section>
      )}

      {/* Packing guidance + weekend/weekday contrast — data-driven, all localized via okt.* */}
      {days.length > 0 && (
        <motion.section variants={item} className={showWx ? "grid gap-4 sm:grid-cols-2" : ""}>
          <div className="rounded-3xl glass p-5">
            <h2 className="text-sm font-semibold text-ink">{t("okt.packTitle")}</h2>
            <ul className="mt-3 space-y-2">
              {packTips.map((tip, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-ink-soft">
                  <tip.Icon className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
                  <span>{tip.text}</span>
                </li>
              ))}
            </ul>
          </div>
          {showWx && (
            <div className="rounded-3xl glass p-5">
              <h2 className="text-sm font-semibold text-ink">{t("okt.wxTitle")}</h2>
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                {([[t("okt.wxWeekend"), wknd] as const, [t("okt.wxWeekday"), wday] as const]).map(([lbl, s]) => (
                  <div key={lbl} className="inset-surface rounded-2xl px-4 py-3">
                    <div className="text-xs font-semibold text-ink">{lbl}</div>
                    <div className="mt-1.5 flex items-center gap-4 text-sm">
                      <Tip label={t("okt.avgHigh")} className="items-center gap-1.5 text-ink-soft"><Thermometer className="size-4 text-hot" aria-hidden="true" />{s.hi != null ? fmtTemp(s.hi, units, true, tag) : "—"}</Tip>
                      <Tip label={t("okt.rainChance")} className="items-center gap-1.5 text-ink-soft"><Droplets className="size-4 text-brand" aria-hidden="true" />{s.rain != null ? fmtPercent(round(s.rain), tag) : "—"}</Tip>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.section>
      )}

      <FaqList faqs={faqs} heading={t("ev.faqHeading")} />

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
