"use client";

import { Sunrise, Sunset } from "lucide-react";
import { useForecastData } from "@/lib/forecast-context";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { numRange } from "@/lib/i18n-punctuation";
import { useAirQuality } from "@/lib/hooks";
import {
  outdoorScore,
  recommendations,
  type CopilotContext,
  type Recommendation,
} from "@/lib/copilot-engine";
import { pollenReading } from "@/lib/copilot-i18n";
import { currentAirAvailable, currentPollenAvailable } from "@/lib/air-availability";
import { weatherInfo } from "@/lib/weather-codes";
import { nextHoursBrief } from "@/lib/next-hours-brief";
import { fmtZoned } from "@/lib/units";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";
import { Gauge } from "@/components/ui/Gauge";
import { CountUp } from "@/components/ui/CountUp";
import { Skeleton } from "@/components/ui/Skeleton";
import { ACCENTS } from "@/lib/colors";

const scoreHue = (s: number) => (s >= 75 ? ACCENTS.good : s >= 50 ? ACCENTS.mod : ACCENTS.bad);

/** The outdoor-conditions advice column: a score gauge + hourly suitability, an
 *  optional sunrise/sunset card, and severity-ordered clothing/activity/health/
 *  allergy groups. `showSun` lets a host that already shows sunrise/sunset (the
 *  dashboard) hide the duplicate while keeping the rest.
 *
 *  `pollenElsewhere` ist dieselbe Vereinbarung fuer den Pollen. Beide Flaechen zeigen die
 *  MESSUNG seit v1.35.55/65 in ihrer Luftkarte — serverseitig auf der Ortsseite, in der
 *  Tacho-Karte auf der Uebersicht. Diese Spalte wiederholte sie: an einem ruhigen Tag stand
 *  in ihrer Sammelkarte "Allergie & Pollen — Beifuss Pollen: Niedrig", also genau die Zahl
 *  von nebenan, nur ohne die Zahl.
 *
 *  Unterdrueckt wird deshalb NUR die ruhige Form (Schweregrad 0). Ab "maessig" bleibt die
 *  Gruppe: dann ist sie keine Wiederholung mehr, sondern eine nach oben sortierte Warnung mit
 *  eigener Farbe — dieselbe Arbeitsteilung wie zwischen der Warnkarte und dem Rat darunter.
 *  Was aufgegeben wird, ist die ausdrueckliche Entwarnung an pollenfreien Tagen; dieses Haus
 *  raeumt solche Karten sonst auch aus (§28, Niederschlagsmodul, UV-Karte). */
