"use client";

import { useEffect, useState } from "react";
import { animate, m as motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { ArrowDown, ArrowUp, Droplets, Eye, Gauge as GaugeIcon, Minus, Sunrise as SunriseIcon, Sunset as SunsetIcon, TrendingDown, TrendingUp, Wind } from "lucide-react";
import { useForecastData } from "@/lib/forecast-context";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { useAirQuality } from "@/lib/hooks";
import { aqiBand, clockMinutes, compass, compassRose, dewPoint, fmtDurationMinutes, fmtNum, fmtPercent, fmtSpeed, fmtTemp, fmtZoned, minutesOfDayInZone, speedUnit, toDistance } from "@/lib/units";
import { EAQI_SKALA_MAX, US_AQI_SKALA_MAX, aqiStandardFor, aqiStandardLabel, eaqiLevel } from "@/lib/weather/aqi-standard";
import { AQ_COLORS, aqLevelLabel } from "@/lib/seo/fact-levels";
import { weatherKind } from "@/lib/weather-codes";
import { Gauge } from "@/components/ui/Gauge";
import { CountUp } from "@/components/ui/CountUp";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";
import { Tip } from "@/components/ui/chart-tooltip";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/ErrorState";
import { StaleBadge } from "@/components/ui/StaleBadge";
import { ACCENTS, tint } from "@/lib/colors";
import { pollenReading } from "@/lib/copilot-i18n";
import { svgCoord } from "@/lib/svg-coord";
import { reviewCopy } from "@/lib/review-copy";

/* ------------------------------ Air quality ------------------------------ */
export function AirQualityCard() {
  const { place } = useLocation();
  const { t, code, tag } = useLocale();
  const { data, loading, error, retry, stale } = useAirQuality(place.latitude, place.longitude);

  // Prefer live data; on a hard failure fall back to the last-known-good reading
  // for this place (stale-while-error) so the card still shows something.
  const air = data ?? stale?.air ?? null;
  const copy = reviewCopy(code);
  const checkedAt = air?.provenance?.checkedAt ? Date.parse(air.provenance.checkedAt) : stale?.ts;

  // Still loading and nothing cached → skeleton. But once the fetch has HARD-
  // FAILED with no usable data, don't sit on the skeleton forever — surface the
  // shared recoverable ErrorState with the hook's retry (mirrors how the rest of
  // the dashboard consumes ErrorState).
  if (!air) {
    if (error && !loading) {
      return <ErrorState onRetry={retry} message={copy.airUnknown} examplePlace={place} />;
    }
    return <Skeleton className="h-[230px] rounded-3xl glass" />;
  }
  /**
   * WELCHER INDEX GILT HIER.
   *
   * Hier stand fest "US AQI" — weltweit, auch in Deutschland, wo der europaeische Index der
   * amtliche ist. Wer daneben die Zahl des Umweltbundesamts kennt, haelt eine der beiden fuer
   * falsch; beide stimmen, es sind verschiedene Skalen.
   *
   * Der Ort entscheidet, NICHT die Verfuegbarkeit des Wertes: Open-Meteo liefert
   * `european_aqi` weltweit (Tokio 77, New York 23), ein "zeig ihn, wenn er da ist" waere
   * also derselbe Fehler mit umgekehrtem Vorzeichen.
   *
   * Der Rueckfall ist EHRLICH: liegt im EAQI-Gebiet kein europaeischer Wert vor — der
   * WEATHERVIO-Backendpfad fuehrt ihn nicht —, steht wieder der US-Index da, mit seinem
   * eigenen Etikett. Lieber die andere Skala richtig benannt als die richtige Skala geraten.
   */
  const standard = aqiStandardFor(place.countryCode);
  const zeigeEu = standard === "eaqi" && air.euAqi != null;
  const wert = zeigeEu ? (air.euAqi as number) : air.aqi;
  if (!Number.isFinite(wert) || wert < 0 || air.availability?.aqi === false) {
    return <ErrorState onRetry={retry} message={copy.airUnknown} className="h-[230px]" />;
  }
  const band = zeigeEu
    ? { color: AQ_COLORS[eaqiLevel(air.euAqi as number)], label: aqLevelLabel(code, eaqiLevel(air.euAqi as number)) }
    : aqiBand(air.aqi, code);
  // Dieselbe Auswahl und dieselben Schwellen wie die Allergie-Zeile des Copiloten und die
  // Ortsseite — pollenHeadline traegt sie in 34 Sprachen. Ein zweiter Rechenweg waere eine
  // zweite Wahrheit ueber dieselbe Zahl.
  const pollen = pollenReading(code, air.pollen);
  return (
    <GlassCard edge="breathe" edgeColor={band.color} className="group flex flex-col items-center">
      <CardLabel>{t("m.airQuality")} · {aqiStandardLabel(zeigeEu ? "eaqi" : "us")}</CardLabel>
      {(stale || air.provenance?.status === "stale") && <p role="status" className="mt-2 text-center text-sm text-ink-soft">
        {copy.unavailable}
        {checkedAt != null && Number.isFinite(checkedAt) && <StaleBadge ts={checkedAt} />}
      </p>}
      <div className="mt-2">
        <Gauge
          value={wert}
          max={zeigeEu ? EAQI_SKALA_MAX : US_AQI_SKALA_MAX}
          color={band.color}
          label={fmtNum(Math.round(wert), tag)}
          labelNode={<CountUp value={wert} format={(n) => fmtNum(Math.round(n), tag)} />}
          sublabel={band.label}
          sublabelBelow
          name={t("m.airQuality")}
        />
      </div>
      {/* POLLEN ALS VIERTER MESSWERT — die Karte hiess "Luftqualitaet" und war die duennste
          der Uebersicht: 249 px fuer 52 Zeichen (gemessen 27.09.2026 bei 390 px). Der
          Pollenwert liegt in DERSELBEN Antwort wie PM2.5, PM10 und Ozon und wurde weggeworfen.

          Er steht hier in der Grammatik seiner drei Nachbarn: Zahl oben, Bezeichnung darunter,
          ohne Bandwort — PM2.5 hat auch keines, das Band traegt in dieser Karte allein der
          Tacho. Die Zahl ist nach Staerke eingefaerbt; das ist ein ZUSATZ zur Zahl, nicht ihr
          einziger Traeger, also kein Verstoss gegen 1.4.1.

          Nur ueber null: stehen alle sechs Arten auf null, ist die staerkste davon trotzdem
          eine, und "Ambrosia 0" liest sich, als waere ausgerechnet Ambrosia das Thema.
          Dieselbe Regel wie auf der Ortsseite. */}
      <div className="mt-2 flex w-full justify-around text-center text-xs text-ink-dim">
        <div><div className="tnum font-semibold text-ink-soft">{Number.isFinite(air.pm25) ? fmtNum(Math.round(air.pm25), tag) : "—"}</div>PM2.5</div>
        <div><div className="tnum font-semibold text-ink-soft">{Number.isFinite(air.pm10) ? fmtNum(Math.round(air.pm10), tag) : "—"}</div>PM10</div>
        <div><div className="tnum font-semibold text-ink-soft">{Number.isFinite(air.ozone) ? fmtNum(Math.round(air.ozone), tag) : "—"}</div>O₃</div>
        {pollen && (
          <div className="min-w-0">
            <div className="tnum font-semibold" style={{ color: AQ_COLORS[pollen.severity] }}>{fmtNum(pollen.value, tag)}</div>
            <div className="truncate" title={`${pollen.name} · ${pollen.level}`}>{pollen.name}</div>
          </div>
        )}
      </div>
    </GlassCard>
  );
}

/* ---------------------------------- UV ----------------------------------- */
// KEINE UvCard MEHR. Sie stand zuletzt nur noch auf der Stadtseite und zeigte dort dasselbe
// wie auf der Uebersicht: eine ganze Karte mit Zifferblatt, Bandfarbe und Schutzhinweis, um an
// den meisten Tagen zu sagen, dass nichts zu tun ist ("UV-Index 1 · Niedrig · Geringes Risiko").
//
// Der Wert ist nicht verschwunden, nur bedingt geworden: die Faktenkacheln der Stadtseite fuehren
// ihn server-gerendert (also auch fuer einen Crawler), TodayInsights nennt den Tageshoechstwert ab
// Index 3 — dann, wenn er eine Entscheidung beeinflusst —, und /uv-index ist die volle Ansicht.
//
// uvBand bleibt in lib/weather/uv-scale und hat dort weiter Aufrufer (SunPanel, BeachView); nur
// diese Karte hatte am Ende keinen mehr.

/* ----------------------------- Sunrise / set ----------------------------- */
/* ---- Sun/Moon arc weather visuals (always animated, weather + day/night aware) ---- */

/** A properly modelled sun: a soft breathing corona, a ring of slowly rotating
 *  rays, and a warm gradient core with a bright specular highlight. Sits at the
 *  live arc position (cx, cy). Fully reduced-motion safe (static rays + core). */
function Sun({ cx, cy, reduce }: { cx: number; cy: number; reduce: boolean }) {
  const rays = Array.from({ length: 12 });
  return (
    <motion.g
      initial={reduce ? false : { opacity: 0, scale: 0.55 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
      style={{ transformOrigin: `${cx}px ${cy}px` }}
    >
      {/* Soft corona — breathes in/out to keep the sun alive at a steady position. Breathes via
          `scale` about its own centre, NOT by animating the `r` attribute: motion wrote r="undefined"
          while the animation target switched, a console error on every desktop dashboard. */}
      <motion.circle
        cx={cx}
        cy={cy}
        r={10}
        fill="url(#sunCorona)"
        style={{ transformBox: "fill-box", transformOrigin: "center" }}
        animate={reduce ? undefined : { scale: [0.9, 1.25, 0.9], opacity: [0.7, 0.32, 0.7] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
      />
      {/* Ray crown — slowly rotates around the core (about the sun's own centre). */}
      <motion.g
        style={{ transformOrigin: `${cx}px ${cy}px` }}
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ duration: 44, repeat: Infinity, ease: "linear" }}
      >
        {rays.map((_, i) => {
          const a = (i * 30) * (Math.PI / 180);
          const inner = 5.6;
          const outer = 8.6;
          return (
            <line
              key={i}
              x1={svgCoord(cx + inner * Math.cos(a))}
              y1={svgCoord(cy + inner * Math.sin(a))}
              x2={svgCoord(cx + outer * Math.cos(a))}
              y2={svgCoord(cy + outer * Math.sin(a))}
              stroke="#ffd27a"
              strokeWidth={1.05}
              strokeLinecap="round"
              opacity={0.85}
            />
          );
        })}
      </motion.g>
      {/* Warm core with a bright off-centre highlight for a 3D, luminous read. */}
      <circle cx={cx} cy={cy} r={4.3} fill="url(#sunCore)" style={{ filter: "drop-shadow(0 0 5px rgba(255,190,70,0.9))" }} />
      <circle cx={cx - 1.2} cy={cy - 1.3} r={1.3} fill="rgba(255,252,235,0.9)" />
    </motion.g>
  );
}

function MoonMarker({ reduce }: { reduce: boolean }) {
  const cx = 40;
  const cy = 20;
  return (
    <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}>
      {/* Halo pulse via `scale` (6.5 → 9 = ×1.385), for the same reason as the sun's corona. */}
      <motion.circle
        cx={cx}
        cy={cy}
        r={6.5}
        fill="rgba(180,200,255,0.16)"
        style={{ transformBox: "fill-box", transformOrigin: "center" }}
        animate={reduce ? undefined : { scale: [1, 1.385, 1], opacity: [0.5, 0.14, 0.5] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.g animate={reduce ? undefined : { y: [0, -1.4, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}>
        <circle cx={cx} cy={cy} r="3.8" fill="#cfd8ff" style={{ filter: "drop-shadow(0 0 5px rgba(180,200,255,0.85))" }} />
      </motion.g>
    </motion.g>
  );
}

const STAR_POS: Array<[number, number]> = [[18, 16], [30, 9], [55, 7], [64, 14], [78, 21], [86, 32]];
function Stars({ reduce }: { reduce: boolean }) {
  return (
    <>
      {STAR_POS.map(([x, y], i) => (
        <motion.circle
          key={i}
          cx={x}
          cy={y}
          r={0.8}
          fill="#dfe6ff"
          animate={reduce ? undefined : { opacity: [0.2, 0.9, 0.2] }}
          transition={{ duration: 2 + (i % 3), repeat: Infinity, delay: i * 0.4, ease: "easeInOut" }}
        />
      ))}
    </>
  );
}

/** A puffy cumulus: overlapping lobes on a flat base, filled with a top-lit
 *  gradient (brighter crown → cooler underside) plus a soft highlight, so it
 *  reads as a real, softly shaded cloud rather than a flat blob. */
function Cloud({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g fill="url(#cloudBody)">
        <ellipse cx="0" cy="2.4" rx="9.6" ry="3.6" />
        <circle cx="-4.4" cy="0.4" r="3.7" />
        <circle cx="0.4" cy="-1.9" r="4.7" />
        <circle cx="4.8" cy="0.2" r="4" />
      </g>
      {/* top-lit highlight on the crown */}
      <circle cx="0.2" cy="-2.8" r="2.1" fill="rgba(255,255,255,0.4)" />
    </g>
  );
}

const DROP_POS: Array<[number, number]> = [[36, 27], [43, 29], [50, 28], [58, 30], [65, 28]];
function Precip({ wet, reduce }: { wet: boolean; reduce: boolean }) {
  return (
    <>
      {DROP_POS.map(([x, y], i) => (
        <motion.circle
          key={i}
          cx={x}
          cy={y}
          r={wet ? 0.7 : 1}
          fill={wet ? "rgba(120,170,255,0.95)" : "rgba(232,242,255,0.95)"}
          animate={reduce ? undefined : { y: [0, 16], opacity: [0, 1, 0] }}
          transition={{ duration: 1.2 + (i % 3) * 0.25, repeat: Infinity, delay: i * 0.22, ease: "linear" }}
        />
      ))}
    </>
  );
}

/** Drifting cloud cover whose DENSITY tracks the real cloud-cover %: a light
 *  scattering at ~partly-cloudy, a third fuller bank once it's overcast. Adds
 *  falling rain/snow when the sky is wet. */
function CloudLayer({ wet, snowy, cover, reduce }: { wet: boolean; snowy: boolean; cover: number; reduce: boolean }) {
  const dense = cover >= 65;
  return (
    <>
      <motion.g
        opacity={dense ? 0.97 : 0.85}
        animate={reduce ? undefined : { x: [0, 6, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
      >
        <Cloud x={40} y={18} scale={1} />
      </motion.g>
      <motion.g
        opacity={dense ? 0.82 : 0.58}
        animate={reduce ? undefined : { x: [0, -5, 0] }}
        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
      >
        <Cloud x={67} y={24} scale={0.72} />
      </motion.g>
      {/* A third, lower bank only appears once the sky is genuinely overcast. */}
      {dense && (
        <motion.g
          opacity={0.72}
          animate={reduce ? undefined : { x: [0, 4, 0] }}
          transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }}
        >
          <Cloud x={22} y={27} scale={0.62} />
        </motion.g>
      )}
      {(wet || snowy) && <Precip wet={wet} reduce={reduce} />}
    </>
  );
}

export function SunriseSunsetCard() {
  const { forecast, loading } = useForecastData();
  const { t, tag } = useLocale();
  const reduce = useReducedMotion() ?? false;
  // Read the wall clock only on the client, after mount, so SSR and the first
  // client render emit identical markup (no hydration mismatch). `null` is the
  // neutral server / pre-hydration state; refresh the live position each minute.
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const first = requestAnimationFrame(() => setNow(Date.now()));
    const id = setInterval(() => setNow(Date.now()), 60_000);
    return () => {
      cancelAnimationFrame(first);
      clearInterval(id);
    };
  }, []);
  if (loading || !forecast) {
    return <Skeleton className="h-[230px] rounded-3xl glass" />;
  }
  const today = forecast.daily[0];
  // Sunrise/sunset are LOCAL wall-clocks (naive-local for Open-Meteo). Work in
  // minutes-of-day IN THE LOCATION ZONE so the arc position + the day/night scene
  // match local reality regardless of the VIEWER's browser timezone. (The old
  // epoch subtraction parsed naive strings in the browser zone and mis-placed the
  // sun — e.g. a near-night sun at the location's local noon when viewed cross-zone.)
  // Some fallback providers (e.g. MET Norway compact) omit sunrise/sunset; the
  // null guards keep the card showing "—" instead of NaN.
  const riseMin = clockMinutes(today.sunrise);
  const setMin = clockMinutes(today.sunset);
  const nowMin = now == null ? null : minutesOfDayInZone(now, forecast.timezone);
  const sunValid = riseMin != null && setMin != null && setMin > riseMin;
  const frac = !sunValid || nowMin == null ? 0 : Math.max(0, Math.min(1, (nowMin - riseMin) / (setMin - riseMin)));
  const isUp = sunValid && nowMin != null && frac > 0 && frac < 1;

  const fmt = (iso: string) => fmtZoned(iso, tag, { hour: "numeric", minute: "2-digit" }, forecast.timezone) || "—";
  const lengthMin = sunValid ? setMin - riseMin : NaN;

  // Sun position along the daylight arc (frac = elapsed daylight).
  const angle = Math.PI * (1 - frac);
  const cx = svgCoord(50 + 42 * Math.cos(angle));
  const cy = svgCoord(56 - 42 * Math.sin(angle));

  // The current weather drives the scene: clear → bright sun, overcast → muted +
  // drifting clouds, rain/snow → clouds + falling precip; at night → moon + stars.
  // All of it animates continuously (respecting prefers-reduced-motion).
  const kind = weatherKind(forecast.current.weatherCode);
  const wet = kind === "rain" || kind === "drizzle" || kind === "thunder";
  const snowy = kind === "snow";
  // Clouds appear whenever the sky ACTUALLY carries them (live cloud-cover %),
  // not just for "cloudy" weather codes — so a partly-clouded clear day still
  // shows a puff or two. Density (a third bank) kicks in once it's overcast.
  const cover = Number.isFinite(forecast.current.cloudCover) ? forecast.current.cloudCover : 0;
  const showClouds = cover >= 25 || wet || snowy || kind === "fog";
  const cloudy = showClouds;
  const skyGlow = !isUp
    ? "rgba(110,140,230,0.22)" // night — cool blue
    : cloudy
      ? "rgba(170,188,214,0.22)" // overcast day — muted
      : "rgba(255,184,84,0.32)"; // clear day — warm

  // Countdown to the NEXT solar event, rendered as an order-safe stacked
  // value + label (works in every language regardless of word order): before
  // sunrise → until sunrise; during the day → until sunset; after sunset →
  // until tomorrow's sunrise (from the next daily row, when available).
  let cdValue: string | null = null;
  let cdLabel = "";
  if (sunValid && nowMin != null) {
    let mins: number | null = null;
    if (nowMin < riseMin!) {
      mins = riseMin! - nowMin;
      cdLabel = t("m.untilSunrise");
    } else if (nowMin < setMin!) {
      mins = setMin! - nowMin;
      cdLabel = t("m.untilSunset");
    } else {
      const tmrRise = clockMinutes(forecast.daily[1]?.sunrise);
      if (tmrRise != null) {
        mins = 1440 - nowMin + tmrRise;
        cdLabel = t("m.untilSunrise");
      }
    }
    if (mins != null && mins >= 0) {
      cdValue = fmtDurationMinutes(mins, tag);
    }
  }

  return (
    <GlassCard edge="breathe" className="group">
      <CardLabel>{t("m.sunrise")} &amp; {t("m.sunset")}</CardLabel>
      {/* Cap the arc width (and centre it) so on a wide, full-bleed card the
          semicircle can't balloon to a huge height that crowds the countdown
          against the footer — it stays a tasteful, consistent size everywhere. */}
      <div className="relative mx-auto mt-3 max-w-[440px]">
        <svg viewBox="0 0 100 62" className="w-full overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id="sunArc" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={ACCENTS.warn} />
              <stop offset="50%" stopColor={ACCENTS.mod} />
              <stop offset="100%" stopColor={ACCENTS.warn} />
            </linearGradient>
            <linearGradient id="sunSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={skyGlow} />
              <stop offset="100%" stopColor="rgba(0,0,0,0)" />
            </linearGradient>
            {/* Warm sun core + soft corona + top-lit cloud body. */}
            <radialGradient id="sunCore" cx="42%" cy="38%" r="70%">
              <stop offset="0%" stopColor="#fff6d8" />
              <stop offset="45%" stopColor="#ffd24c" />
              <stop offset="100%" stopColor="#ff9f43" />
            </radialGradient>
            <radialGradient id="sunCorona">
              <stop offset="0%" stopColor="rgba(255,210,110,0.6)" />
              <stop offset="100%" stopColor="rgba(255,190,70,0)" />
            </radialGradient>
            <linearGradient id="cloudBody" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(228,236,250,0.96)" />
              <stop offset="100%" stopColor="rgba(176,192,222,0.82)" />
            </linearGradient>
          </defs>
          {/* sky glow beneath the arc — color follows day/night + weather */}
          <motion.path d="M8,56 A42,42 0 0 1 92,56 Z" fill="url(#sunSky)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.1, ease: "easeOut" }} />
          {/* night sky stars (clear or between clouds) */}
          {!isUp && <Stars reduce={reduce} />}
          {/* dotted full track */}
          <path d="M8,56 A42,42 0 0 1 92,56" fill="none" stroke="var(--color-border-strong)" strokeWidth="1.5" strokeDasharray="2 3" />
          {/* progress arc — elapsed daylight */}
          <motion.path
            d="M8,56 A42,42 0 0 1 92,56"
            fill="none"
            stroke="url(#sunArc)"
            strokeWidth="2.4"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            initial={{ strokeDashoffset: 1 }}
            animate={{ strokeDashoffset: 1 - frac }}
            transition={{ duration: 1.3, ease: [0.2, 0.8, 0.2, 1] }}
          />
          <line x1="8" y1="56" x2="92" y2="56" stroke="var(--color-border-strong)" strokeWidth="1" />
          {/* sun by day, moon by night — always gently animated */}
          {isUp ? <Sun cx={cx} cy={cy} reduce={reduce} /> : <MoonMarker reduce={reduce} />}
          {/* weather overlay: clouds (density by live cover) + rain/snow, drawn
              last so they drift IN FRONT of the sun/moon for a realistic sky */}
          {showClouds && <CloudLayer wet={wet} snowy={snowy} cover={cover} reduce={reduce} />}
        </svg>
        {/* Countdown to the next solar event, centred in the arc's open interior
            (well clear of the sun on the rim and the footer below). */}
        {cdValue && (
          <div className="pointer-events-none absolute inset-x-0 top-[52%] flex -translate-y-1/2 flex-col items-center gap-0.5 text-center">
            <div className="tnum text-lg font-bold leading-none text-ink">{cdValue}</div>
            <div className="max-w-[92%] text-xs leading-tight font-medium text-ink-dim">{cdLabel}</div>
          </div>
        )}
      </div>
      {/* Sunrise / daylight / sunset in one row. The long German labels
          ("Sonnenuntergang") get min-w-0 + truncate so they can never spill past
          the card edge on the narrowest phones (~320px); tighter gaps + an 11px
          label keep both words whole in practice. */}
      <div className="mt-1 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <SunriseIcon className="size-4 shrink-0 text-warn" />
          <div className="min-w-0">
            <div className="tnum text-sm font-medium text-ink">{fmt(today.sunrise)}</div>
            <div className="text-xs leading-snug text-ink-soft hyphens-auto [overflow-wrap:anywhere]">{t("m.sunrise")}</div>
          </div>
        </div>
        <div className="shrink-0 text-center text-xs text-ink-dim">
          <div className="tnum font-medium text-ink-soft">{fmtDurationMinutes(lengthMin, tag)}</div>
          {t("m.daylight")}
        </div>
        <div className="flex min-w-0 items-center justify-end gap-1.5">
          <div className="min-w-0 text-end">
            <div className="tnum text-sm font-medium text-ink">{fmt(today.sunset)}</div>
            <div className="text-xs leading-snug text-ink-soft hyphens-auto [overflow-wrap:anywhere]">{t("m.sunset")}</div>
          </div>
          <SunsetIcon className="size-4 shrink-0 text-hot" />
        </div>
      </div>
    </GlassCard>
  );
}

/* --------------------------------- Wind ---------------------------------- */

/** Wind speed (km/h, the canonical store unit) → Beaufort-ish accent colour:
 *  calm blue → teal → amber → orange → red. Drives the needle, streaks, ring AND the
 *  centred speed number. Uses the theme-aware ACCENTS tokens (not fixed bright hex) so the
 *  number/needle stay legible on the light hub too — a fixed bright teal on the near-white
 *  light hub was ~1.7:1; the token darkens to a readable tone in the light theme. */
function windColor(kmh: number): string {
  if (kmh < 5) return ACCENTS.cold; // calm
  if (kmh < 20) return ACCENTS.teal; // light breeze
  if (kmh < 40) return ACCENTS.mod; // fresh
  if (kmh < 62) return ACCENTS.warn; // strong
  return ACCENTS.bad; // gale
}

/**
 * Animated wind compass. The needle SPRINGS to the bearing the wind blows FROM
 * (and re-settles when it changes); short streaks DRIFT across the dial along the
 * flow direction at a cadence scaled to the wind speed (so the dial visibly moves
 * faster in stronger wind); a soft ring PULSES when gusts exceed the mean; and a
 * glow marks the rim the wind comes from. Everything is speed-coloured and fully
 * gated on prefers-reduced-motion (static needle + dial, no drift/pulse).
 */
function WindCompass({ direction, speedKmh, color, lang }: { direction: number; speedKmh: number; color: string; lang?: string }) {
  const rose = compassRose(lang);
  // Needle bearing as a spring-animated motion value bound to the SVG rotate()
  // attribute (rotate(angle 60 60) is reliable about the dial centre in every
  // browser, unlike CSS transform-origin on an SVG group).
  const dirMV = useMotionValue(direction);
  useEffect(() => {
    const controls = animate(dirMV, direction, { type: "spring", stiffness: 55, damping: 13 });
    return () => controls.stop();
  }, [direction, dirMV]);
  // Continuous micro-sway: real wind is never perfectly steady, so the needle
  // breathes a few degrees either side of the bearing (wider + a touch quicker in
  // stronger wind), keeping the dial alive even at a constant reading. The sprung
  // bearing + the sway are summed onto one rotate(). Gated on reduced-motion.
  // #6.1: continuous needle micro-sway removed — a pure-ambience infinite loop layered on
  // top of the (informative) direction spring. `sway` stays 0, so the needle still springs
  // to and holds the real bearing; only the idle breathing is gone.
  const sway = useMotionValue(0);
  const needleTransform = useTransform([dirMV, sway], ([d, w]) => `rotate(${(d as number) + (w as number)} 60 60)`);

  // Streaks flow TOWARD direction+180 (wind blows away from where it comes from);
  // rotate the streak group so its local +x aligns with that flow, then translate
  // each streak along +x. Faster wind → shorter drift duration. Calm → no streaks.
  const flowAngle = direction + 90;
  const driftDur = Math.max(1.5, 6 - speedKmh / 12);
  // #6.1: ambient flowing streaks removed — 5 infinite line animations of pure decoration.
  const streaks: number[] = [];

  return (
    <svg viewBox="0 0 120 120" className="absolute inset-0" aria-hidden="true">
      <defs>
        <clipPath id="windDial">
          <circle cx="60" cy="60" r="52" />
        </clipPath>
        <linearGradient id="windStreak" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={color} stopOpacity="0" />
          <stop offset="50%" stopColor={color} stopOpacity="0.85" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
        <radialGradient id="windGlow">
          <stop offset="0%" stopColor={color} stopOpacity="0.5" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="windSweep" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="55%" stopColor={color} stopOpacity="0.06" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* #6.1: gust pulse ring removed — an infinite scale/opacity pulse (pure ambience).
          Gusts are still reported in the WindCard footer text. */}

      {/* Dial ring + 12 tick marks (cardinals slightly longer). Instrument lines use the
          theme-aware border/ink tokens so the dial stays legible on the light glass (the old
          hardcoded dark-theme periwinkle rgba(148,168,214,…) was near-invisible in light). */}
      <circle cx="60" cy="60" r="52" fill="none" stroke="var(--color-border-strong)" strokeWidth="1.5" />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i * 30) * (Math.PI / 180);
        const card = i % 3 === 0;
        const r1 = card ? 45 : 48;
        return (
          <line
            key={i}
            x1={svgCoord(60 + r1 * Math.sin(a))}
            y1={svgCoord(60 - r1 * Math.cos(a))}
            x2={svgCoord(60 + 52 * Math.sin(a))}
            y2={svgCoord(60 - 52 * Math.cos(a))}
            stroke={card ? "var(--color-ink-dim)" : "var(--color-border-strong)"}
            strokeWidth={card ? 1.4 : 1}
            strokeLinecap="round"
          />
        );
      })}

      {/* #6.1: ambient radar-scan wedge removed — a continuously rotating decorative
          element (infinite rAF). The dial + needle direction remain. */}

      {/* Flowing wind streaks (clipped to the dial) */}
      <g clipPath="url(#windDial)">
        <g transform={`rotate(${flowAngle} 60 60)`}>
          {streaks.map((i) => {
            const yOff = -28 + i * 14;
            return (
              <motion.line
                key={i}
                x1="52"
                x2="68"
                y1={60 + yOff}
                y2={60 + yOff}
                stroke="url(#windStreak)"
                strokeWidth="2.6"
                strokeLinecap="round"
                initial={{ x: -64, opacity: 0 }}
                animate={{ x: [-64, 64], opacity: [0, 1, 1, 0] }}
                transition={{ duration: driftDur, repeat: Infinity, delay: (i * driftDur) / streaks.length, ease: "linear" }}
              />
            );
          })}
        </g>
      </g>

      {/* Cardinal labels — north emphasised in the speed colour. Taken from the language's own
          rose, not hard-coded: these four sit directly beside the direction text below, so an
          English N/E/S/W dial under a German "OSO" (or a Greek "ΑΝΑ") contradicted itself in one
          card. Indices 0/4/8/12 of the sixteen-point rose ARE north/east/south/west. */}
      {(([0, 4, 8, 12] as const).map((i) => [rose[i], i * 22.5] as [string, number])).map(([d, deg]) => {
        const a = deg * (Math.PI / 180);
        return (
          <text
            key={d}
            x={svgCoord(60 + 38 * Math.sin(a))}
            y={svgCoord(60 - 38 * Math.cos(a) + 3)}
            textAnchor="middle"
            fontSize="8.5"
            fontWeight={deg === 0 ? 700 : 500}
            fill={deg === 0 ? color : "var(--color-ink-dim)"}
          >
            {d}
          </text>
        );
      })}

      {/* Glow at the rim the wind comes FROM (rotates with the needle) */}
      <motion.g transform={needleTransform}>
        <circle cx="60" cy="13" r="11" fill="url(#windGlow)" />
      </motion.g>

      {/* Needle — coloured head (points FROM), faded tail (theme-aware muted ink) */}
      <motion.g transform={needleTransform}>
        <path d="M60,19 L65.5,60 L60,53 L54.5,60 Z" fill={color} style={{ filter: `drop-shadow(0 0 4px ${color})` }} />
        <path d="M60,101 L65,60 L60,67 L55,60 Z" fill={tint("var(--color-ink-dim)", 55)} />
      </motion.g>

      {/* Hub so the centred speed reads cleanly over the needle. --color-menu is the opaque
          floating-surface token (dark disc in dark theme, near-white disc in light), so the
          theme-aware speed colour keeps its contrast on it in BOTH themes — the old fixed
          near-black hub left the darkened light-theme number unreadable. */}
      <circle cx="60" cy="60" r="23" fill="var(--color-menu)" stroke="var(--color-border)" strokeWidth="1" />
    </svg>
  );
}

/** The centred wind-speed reading, counting smoothly up to the value on mount and
 *  easing to it when it changes (static under reduced-motion). */
function WindSpeedNumber({ speed, system, tag, reduce }: { speed: number; system: "metric" | "imperial"; tag: string; reduce: boolean }) {
  const mv = useMotionValue(reduce ? speed : 0);
  useEffect(() => {
    if (reduce) {
      mv.set(speed);
      return;
    }
    const controls = animate(mv, speed, { duration: 0.9, ease: "easeOut" });
    return () => controls.stop();
  }, [speed, reduce, mv]);
  const text = useTransform(mv, (v) => fmtSpeed(v, system, tag));
  // Count up + a subtle spring pop on mount (static for reduced motion).
  return (
    <motion.span
      initial={reduce ? false : { scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 18 }}
      style={{ display: "inline-block" }}
    >
      {text}
    </motion.span>
  );
}

export function WindCard() {
  const { forecast, loading } = useForecastData();
  const { units } = useLocation();
  const { t, tag } = useLocale();
  const reduce = useReducedMotion() ?? false;
  if (loading || !forecast) {
    return <Skeleton className="h-[230px] rounded-3xl glass" />;
  }
  const c = forecast.current;
  const spd = speedUnit(units, tag);
  const hasGust = c.windGusts > c.windSpeed;
  const color = windColor(c.windSpeed);
  // The DAY's wind range — min from today's hourly, max from the daily peak (and
  // today's hourly + the current reading), so the header frames "how windy today".
  const dayKey = c.time.slice(0, 10);
  const hWinds = forecast.hourly.filter((h) => h.time.slice(0, 10) === dayKey).map((h) => h.windSpeed);
  const wMax = Math.max(forecast.daily?.[0]?.windSpeedMax ?? 0, c.windSpeed, ...(hWinds.length ? hWinds : [c.windSpeed]));
  const wMin = hWinds.length ? Math.min(...hWinds) : c.windSpeed;
  return (
    <GlassCard edge="breathe" edgeColor={color} className="group flex flex-col items-center">
      {/* Header row: title left, the DAY's wind low/high right (justify-between so
          the chip can never overlap the title — fixes the earlier collision). */}
      <div className="flex w-full items-center justify-between gap-2">
        <CardLabel>{t("m.wind")}</CardLabel>
        <div
          className="tnum flex shrink-0 items-center gap-2 text-[11px] text-ink-soft"
          role="img"
          aria-label={`${t("chart.low")} ${fmtSpeed(wMin, units, tag)} ${spd}, ${t("chart.high")} ${fmtSpeed(wMax, units, tag)} ${spd}`}
        >
          <Tip label={`${t("chart.low")} ${t("m.wind")}: ${fmtSpeed(wMin, units, tag)} ${spd}`}>
            <span className="flex items-center gap-0.5" aria-hidden="true">
              <ArrowDown className="size-3 text-ink-dim" />
              {fmtSpeed(wMin, units, tag)}
            </span>
          </Tip>
          {/* The unit is dropped from the visible range chip (the big dial below
              carries "km/h") so a two-digit high like "↑ 14 {speedUnit("metric", code)}" can never spill
              past this narrow half-width card and clip to "14 km/". The full unit
              stays in the tooltip + aria-label. */}
          <Tip label={`${t("chart.high")} ${t("m.wind")}: ${fmtSpeed(wMax, units, tag)} ${spd}`}>
            <span className="flex items-center gap-0.5" aria-hidden="true" style={{ color: windColor(wMax) }}>
              <ArrowUp className="size-3" />
              {fmtSpeed(wMax, units, tag)}
            </span>
          </Tip>
        </div>
      </div>
      <div className="relative mt-3 grid size-[120px] place-items-center">
        <WindCompass direction={c.windDirection} speedKmh={c.windSpeed} color={color} lang={tag} />
        <div className="relative text-center">
          <div className="tnum text-[28px] font-bold leading-none" style={{ color, textShadow: `0 0 14px ${tint(color, 33)}` }}>
            <WindSpeedNumber speed={c.windSpeed} system={units} tag={tag} reduce={reduce} />
          </div>
          <div className="mt-0.5 text-[11px] font-medium text-ink-dim">{spd}</div>
        </div>
      </div>
      <div className="mt-2 flex items-center gap-2 text-xs text-ink-soft">
        <Wind className="size-3.5 shrink-0" style={{ color }} />
        {/* Gusts only shown when they exceed the mean wind; the met.no fallback
            has none and floors gusts at the wind, so it reads "—" there. */}
        <span>
          {t("wind.from")} <span className="font-semibold text-ink">{compass(c.windDirection, tag)}</span> · {t("wind.gusts")}{" "}
          {hasGust ? `${fmtSpeed(c.windGusts, units, tag)} ${spd}` : "—"}
        </span>
      </div>
    </GlassCard>
  );
}