export function CopilotRecommendations({ showSun = true, pollenElsewhere = false }: { showSun?: boolean; pollenElsewhere?: boolean } = {}) {
  const { forecast } = useForecastData();
  const { place, units } = useLocation();
  const { t, code, tag } = useLocale();
  const { data: air } = useAirQuality(place.latitude, place.longitude);

  if (!forecast || forecast.example) {
    return <Skeleton className="h-[520px] rounded-3xl glass" />;
  }
  const ctx: CopilotContext = { place, forecast, air, units, lang: code };
  const recs = recommendations(ctx);
  const score = outdoorScore(ctx);
  const scoreColor = scoreHue(score);

  // Hourly outdoor-suitability + the best window today — a data-only strip
  // (numbers, colors, Intl-localized hours), so no new translation strings.
  const best = nextHoursBrief(forecast)?.window;
  // Location-local clocks, correct across the viewer's browser zone (fmtZoned).
  // Omitting hour12 lets Intl emit the locale's own spoken hour label so the bare
  // "19" reads clearly as a clock time — de "19 Uhr", fr "19 h", en "7 PM", etc.
  const fmtH = (iso: string) => fmtZoned(iso, tag, { hour: "2-digit", minute: "2-digit" }, forecast.timezone);
  const fmtClock = (iso: string) => fmtZoned(iso, tag, { hour: "numeric", minute: "2-digit" }, forecast.timezone);

  // Sun window today (sunrise → now → sunset) — data only.
  const day0 = forecast.daily[0];
  const sunUp = day0 ? new Date(day0.sunrise).getTime() : 0;
  const sunDown = day0 ? new Date(day0.sunset).getTime() : 0;
  const nowMs = new Date(forecast.current.time).getTime();
  const sunValid = day0 != null && sunDown > sunUp;
  const dayFrac = sunValid ? Math.max(0, Math.min(1, (nowMs - sunUp) / (sunDown - sunUp))) : 0;
  const daylightMin = sunValid ? Math.round((sunDown - sunUp) / 60000) : 0;

  // Severity per recommendation group → color accent + ordering (data only,
  // no new strings: the existing red/amber/green ramp + reordering).
  const cur = forecast.current;
  const wet = ["rain", "drizzle", "thunder"].includes(weatherInfo(cur.weatherCode).kind);
  const sevClothing =
    cur.apparentTemperature <= -5 || cur.apparentTemperature >= 35
      ? 2
      : cur.apparentTemperature <= 3 || cur.apparentTemperature >= 30 || wet
        ? 1
        : 0;
  const sevActivity = score < 40 ? 2 : score < 65 ? 1 : 0;
  let sevHealth = 0;
  if (cur.uvIndex >= 9 || cur.temperature >= 35 || cur.temperature <= -10) sevHealth = 2;
  else if (cur.uvIndex >= 6 || cur.temperature >= 32 || cur.temperature <= -5) sevHealth = 1;
  if (currentAirAvailable(air) && air.aqi > 150) sevHealth = 2;
  else if (currentAirAvailable(air) && air.aqi > 100) sevHealth = Math.max(sevHealth, 1);
  let sevAllergy = 0;
  if (air) {
    const grains = Object.values(air.pollen as Record<string, number | undefined>).map((v) => v ?? 0);
    const maxPollen = grains.length ? Math.max(...grains) : 0;
    sevAllergy = maxPollen > 50 ? 2 : maxPollen > 20 ? 1 : 0;
  }
  const sevColor = (s: number) => (s >= 2 ? ACCENTS.bad : s >= 1 ? ACCENTS.mod : ACCENTS.good);
  const groups = [
    { key: "clothing", title: t("cop.grpClothing"), recs: recs.clothing, sev: sevClothing },
    { key: "activity", title: t("cop.grpActivity"), recs: recs.activity, sev: sevActivity },
    { key: "health", title: t("cop.grpHealth"), recs: recs.health, sev: sevHealth },
    { key: "allergy", title: t("cop.grpAllergy"), recs: recs.allergy, sev: sevAllergy },
  ]
    // Siehe `pollenElsewhere` im Docblock. Zwei Bedingungen, und die zweite ist der Punkt:
    //   • nur die RUHIGE Form (Schweregrad 0) — ab "maessig" ist die Gruppe eine Warnung,
    //     keine Wiederholung, und bleibt;
    //   • nur wenn die Luftkarte den Wert WIRKLICH zeigt. `pollenReading` ist dieselbe
    //     Antwort, die dort ueber das Anzeigen entscheidet. Ohne diese zweite Bedingung
    //     verschwaende der Pollen an Tagen mit Bruchteilwerten von der ganzen Seite: die
    //     Luftkarte zeigt unter einem Korn nichts, und diese Zeile waere trotzdem weg
    //     (gemessen fuer Marburg am 27.09.2026: Graeser 0,2, Beifuss 0,3).
    .filter(
      (g) => !(g.key === "allergy" && pollenElsewhere && currentPollenAvailable(air) && g.sev === 0 && pollenReading(code, air?.pollen) !== null),
    )
    .sort((a, b) => b.sev - a.sev);
  // Groups with nothing to report. They keep their place in the card, not their own frame.
  const quiet = groups.filter((g) => g.sev === 0 && g.recs.length > 0);

  // The column lives in two very different places: the home dashboard's narrow sidebar
  // (~400 px) and the full width of a city page (~1100 px). One column in the wide one gave a
  // 1134 px card around a 130 px gauge and 1100 px advice rows — 818 px of mostly white space
  // (measured 11.09.2026). The grid now follows its OWN width (container query), not the
  // viewport: the sidebar stays one column, the city page gets two or three.
  return (
    <div className="@container">
    <div className="grid content-start gap-4 @2xl:grid-cols-2 @5xl:grid-cols-3">
      <GlassCard edge="breathe" edgeColor={scoreColor} className="group flex flex-col items-center">
        <CardLabel>{t("cop.outdoor")}</CardLabel>
        {/* Always-on radar sweep behind the score gauge — ambient motion (like radar)
            while the card is displayed, reduced-motion-safe. Scoped to THIS gauge. */}
        <div className="relative mt-2 inline-grid max-w-full place-items-center">
          <span className="gauge-radar" style={{ "--gauge-accent": scoreColor } as React.CSSProperties} aria-hidden="true" />
          <Gauge
            value={score}
            max={100}
            color={scoreColor}
            label={`${score}`}
            labelNode={<CountUp value={score} format={(n) => `${Math.round(n)}`} />}
            sublabel={t("cop.outOf100")}
            sublabelBelow
            name={t("cop.outdoor")}
            tip={{
              label: t("cop.outdoor"),
              value: `${score} / 100`,
              sub: score >= 75 ? t("cop.scoreGreat") : score >= 50 ? t("cop.scoreOkay") : t("cop.scorePoor"),
              accent: scoreColor,
            }}
          />
        </div>
        <p className="mt-1 text-center text-xs text-ink-dim">
          {score >= 75 ? t("cop.scoreGreat") : score >= 50 ? t("cop.scoreOkay") : t("cop.scorePoor")}
        </p>

        {/* KEIN Stundendiagramm mehr. Es lag als 72 px hohes Balkenfeld unter der Anzeige,
            mit einer orangen Temperaturkurve DARUEBER, einem gruenen Band fuer das beste
            Fenster, einem Jetzt-Strich und einer zweizeiligen Legende, die erklaerte, welche
            Farbe was bedeutet. Wer die Stunden lesen will, hat die Stundenprognose in der
            Hauptspalte — mit Uhrzeit, Grad und Symbol statt zweier Kurven, die man abtasten
            muss. Was das Diagramm als EINZIGES wirklich sagte, steht jetzt als Zeile darunter:
            wann es heute am besten ist. */}
        {best && (
          <p data-best-weather-window className="mt-2 text-center text-xs text-ink-dim">
            {t("nav.bestWeather")} · <bdi dir="ltr" className="tnum">{numRange(fmtH(best.start), fmtH(best.end), tag)}</bdi>
          </p>
        )}
      </GlassCard>

      {showSun && sunValid && day0 && (
        <GlassCard edge="ring">
          <CardLabel>{t("m.sunrise")} &amp; {t("m.sunset")}</CardLabel>
          <div
            className="relative mt-4 h-2 rounded-full"
            style={{ background: `linear-gradient(90deg,#1b2440,${ACCENTS.warn} 25%,${ACCENTS.mod} 50%,${ACCENTS.warn} 75%,#1b2440)` }}
          >
            {cur.isDay && dayFrac > 0 && dayFrac < 1 && (
              <div
                className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-bg bg-mod"
                style={{ left: `${dayFrac * 100}%`, boxShadow: "0 0 8px rgba(255,210,76,0.9)" }}
              />
            )}
          </div>
          <div className="mt-3 flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5">
              <Sunrise className="size-4 text-warn" />
              <div>
                <div className="font-medium tnum text-ink">{fmtClock(day0.sunrise)}</div>
                <div className="text-ink-dim">{t("m.sunrise")}</div>
              </div>
            </div>
            <div className="text-center">
              <div className="font-medium tnum text-ink-soft">
                {Math.floor(daylightMin / 60)}h {String(daylightMin % 60).padStart(2, "0")}m
              </div>
              <div className="text-ink-dim">{t("m.daylight")}</div>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="text-end">
                <div className="font-medium tnum text-ink">{fmtClock(day0.sunset)}</div>
                <div className="text-ink-dim">{t("m.sunset")}</div>
              </div>
              <Sunset className="size-4 text-hot" />
            </div>
          </div>
        </GlassCard>
      )}

      {groups.filter((g) => g.sev > 0).map((g) => (
        <RecGroup key={g.key} title={g.title} recs={g.recs} accent={sevColor(g.sev)} />
      ))}
      {/* Measured on /de on 04.09.2026: on a calm day ALL FOUR groups sit at severity 0, and
          each still rendered a full card — "Gesundheit & Sicherheit / Keine Gesundheitswarnungen"
          and an allergy card whose two rows both read "Niedrig · ≈ 0/m³". Together with the
          all-clear alerts card that was 363 px of the sidebar's most valuable space saying
          nothing is happening, above the fold, on the most common kind of day.
          Quiet groups now share ONE card, one line each: the group's own name and the headline
          of its first recommendation. Nothing is hidden — the same words, without four frames
          around them — and no new string was invented for it. */}
      {quiet.length > 0 && <QuietGroups groups={quiet} accent={quiet.some(g => g.recs.some(r => r.status === "unknown")) ? ACCENTS.info : ACCENTS.good} spanClass={quietSpan(1 + (showSun && sunValid && day0 ? 1 : 0) + groups.filter((g) => g.sev > 0).length)} />}
    </div>
    </div>
  );
}