/* ------------------------------- Humidity -------------------------------- */
export function HumidityCard() {
  const { forecast, loading } = useForecastData();
  const { units } = useLocation();
  const { t, tag } = useLocale();
  if (loading || !forecast) {
    return <Skeleton className="h-[230px] rounded-3xl glass" />;
  }
  const c = forecast.current;
  const dp = dewPoint(c.temperature, c.humidity); // °C — the real mugginess signal
  // Dew point is how muggy the air actually feels (RH alone misleads: 30 °C/50 %
  // reads "comfortable" but feels muggy). >16 °C → oppressive, <10 °C → dry/crisp.
  const level = dp >= 16 ? t("hum.high") : dp >= 10 ? t("hum.comfortable") : t("hum.dry");
  return (
    <GlassCard edge="breathe" className="group flex flex-col">
      <CardLabel>{t("m.humidity")}</CardLabel>
      <div className="mt-3 flex items-end gap-2">
        <Droplets className="mb-1 size-6 text-brand" strokeWidth={1.75} />
        <span className="tnum text-4xl font-semibold text-ink">
          <CountUp value={c.humidity} format={(n) => fmtNum(Math.round(n), tag)} />
        </span>
        <span className="mb-1 text-lg text-ink-soft">%</span>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-veil">
        <div className="h-full rounded-full bg-gradient-to-r from-brand/60 to-brand" style={{ width: `${c.humidity}%` }} />
      </div>
      {/* Wrap instead of squeezing three labels onto one line (they collided and
          clipped — "Bewölkung" → "Be…" — on a narrow card). */}
      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-dim">
        <span className="whitespace-nowrap">{level}</span>
        <span className="whitespace-nowrap">{t("m.dewPt")} {fmtTemp(dp, units, true, tag)}</span>
        <span className="whitespace-nowrap">{t("m.cloud")} {fmtPercent(c.cloudCover, tag)}</span>
      </div>
    </GlassCard>
  );
}