/**
 * The quiet half of the advice, in one card.
 *
 * One row per group: its icon, its name, and the headline of its first recommendation — the
 * detail line is dropped because at severity 0 it only restates the headline ("Keine besonderen
 * UV-, Hitze-, Kälte- oder Luftprobleme" under "Keine Gesundheitswarnungen"). Four cards of
 * roughly 140 px become one of roughly 130 px.
 */
// Literal class strings so Tailwind emits them (it cannot see classes built at runtime).
const SPAN2: Record<number, string> = { 1: "@2xl:col-span-1", 2: "@2xl:col-span-2" };
const SPAN3: Record<number, string> = { 1: "@5xl:col-span-1", 2: "@5xl:col-span-2", 3: "@5xl:col-span-3" };
/** Columns the quiet card needs to fill the rest of its row, given the cards before it. */
function quietSpan(before: number): string {
  const s2 = before % 2 === 0 ? 2 : 1;
  const s3 = before % 3 === 0 ? 3 : 3 - (before % 3);
  return `${SPAN2[s2]} ${SPAN3[s3]}`;
}

function QuietGroups({ groups, accent, spanClass = "" }: { groups: Array<{ key: string; title: string; recs: Recommendation[] }>; accent?: string; spanClass?: string }) {
  const { t } = useLocale();
  // In the multi-column container (city page) this card fills the REST of its row — a fixed
  // full-row span left the gauge alone in a third on a calm day (no advice groups at all) and
  // the quiet card below it (11.09.2026); a fixed single column truncated its own lines.
  return (
    <GlassCard edge="breathe" edgeColor={accent} className={`group ${spanClass}`}>
      {/* Die einzige Karte ohne Ueberschrift — auf der Uebersicht stand sie als namenloser
          Kasten zwischen "Bedingungen im Freien" und "Umgebung" (21.09.2026). Der Name der
          Rubrik ist der des Copiloten, aus dem sie kommt: ein vorhandener, in allen Sprachen
          gepruefter Schluessel, kein neuer Text. */}
      <CardLabel>{t("nav.copilot")}</CardLabel>
      <div className="mt-3 flex flex-col gap-1.5">
        {groups.map((g) => (
          // One running line: the group name as a kicker, then the advice, wrapping under itself.
          // The advice used to be `truncate`d behind a shrink-0 title, so on a phone the part worth
          // reading was the part cut off ("GESUNDHEIT & SICHERHEIT Keine Gesundheitswarn…").
          <div key={g.key} className="flex items-baseline gap-2">
            <span className="text-sm leading-none">{g.recs[0].icon}</span>
            <p className="min-w-0 text-xs leading-snug text-ink-soft">
              <span className="me-1.5 font-semibold text-ink">{g.title}</span>
              {g.recs[0].title}
            </p>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}

function RecGroup({ title, recs, accent }: { title: string; recs: Recommendation[]; accent?: string }) {
  return (
    <GlassCard edge="breathe" edgeColor={accent} className="group">
      <div className="flex items-center gap-2">
        {accent && <span className="h-3.5 w-1 rounded-full" style={{ background: accent }} />}
        <CardLabel>{title}</CardLabel>
      </div>
      <div className="mt-3 flex flex-col gap-2">
        {recs.map((r, i) => (
          <div key={i} className="inset-surface flex items-start gap-2.5 rounded-xl p-2.5">
            <span className="text-lg leading-none">{r.icon}</span>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-ink">{r.title}</div>
              <div className="text-xs leading-snug text-ink-dim">{r.detail}</div>
            </div>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}