/* ------------------------------- Pressure -------------------------------- */
export function PressureCard() {
  const { forecast, loading } = useForecastData();
  const { t, tag } = useLocale();
  if (loading || !forecast) {
    return <Skeleton className="h-[150px] rounded-3xl glass" />;
  }
  const p = forecast.current.pressure; // hPa at mean sea level
  const lo = 980;
  const hi = 1040;
  const pct = Math.max(0, Math.min(1, (p - lo) / (hi - lo))) * 100;
  // Barometric tendency over the next ~3h from the hourly series (rising → improving,
  // falling → worsening weather). Shown as a language-neutral arrow + Δ hPa, so no new
  // i18n. Guarded: older fixtures / partial data may omit the hourly pressure field.
  const nowMs = new Date(forecast.current.time).getTime();
  const withP = forecast.hourly.filter((h) => Number.isFinite(h.pressure));
  const iNow = withP.findIndex((h) => new Date(h.time).getTime() >= nowMs);
  const pNow = iNow >= 0 ? withP[iNow].pressure : undefined;
  const pNext = iNow >= 0 && withP[iNow + 3] ? withP[iNow + 3].pressure : undefined;
  const trend = pNow != null && pNext != null ? pNext - pNow : null;
  const trendShown = trend != null && Math.abs(trend) >= 0.6;
  const TrendIcon = trend != null && trend > 0 ? TrendingUp : trend != null && trend < 0 ? TrendingDown : Minus;
  const trendColor = trend != null ? (trend > 0 ? ACCENTS.good : ACCENTS.bad) : undefined;
  return (
    <GlassCard edge="breathe" className="@container group flex flex-col">
      <div className="flex w-full items-center justify-between gap-2">
        <CardLabel>{t("m.pressure")}</CardLabel>
        {trendShown && (
          <span
            className="tnum flex shrink-0 items-center gap-1 text-[11px] font-medium"
            style={{ color: trendColor }}
            role="img"
            aria-label={`${trend! > 0 ? "+" : "−"}${fmtNum(Math.abs(Math.round(trend!)), tag)} hPa / 3h`}
          >
            <TrendIcon className="size-3.5" />
            {trend! > 0 ? "+" : "−"}
            {fmtNum(Math.abs(Math.round(trend!)), tag)}
          </span>
        )}
      </div>
      {/* Pressure is 4 digits — the tightest metric value. On the narrowest 2-up
          rows the container query shrinks the number (and sheds the decorative
          icon only when truly cramped, ~320px phones) so "hPa" is NEVER clipped
          to "hP"/"h"; roomier cards get the full-size number + icon back. */}
      <div className="mt-3 flex min-w-0 items-end gap-1.5">
        <GaugeIcon className="mb-1 hidden size-5 shrink-0 text-brand @[118px]:block" strokeWidth={1.75} />
        <span className="tnum text-2xl font-semibold text-ink @[140px]:text-3xl">{fmtNum(Math.round(p), tag)}</span>
        <span
          className="mb-1 shrink-0 cursor-help text-sm text-ink-soft"
          title={`hPa (${t("m.hPaFull")})`}
          aria-label={`hPa — ${t("m.hPaFull")}`}
        >
          hPa
        </span>
      </div>
      <div className="relative mt-3 h-2 rounded-full bg-gradient-to-r from-cold/70 via-brand/70 to-warn/70">
        {/* Static position (was an animated `left` — non-composited; #6.1). */}
        <div
          className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-bg bg-ink"
          style={{ left: `${pct}%` }}
        />
      </div>
      <div className="mt-2.5 flex items-center justify-between text-xs text-ink-dim">
        <span className="tnum">{fmtNum(lo, tag)}</span>
        <span>hPa</span>
        <span className="tnum">{fmtNum(hi, tag)}</span>
      </div>
    </GlassCard>
  );
}

/* ------------------------------ Visibility ------------------------------- */
export function VisibilityCard() {
  const { forecast, loading } = useForecastData();
  const { units } = useLocation();
  const { t, tag } = useLocale();
  if (loading || !forecast) {
    return <Skeleton className="h-[150px] rounded-3xl glass" />;
  }
  const km = forecast.current.visibility / 1000;
  // Real visibility is always a positive number (even dense fog reports ~50-200 m);
  // a non-finite or non-positive value means the source didn't supply it (e.g. the
  // MET Norway fallback, whose compact product carries no visibility). Show a
  // neutral dash rather than a misleading "0 km", which reads as zero-visibility fog.
  const hasVis = Number.isFinite(km) && km > 0;
  const dist = units === "imperial" ? "mi" : "km";
  const val = toDistance(km, units);
  const pct = hasVis ? Math.max(0, Math.min(1, km / 24)) * 100 : 0;
  // Today's hourly visibility range (mirrors WindCard's day-range chip). Empty on
  // the met.no fallback (no hourly visibility) → the chip is simply omitted.
  const visDay = forecast.current.time.slice(0, 10);
  const hVis = forecast.hourly
    .filter((h) => h.time.slice(0, 10) === visDay && Number.isFinite(h.visibility) && (h.visibility ?? 0) > 0)
    .map((h) => (h.visibility as number) / 1000);
  const visLo = hVis.length ? Math.min(...hVis) : null;
  const visHi = hVis.length ? Math.max(...hVis) : null;
  return (
    <GlassCard edge="breathe" className="group flex flex-col">
      <div className="flex w-full items-center justify-between gap-2">
        <CardLabel>{t("m.visibility")}</CardLabel>
        {visLo != null && visHi != null && visHi > visLo && (
          <div
            className="tnum flex shrink-0 items-center gap-2 text-[11px] text-ink-soft"
            role="img"
            aria-label={`${t("chart.low")} ${fmtNum(Math.round(toDistance(visLo, units)), tag)} ${dist}, ${t("chart.high")} ${fmtNum(Math.round(toDistance(visHi, units)), tag)} ${dist}`}
          >
            <span className="flex items-center gap-0.5" aria-hidden="true">
              <ArrowDown className="size-3 text-ink-dim" />
              {fmtNum(Math.round(toDistance(visLo, units)), tag)}
            </span>
            <span className="flex items-center gap-0.5" aria-hidden="true">
              <ArrowUp className="size-3 text-ink-dim" />
              {fmtNum(Math.round(toDistance(visHi, units)), tag)}
            </span>
          </div>
        )}
      </div>
      <div className="mt-3 flex items-end gap-2">
        <Eye className="mb-1 size-6 text-brand" strokeWidth={1.75} />
        {hasVis ? (
          <>
            <span className="tnum text-4xl font-semibold text-ink">
              <CountUp value={val} format={(n) => fmtNum(Math.round(n), tag)} />
            </span>
            <span className="mb-1 text-lg text-ink-soft">{dist}</span>
          </>
        ) : (
          <span className="text-4xl font-semibold text-ink-dim">—</span>
        )}
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-veil">
        {/* Static width (was an animated `width` — non-composited; #6.1). Bar shows at
            its final width immediately; only the grow-in is dropped. */}
        <div
          className="h-full rounded-full bg-gradient-to-r from-brand/50 to-brand"
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="mt-2.5 flex items-center justify-between text-xs text-ink-dim">
        <span>0</span>
        <span>{dist}</span>
        <span>24+</span>
      </div>
    </GlassCard>
  );
}
