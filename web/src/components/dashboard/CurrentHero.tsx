"use client";

import { useEffect, useState } from "react";
import { m as motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUp, Cloud, Droplet, Droplets, Eye, Gauge as GaugeIcon, Sunrise as SunriseIcon, Sunset as SunsetIcon, Wind } from "lucide-react";
import { DisclosureButton } from "@/components/ui/DisclosureButton";
import { useForecastData } from "@/lib/forecast-context";
import { showLessLabel } from "@/lib/disclosure-labels";
import { dtf } from "@/lib/intl-cache";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { localizedCity, localizedCountry, regionIfNotCity, canonicalCityName, placeContext } from "@/lib/place-i18n";
import { confidenceFromSpread, confidenceLabelKey } from "@/lib/forecast-confidence";
import { conditionLabel, weatherInfo } from "@/lib/weather-codes";
import { clockMinutes, compass, dewPoint, fmtNum, fmtPercent, fmtSpeed, fmtTemp, minutesOfDayInZone, speedUnit, toDistance } from "@/lib/units";
import { factLevel, factDescriptor, type FactLevel, type FactDescriptorKey } from "@/lib/seo/fact-levels";
import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";
import { CountUp } from "@/components/ui/CountUp";
import { Sparkline } from "@/components/ui/Sparkline";
import { CompassDial, RingGauge, ScaleBar, UV_GRADIENT } from "./MetricViz";
import { GlassCard } from "@/components/ui/GlassCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { BRAND, METRIC, ACCENTS, tint } from "@/lib/colors";
import { hotCls, hotStyle } from "@/lib/hot";

// Chip-grid stagger: tiles fade/rise in just after the headline scale-in settles.
// Variant-based so it sidesteps the react-compiler manual-memo rule.
const GRID_V = { hidden: {}, show: { transition: { staggerChildren: 0.04, delayChildren: 0.18 } } };
const TILE_V = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0, transition: { duration: 0.32, ease: [0.2, 0.8, 0.2, 1] as const } } };

/**
 * Der Rahmen einer Metrik-Kachel.
 *
 * Vorher standen hier drei feste Farben — eine weisse Fuellung mit 6 %, eine weisse Haarlinie
 * mit 6 % und ein Schatten aus rgba(2,6,16,0.85). Alle drei sind fuer das DUNKLE Thema
 * gerechnet. Im hellen (Standard auf dieser Installation, Seitengrund #eef3fb) heisst das:
 * weiss auf weiss ist keine Fuellung, weiss auf weiss ist keine Linie, und uebrig blieb ein
 * 85-prozentiger Schatten, der die Kacheln als graue Flecken auf hellem Grund zeichnete —
 * ohne Rand, ohne Trennlinie in der Paarkarte, ohne erkennbare Kante.
 *
 * Jetzt tragen sie die Token der App: `bg-veil` und `border-border` kennen beide Themen und
 * sind dieselben Flaechen, die auch Chips und eingelassene Felder benutzen — die Kacheln
 * gehoeren damit sichtbar zur selben Familie. Der Schatten bleibt als einziger fest, aber
 * viel leiser (-20 statt 0.85), sodass er auf hell traegt statt zu schmieren; die weisse
 * Innenkante bleibt fuer den Glaseffekt im Dunkeln und stoert im Hellen nicht.
 */
const KACHEL_RAHMEN =
  "border border-border bg-veil shadow-[inset_0_1px_0_rgba(255,255,255,0.09),0_10px_26px_-20px_rgba(2,6,16,0.5)]";

/** Eine Metrik im Kachelraster. Jede traegt ihr eigenes Band und eine eigene
 *  VISUALISIERUNG (Kompass / Ring / Minidiagramm / Skala), damit eine Kachel auch ohne
 *  ihren Wert wiedererkennbar ist. */
type Chip = {
  icon: typeof Wind;
  label: string;
  value: string;
  accent: string;
  subs?: string[];
  level?: FactLevel;
  desc?: FactDescriptorKey;
  tone?: { label: string; color: string };
  viz?: "compass" | "ring" | "sparkline" | "uvscale" | "scale";
  dir?: number;
  ringVal?: number;
  series?: number[];
  frac?: number;
  fallback?: boolean;
  wide?: boolean;
  /** Zweitrangig: steht erst hinter "Mehr". */
  sekundaer?: boolean;
  /** Nur auf grossen Ansichten — auf dem Telefon faellt die Kachel ganz weg. */
  nurGross?: boolean;
  /**
   * Bei dieser Metrik ist die oberste Stufe KEINE Warnung.
   *
   * fact-levels baendert nach GROESSE, nicht nach gut/schlecht — das steht so in seinem
   * Docblock und ist fuer die Faktenkacheln der SEO-Seiten auch richtig. Hier oben heisst
   * Farbe aber "sieh hin": 23 km Sichtweite landen auf Stufe 3 und bekamen damit dieselbe
   * rote Pille wie 87 % Luftfeuchtigkeit — samt Alarm-Blinken fuer die Auskunft
   * "Ausgezeichnet". Sichtweite, Luftdruck und Bewoelkung tragen ihre Stufe deshalb still.
   */
  stillesBand?: boolean;
};

/**
 * Der INHALT einer Kachel — Beschriftung, Visualisierung, Wert, Pille, Unterzeilen.
 *
 * Vom Rahmen getrennt, weil auf kleinen Ansichten zwei Inhalte in einen Rahmen gehen: Wind
 * und Luftfeuchtigkeit standen dort als zwei Karten untereinander, wobei die zweite nur eine
 * halbe Zeile fuellte und die andere Haelfte leer blieb.
 */
function KachelInhalt({ chip, code, kompakt = false }: { chip: Chip; code: string; kompakt?: boolean }) {
  // Einheitlicher Status-Ton — aus dem Band der Metrik oder dem eigenen Band der Kachel. Er
  // faerbt BEIDES, Wert und Pille, damit jede Kachel bei gleichem Status gleich aussieht.
  const lvl = chip.level;
  const badgeText = chip.tone ? chip.tone.label : chip.desc != null && lvl != null ? factDescriptor(chip.desc, code, lvl) : null;
  const badgeColor = chip.tone
    ? chip.tone.color
    : chip.stillesBand
      ? null
      : lvl === 3
        ? ACCENTS.bad
        : lvl === 2
          ? ACCENTS.warn
          : null;
  const alarm = !chip.tone && !chip.stillesBand && lvl === 3;
  return (
    <>
      {/* schwacher Farbhauch in der Ecke — leiser innerer Schein fuer Identitaet und Tiefe */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-7 -top-7 size-20 rounded-full opacity-40 blur-2xl"
        style={{ background: chip.accent }}
      />
      <div className="relative text-[10px] font-semibold uppercase leading-tight tracking-[0.04em] text-ink-dim [overflow-wrap:anywhere]">
        {chip.label}
      </div>
      {/* h-10 statt "so hoch wie der Inhalt": Kompass und Ring messen 38 px, das
          Symbolquadrat 36 — ohne feste Hoehe steht die Pille darunter je nach Kachel
          versetzt, und genau das faellt in einer Reihe nebeneinander auf. */}
      <div className="relative mt-2 flex h-10 items-center gap-2.5">
        {chip.viz === "compass" ? (
          <CompassDial dir={chip.dir ?? 0} color={chip.accent} />
        ) : chip.viz === "ring" ? (
          <RingGauge value={chip.ringVal ?? 0} max={100} color={chip.accent} />
        ) : (
          <span
            className="grid size-9 shrink-0 place-items-center rounded-xl"
            style={{ background: `${tint(chip.accent, 12)}`, boxShadow: `inset 0 0 0 1px ${tint(chip.accent, 20)}` }}
          >
            <chip.icon className="size-5" strokeWidth={1.9} style={{ color: chip.accent }} />
          </span>
        )}
        <span
          // dir=ltr so "37%", "1019 hPa", "9 km/h" keep number-then-unit and never
          // flip/overlap on ar/fa; the span still sits correctly in the RTL flow.
          dir="ltr"
          // `wide` heisst zwei Rasterspalten und darum eine groessere Zahl. In der gemeinsamen
          // Karte kleiner Ansichten hat der Wind aber nur eine HALBE Spalte, und "13 km/h" in
          // text-xl passte dort bei 320 px Breite nicht mehr neben den Kompass.
          className={`tnum truncate font-semibold ${chip.fallback ? "text-sm text-ink-dim" : chip.wide && !kompakt ? "text-xl" : "text-base"}`}
          style={{ color: chip.fallback ? undefined : chip.accent }}
        >
          {chip.value}
        </span>
      </div>
      {/* DIE PILLE ZUERST, das Diagramm danach.
          Sie stand vorher unter dem Verlauf bzw. der Skala — und weil nicht jede Kachel so
          etwas hat, sass sie in jeder Kachel auf einer anderen Hoehe: Wind und
          Luftfeuchtigkeit auf 79 px, Sichtweite auf 91, Luftdruck (mit Verlauf) noch tiefer.
          Nebeneinander in einer Reihe liest sich das als drei verschieden gebaute Karten.
          Die Zeile freizuhalten waere der andere Weg gewesen — er haette jede Kachel ohne
          Diagramm um die Hoehe eines Diagramms wachsen lassen, auf einer Seite, die gerade
          um die Haelfte gekuerzt wurde. So kostet die gemeinsame Linie nichts.
          Inhaltlich ist es ohnehin die bessere Reihenfolge: die Pille SAGT, was die Zahl
          darueber bedeutet; das Diagramm gehoert zu den Detailzeilen darunter. */}
      {badgeText && (
        <span
          // Die ruhige Pille traegt `bg-veil-strong`, nicht mehr ein festes weisses 6 %: das
          // war auf dem hellen Grund unsichtbar, und "Windstill" stand als nackter Text
          // neben "Schwül" in einer Pille — zwei Kacheln nebeneinander, zwei Bauarten.
          className={`relative mt-2 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${badgeColor ? "" : "bg-veil-strong text-ink-soft"} ${alarm ? "weathervio-alarm" : ""}`}
          style={badgeColor ? { background: `${tint(badgeColor, 13)}`, color: badgeColor } : undefined}
        >
          {badgeText}
        </span>
      )}
      {/* per-metric mini chart / scale (iter 3 + 5) */}
      {chip.viz === "sparkline" && chip.series && chip.series.length >= 2 && (
        <Sparkline
          values={chip.series}
          color={chip.accent}
          height={26}
          fill
          zeroBaseline={false}
          ariaLabel={chip.label}
          className="relative mt-2"
        />
      )}
      {chip.viz === "uvscale" && <ScaleBar frac={chip.frac ?? 0} color={chip.accent} gradient={UV_GRADIENT} />}
      {chip.viz === "scale" && <ScaleBar frac={chip.frac ?? 0} color={chip.accent} />}
      {chip.subs?.map((s, i) => (
        <div key={i} className="relative mt-1 truncate text-[10px] text-ink-dim">
          {s}
        </div>
      ))}
    </>
  );
}

/** Eine Metrik als eigene Kachel im Raster. */
function Kachel({ chip, code, reduce, className = "" }: { chip: Chip; code: string; reduce: boolean; className?: string }) {
  return (
    <motion.div
      variants={reduce ? undefined : TILE_V}
      whileHover={reduce ? undefined : { y: -3, boxShadow: `inset 0 1px 0 rgba(255,255,255,0.14), 0 16px 38px -16px ${tint(chip.accent, 33)}`, borderColor: `${tint(chip.accent, 25)}` }}
      whileTap={reduce ? undefined : { scale: 0.985 }}
      transition={{ type: "spring", stiffness: 380, damping: 26 }}
      className={`relative overflow-hidden rounded-2xl px-3.5 py-3 [backdrop-filter:blur(8px)] ${KACHEL_RAHMEN} ${chip.wide ? "col-span-2" : ""} ${className}`}
    >
      <KachelInhalt chip={chip} code={code} />
    </motion.div>
  );
}

/**
 * ZWEI Metriken in EINER Kachel — die Fassung fuer kleine Ansichten.
 *
 * Einzeln gestellt fuellte jede dieser Kacheln eine halbe Rasterspalte und liess die andere
 * Haelfte leer; zu zweit fuellen sie eine Zeile. Die Haarlinie in der Mitte trennt sie, ohne
 * sie wieder zu zwei Karten zu machen.
 */
function PaarKarte({ links, rechts, code, reduce }: { links: Chip; rechts: Chip; code: string; reduce: boolean }) {
  return (
    <motion.div
      variants={reduce ? undefined : TILE_V}
      // Die linke Haelfte ist breiter: dort stehen die Unterzeilen (Richtung, Boeen, Spanne).
      className={`col-span-2 grid grid-cols-[1.25fr_1fr] overflow-hidden rounded-2xl [backdrop-filter:blur(8px)] sm:hidden ${KACHEL_RAHMEN}`}
    >
      <div className="relative overflow-hidden px-3 py-3">
        <KachelInhalt chip={links} code={code} kompakt />
      </div>
      <div className="relative overflow-hidden border-s border-border px-3 py-3">
        <KachelInhalt chip={rechts} code={code} kompakt />
      </div>
    </motion.div>
  );
}

export function CurrentHero() {
  const { forecast, loading } = useForecastData();
  const { place, units } = useLocation();
  const { t, tag, code } = useLocale();
  const reduce = useReducedMotion() ?? false;

  // Read the wall clock only on the client, after mount, so SSR and the first
  // client render emit identical markup (no hydration mismatch). `null` is the
  // neutral server / pre-hydration state; tick once a minute so the displayed
  // local date/time + sun countdown stay accurate without drifting.
  const [now, setNow] = useState<number | null>(null);
  // Hier oben, weil die Komponente weiter unten vorzeitig zurueckkehrt (kein Forecast): ein Hook hinter einem return waere je nach Datenlage eine andere Aufrufreihenfolge.
  const [detailsOffen, setDetailsOffen] = useState(false);
  useEffect(() => {
    const first = requestAnimationFrame(() => setNow(Date.now()));
    const id = setInterval(() => setNow(Date.now()), 60_000);
    return () => {
      cancelAnimationFrame(first);
      clearInterval(id);
    };
  }, []);

  if (loading || !forecast) {
    return <Skeleton className="h-[260px] rounded-3xl glass-strong" />;
  }

  const c = forecast.current;
  const info = weatherInfo(c.weatherCode);
  const today = forecast.daily[0];
  // Multi-model agreement → forecast confidence (hidden when single-model).
  const confidence = confidenceFromSpread(forecast.tempSpread);
  // Die Pille war nur fuers dunkle Thema gebaut: -400 auf -400/15 ergab im hellen 1,70 / 1,56 /
  // 2,41 : 1 (gemessen 16.09.2026). Hell traegt jetzt -800 (min. 5,5 : 1), dunkel bleibt -400 —
  // ausser Rose: Scheint ein heller Himmel (Klar-/Schneetag) durchs Glas, fiel rose-400 auf 3,57 : 1,
  // rose-300 haelt dort 5,48. Den Kontrast rechnet CurrentHero.test.tsx fuer beide Themen nach.
  const confCls = {
    high: "text-emerald-800 bg-emerald-800/15 dark:text-emerald-400 dark:bg-emerald-400/15",
    medium: "text-amber-800 bg-amber-800/15 dark:text-amber-400 dark:bg-amber-400/15",
    low: "text-rose-800 bg-rose-800/15 dark:text-rose-300 dark:bg-rose-400/15",
    unknown: "",
  }[confidence];
  const u = units === "imperial" ? "°F" : "°C";
  const spd = speedUnit(units, code);
  const dist = units === "imperial" ? "mi" : "km";

  const stamp = now == null ? new Date() : new Date(now);
  const dateStr = dtf(tag, {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: forecast.timezone,
  }).format(stamp);
  const timeStr = dtf(tag, {
    hour: "numeric",
    minute: "2-digit",
    timeZone: forecast.timezone,
  }).format(stamp);

  // 12h temperature trend — anchored at the live reading so the curve grows out
  // of the headline number; the apparent ("feels like") temp rides as a muted
  // overlay on its own scale. Guarded so an empty hourly array renders nothing.
  // Die naechsten zwoelf Stunden — geblieben fuer die Drucktendenz und ihre Sparkline in der
  // Luftdruck-Kachel. Temperatur- und Gefuehlt-Reihe brauchte nur der geloeschte Verlauf.
  const hSlice = forecast.hourly.slice(0, 12);

  // Feels-like delta (signed, in the display unit; a temperature DIFFERENCE so it
  // scales ×1.8 with no +32 offset). Shown only when it's a meaningful ≥1°.
  const feelsDeltaC = Number.isFinite(c.apparentTemperature) ? Math.round(c.apparentTemperature - c.temperature) : 0;
  const feelsDeltaDisp = Math.round(units === "imperial" ? feelsDeltaC * 1.8 : feelsDeltaC);

  // Next sun event countdown (mount-gated via `now`, so SSR-safe).
  const riseMin = clockMinutes(today?.sunrise ?? "");
  const setMin = clockMinutes(today?.sunset ?? "");
  const nowMin = now == null ? null : minutesOfDayInZone(now, forecast.timezone);
  let sunNext: { Icon: typeof SunriseIcon; label: string; dur: string; cls: string } | null = null;
  if (nowMin != null) {
    const events = [
      riseMin != null ? { Icon: SunriseIcon, label: t("m.sunrise"), min: riseMin, cls: "text-warn" } : null,
      setMin != null ? { Icon: SunsetIcon, label: t("m.sunset"), min: setMin, cls: "text-hot" } : null,
    ].filter((e): e is { Icon: typeof SunriseIcon; label: string; min: number; cls: string } => e != null && e.min > nowMin);
    events.sort((a, b) => a.min - b.min);
    const next = events[0];
    if (next) {
      const diff = next.min - nowMin;
      const h = Math.floor(diff / 60);
      const m = diff % 60;
      sunNext = { Icon: next.Icon, label: next.label, dur: h > 0 ? `${h}h ${m}m` : `${m}m`, cls: next.cls };
    }
  }


  // Where the current temp sits within today's range (drives the hi/lo marker).
  const hiLoFrac = today && today.tempMax > today.tempMin
    ? Math.max(0, Math.min(1, (c.temperature - today.tempMin) / (today.tempMax - today.tempMin)))
    : 0.5;

  // Wind chip carries direction always + gusts only when they exceed the mean
  // (the MET Norway fallback floors gusts at the wind, so it never shows a dash).
  const windSubs = [`${t("wind.from")} ${compass(c.windDirection, code)}`];
  if (c.windGusts > c.windSpeed) windSubs.push(`${t("wind.gusts")} ${fmtSpeed(c.windGusts, units, tag)} ${spd}`);
  // Die Wind-Spanne des TAGES. Sie stand bisher nur in der separaten Wind-Tachokarte
  // weiter unten — und die zeigte ansonsten exakt dieselben Werte wie diese Kachel
  // (Befund vom 31.08.2026: „UV-Index und Wind stehen in derselben Ansicht zweimal").
  // Die Karte ist entfernt, ihre EINE zusaetzliche Information steht jetzt hier.
  const dayWinds = forecast.hourly
    .filter((h) => h.time.slice(0, 10) === c.time.slice(0, 10))
    .map((h) => h.windSpeed);
  if (dayWinds.length) {
    const wMin = Math.min(...dayWinds);
    const wMax = Math.max(today?.windSpeedMax ?? 0, c.windSpeed, ...dayWinds);
    if (wMax > wMin) {
      windSubs.push(`${t("chart.low")} ${fmtSpeed(wMin, units, tag)} · ${t("chart.high")} ${fmtSpeed(wMax, units, tag)} ${spd}`);
    }
  }

  const dew = dewPoint(c.temperature, c.humidity);
  const visKm = c.visibility / 1000;
  const hasVis = Number.isFinite(visKm) && visKm > 0;

  // ── Was die drei letzten doppelten Tachokarten VORAUS hatten ──────────────────────
  // Luftfeuchte, Luftdruck und Sicht standen bis v1.24.17 ein zweites Mal als Tacho unter
  // dieser Kachelreihe und zeigten dieselben Werte (Befund vom 31.08.2026). Entfernt sind
  // sie erst, seit ihre je EINE zusaetzliche Angabe hier steht — sonst waere das kein
  // Entdoppeln, sondern ein Weglassen.

  // (a) Schwuele: NICHTS zu uebernehmen. Die Feuchte-Tachokarte trug ein Wort aus
  //     hum.dry/comfortable/high, abgeleitet aus dem Taupunkt — und genau das sagt die
  //     Taupunkt-Kachel hier schon selbst, ueber factDescriptor("dew", …): "Trockene Luft /
  //     Angenehme Luft / Feuchte Luft / Schwuele Luft". Vier Stufen statt drei, in allen
  //     Sprachen gepflegt. Ein zweites Wort daneben war beim Nachsehen im Browser sichtbare
  //     Doppelung ("Angenehme Luft · Angenehm") und ist wieder raus.

  // (b) Barometrische Tendenz ueber die naechsten ~3 h. Die Sparkline zeigt die FORM,
  //     nicht die Zahl — und "faellt um 4 hPa" ist die Aussage, die Wetter ankuendigt.
  //     Gegen fehlende Stundenwerte abgesichert (die MET-Norway-Reserve fuehrt keinen
  //     Luftdruck je Stunde).
  const nowMs = new Date(c.time).getTime();
  const withP = forecast.hourly.filter((h) => Number.isFinite(h.pressure));
  const iNow = withP.findIndex((h) => new Date(h.time).getTime() >= nowMs);
  const pNow = iNow >= 0 ? withP[iNow].pressure : undefined;
  const pNext = iNow >= 0 && withP[iNow + 3] ? withP[iNow + 3].pressure : undefined;
  const pTrend = pNow != null && pNext != null ? pNext - pNow : null;
  const pressureSubs =
    pTrend != null && Math.abs(pTrend) >= 0.6
      ? [`${pTrend > 0 ? "+" : "−"}${fmtNum(Math.abs(Math.round(pTrend)), tag)} hPa / 3 h`]
      : undefined;

  // (c) Sichtweite-Spanne des Tages — dieselbe Bauform wie beim Wind.
  const visDayKm = forecast.hourly
    .filter((h) => h.time.slice(0, 10) === c.time.slice(0, 10) && Number.isFinite(h.visibility) && (h.visibility ?? 0) > 0)
    .map((h) => (h.visibility as number) / 1000);
  const visLo = visDayKm.length ? Math.min(...visDayKm) : null;
  const visHi = visDayKm.length ? Math.max(...visDayKm) : null;
  const visSubs =
    hasVis && visLo != null && visHi != null && visHi > visLo
      ? [`${t("chart.low")} ${fmtNum(Math.round(toDistance(visLo, units)), tag)} · ${t("chart.high")} ${fmtNum(Math.round(toDistance(visHi, units)), tag)} ${dist}`]
      : undefined;
  // Intraday pressure trend for the pressure card's mini chart (hourly pressure is
  // provider-optional, so filter to the finite points and anchor at the live read).
  const pSeries = [c.pressure, ...hSlice.map((h) => h.pressure)].filter(
    (p): p is number => typeof p === "number" && Number.isFinite(p),
  );
  // Wind und Luftfeuchtigkeit stehen benannt da, weil auf kleinen Ansichten EINE Kachel
  // beide traegt — dort ist die Reihenfolge im Raster nicht das, was sie zusammenhaelt.
  const windChip: Chip = { icon: Wind, label: t("m.wind"), value: `${fmtSpeed(c.windSpeed, units, tag)} ${spd}`, accent: METRIC.wind, subs: windSubs, level: factLevel("wind", c.windSpeed), desc: "wind", viz: "compass", dir: c.windDirection, wide: true };
  const feuchteChip: Chip = { icon: Droplets, label: t("m.humidity"), value: fmtPercent(c.humidity, tag), accent: METRIC.humidity, level: factLevel("humidity", c.humidity), desc: "humidity", viz: "ring", ringVal: c.humidity };
  // Das zweite Paar. Beide sind zweitrangig, stehen also erst hinter "Mehr" — und auf kleinen
  // Ansichten dann gemeinsam in einer Karte statt als zwei halbe.
  const taupunktChip: Chip = { icon: Droplet, label: t("m.dewPt"), value: fmtTemp(dew, units, true, tag), accent: METRIC.dew, level: factLevel("temp", dew), desc: "dew", sekundaer: true };
  const sichtChip: Chip = {
    icon: Eye,
    label: t("m.visibility"),
    value: hasVis ? `${fmtNum(Math.round(toDistance(visKm, units)), tag)} ${dist}` : t("lbl.unavailable"),
    accent: METRIC.visibility,
    subs: visSubs,
    level: hasVis ? factLevel("visibility", visKm) : undefined,
    desc: hasVis ? "visibility" : undefined,
    viz: hasVis ? "scale" : undefined,
    frac: hasVis ? Math.min(1, visKm / 20) : 0,
    fallback: !hasVis,
    sekundaer: true,
    stillesBand: true,
  };
  const chips: Chip[] = [
    windChip,
    feuchteChip,
    taupunktChip,
    { icon: GaugeIcon, label: t("m.pressure"), value: `${fmtNum(Math.round(c.pressure), tag)} hPa`, accent: METRIC.pressure, subs: pressureSubs, level: factLevel("pressure", c.pressure), desc: "pressure", viz: pSeries.length >= 2 ? "sparkline" : undefined, series: pSeries, wide: true, sekundaer: true, stillesBand: true },
    sichtChip,
    // Die Bewoelkung faellt auf kleinen Ansichten ganz weg, nicht nur hinter "Mehr". Sie ist
    // die einzige Kachel, deren WERT dort nicht mehr hineinpasst: neben dem Ring blieb von
    // "100 %" ein "100…" uebrig, und eine Kachel, die ihre eigene Zahl abschneidet, ist keine.
    // Verloren geht dabei nichts — der Wetterzustand ueber dem Raster sagt "Bedeckt", und das
    // ist dieselbe Auskunft in Worten. Auf grossen Ansichten bleibt sie hinter "Mehr" stehen,
    // dort ist die Kachel breit genug.
    { icon: Cloud, label: t("m.cloud"), value: fmtPercent(c.cloudCover, tag), accent: METRIC.cloud, level: factLevel("cloud", c.cloudCover), desc: "cloud", viz: "ring", ringVal: c.cloudCover, sekundaer: true, nurGross: true, stillesBand: true },
    // KEINE UV-Kachel mehr. Sie war die breiteste des Rasters — eigene Zeile, Farbverlaufs-
    // skala, Band-Pille und Schutzhinweis — und stand an den meisten Tagen fuer einen Wert,
    // der nichts verlangt: am 04.09.2026 zeigte /de "UV-INDEX 1 · Niedrig · Geringes Risiko
    // fuer die meisten Hauttypen". Eine ganze Kachelzeile, um zu sagen, dass nichts zu tun ist.
    //
    // Die Information ist nicht weg, sie ist bedingt geworden: TodayInsights ("HEUTE") fuehrt
    // den UV-HOECHSTWERT des Tages samt Uhrzeit, aber erst ab Index 3 — also genau dann, wenn
    // er eine Entscheidung beeinflusst. Wer mehr will, hat /uv-index in der Navigation.
    //
    // Der Schutzhinweis (uv.adviceHigh/Low) faellt damit von der Uebersicht weg. Bei Index 1
    // sagte er ohnehin nur "geringes Risiko"; ab 3 steht der Wert in HEUTE und die volle
    // Empfehlung auf der UV-Ansicht.
  ];

  // „Hier ist alles, was wir haben" gegen „hier ist, was du jetzt brauchst". Wind und
  // Luftfeuchtigkeit beantworten die Frage, mit der jemand die Seite oeffnet; Taupunkt,
  // Luftdruck (samt Trend), Sichtweite und Bewoelkungsgrad beantworten eine, die er selten
  // stellt — und der Wetterzustand im Kopf sagt die Bewoelkung ohnehin schon.
  //
  // Sie sind nicht geloescht, nur eingeklappt. Beide Beschriftungen sind vorhandene
  // Shell-Schluessel in allen 34 Sprachen (nav.more / act.close), also kein erfundener Text.
  // Der Kopfbereich ist eine Client-Komponente und laeuft nur auf der geolocation-gegateten
  // Uebersicht — hier verschwindet nichts aus einem indexierten Dokument.
  const sichtbareChips = detailsOffen ? chips : chips.filter((ch) => !ch.sekundaer);
  const versteckte = chips.length - sichtbareChips.length;

  // Auf grossen Ansichten fuellen Wind (zwei Spalten) und Luftfeuchtigkeit (eine) drei der
  // vier Spalten. Die vierte stand leer. Sie bekommt eine der eingeklappten Metriken —
  // eingeklappt wurden sie wegen der LAENGE der Seite auf dem Telefon, und dort bleibt es
  // dabei: die Zusatzkachel ist `max-sm:hidden`.
  //
  // Sichtweite zuerst, weil sie als einzige der vier etwas sagt, das sonst nirgends auf der
  // Uebersicht steht: Nebel und Dunst. Taupunkt doppelt die Schwuel-Pille der
  // Luftfeuchtigkeit, Bewoelkung den Wetterzustand in der Kopfzeile. Fehlt die Sichtweite
  // beim Anbieter (dann traegt sie kein `desc`), rueckt der Taupunkt nach — eine Kachel, die
  // "nicht verfuegbar" sagt, ist als Lueckenfueller schlechter als gar keine.
  //
  // Nur solange die Details ZU sind: offen steht sie ohnehin im Raster und stuende sonst
  // zweimal da.
  const zusatzChip = detailsOffen
    ? undefined
    : chips.find((ch) => ch.sekundaer && !ch.wide && ch.desc === "visibility") ??
      chips.find((ch) => ch.sekundaer && !ch.wide && !ch.fallback);

  // The displayed city name (localized + canonical) — reused for the heading and to
  // decide whether the region line would just repeat it (city-states).
  const heroCity = localizedCity(canonicalCityName(place.name, { admin1: place.admin1, countryCode: place.countryCode, lon: place.longitude }), code);

  return (
    <GlassCard strong edge="aurora" className="overflow-hidden" padded={false}>
      <div className="relative p-5 sm:p-7">
        <motion.div
          initial={reduce ? false : { y: 10 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-start justify-between gap-4"
        >
          <div className="min-w-0">
            {/* The visible city name is the hero's section heading (h2), NOT the page h1 — the
                semantic page h1 is the keyword-rich sr-only intro in HomeBody. Keeping this an h2
                gives a sequential h1 (page) → h2 (city) → h3 (card labels) hierarchy and a single
                h1, fixing the a11y "non-sequential headings" flag without changing the visual. */}
            <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              {heroCity}
              {placeContext(place) && (
                // Parent city / locality for a district or surrounding (e.g. "Enkheim,
                // Frankfurt am Main") — lighter weight, wraps to its own line when long.
                <span className="font-normal text-ink-soft">, {placeContext(place)}</span>
              )}
            </h2>
            <p className="mt-0.5 text-sm text-ink-soft">
              {/* Region is dropped when it just repeats the city (Berlin/Hamburg/Bremen). */}
              {[regionIfNotCity(place.admin1, heroCity, code), localizedCountry(place.countryCode, code, place.country)].filter(Boolean).join(", ")}
            </p>
            <p className="mt-0.5 text-xs text-ink-dim" suppressHydrationWarning>
              {dateStr} · {timeStr} {t("lbl.local")}
            </p>
            {/* Reserve the sun-countdown line's height whether or not it is present:
                it is mount-gated (needs the client wall clock, so `sunNext` is null on
                the SSR + first client render), and without a reserved slot it pops in
                after hydration and pushes the hero — including the LCP temperature just
                below — down. That is a small but GUARANTEED above-the-fold layout shift
                on every visit. The fixed min-height keeps SSR, first paint and the
                post-mount state dimensionally identical. */}
            <div className="mt-1 min-h-[1.25rem]">
              {sunNext && (
                <p className="flex items-center gap-1.5 text-xs text-ink-dim" suppressHydrationWarning>
                  <sunNext.Icon className={`size-3.5 shrink-0 ${sunNext.cls}`} aria-hidden="true" />
                  <span className="tnum">{sunNext.label} · {sunNext.dur}</span>
                </p>
              )}
            </div>
          </div>
          <AnimatedWeatherIcon
            code={c.weatherCode}
            isDay={c.isDay}
            temp={c.temperature}
            windSpeed={c.windSpeed}
            label={conditionLabel(info.kind, code)}
            className="accent-glow size-20 shrink-0 text-ink sm:size-24"
          />
        </motion.div>

        {/* @container: die Modell-Pille darunter entscheidet nach DIESER Breite, ob sie einzeilig passt. */}
        <div className="@container mt-2 flex flex-wrap items-end gap-x-6 gap-y-2">
          <motion.div
            initial={reduce ? false : { scale: 0.97 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5, delay: 0.05 }}
            // dir=ltr keeps the number-then-unit order (23 °C) so the unit sits to the
            // RIGHT of the value even on ar/fa (RTL) — otherwise flex reverses it to the left.
            dir="ltr"
            className="flex items-start"
          >
            {/* PROPORTIONAL figures here (no tnum): tabular digits pad a thin "1" to a full
                cell, so "11" left a big gap before the unit while "22" hugged it — the °C/°F
                looked randomly placed per value. Proportional lets the unit sit right against
                the real digits for ANY number (11, 22, 100, -5). ms-1 gives it a hair of air. */}
            <span className={hotCls("text-[5.5rem] font-light leading-[0.85] tracking-tighter text-ink sm:text-[6.5rem]", c.temperature)} style={hotStyle(c.temperature)}>
              {/* immediate: this is the LCP element — on the server-seeded first paint it must show
                  the real temperature, not tween up from 0°. It still counts up when the value
                  CHANGES (anchor → the visitor's city). */}
              {/* animateChange={false}: the anchor → visitor's-city swap must NOT run the 0.9 s
                  count-up tween on the LCP element — it churned the biggest text (72 → 70 → 60 in
                  the filmstrip) and added main-thread work during the late mobile swap. The number
                  snaps to each value; `immediate` still gives a meaningful SSR value. */}
              <CountUp value={c.temperature} format={(n) => fmtTemp(n, units, false, tag)} duration={0.9} immediate animateChange={false} />
            </span>
            <span className="ms-1 mt-3 text-xl font-medium text-ink-soft">{u}</span>
          </motion.div>

          <div className="pb-2">
            <div className="text-xl font-medium text-ink">{conditionLabel(info.kind, code)}</div>
            <div className="flex items-center gap-2 text-sm text-ink-soft">
              <span>
                {t("lbl.feelsLike")} <span className="tnum">{fmtTemp(c.apparentTemperature, units, true, tag)}</span>
              </span>
              {Math.abs(feelsDeltaC) >= 1 && (
                <span className={`tnum text-xs font-semibold ${feelsDeltaC > 0 ? "text-hot" : "text-cold"}`}>
                  {feelsDeltaDisp > 0 ? "+" : ""}{fmtNum(feelsDeltaDisp, tag)}°
                </span>
              )}
            </div>
            {confidence !== "unknown" && (
              // Einzeilig war die Pille bis zu 315 px breit (vi; sv 296, de 294), die Zeile auf einem
              // 360-px-Telefon hat 286 — die Pille brach MITTEN im Ausdruck um ("… · Mittlere" /
              // "Zuverlässigkeit"). Jetzt:
              //  - Unter 24rem Zeilenbreite stehen Titel und Stufe untereinander, ohne Trennpunkt;
              //    die Pille ist dann so breit wie der laengere Teil (vi 206 px).
              //  - Darueber einzeilig. Bricht sie dort doch um (Textzoom, Mindestschriftgroesse), dann
              //    am Trennpunkt: Er sitzt im Negativrand der Stufe und wird am Zeilenanfang von
              //    overflow-x-clip abgeschnitten.
              //  - rounded-[11px] ist einzeilig eine volle Kapsel (Hoehe ~20 px), zweizeilig ein
              //    abgerundetes Rechteck statt eines Stadions; der Punkt bleibt auf der ersten Zeile.
              <div
                className={`mt-1.5 inline-flex max-w-full items-start gap-1.5 rounded-[11px] px-2 py-0.5 text-[11px] font-semibold ${confCls}`}
                title={t("conf.modelAgreement")}
              >
                <span className="flex h-[1lh] shrink-0 items-center" aria-hidden="true">
                  <span className="size-1.5 rounded-full bg-current" />
                </span>
                <span className="flex min-w-0 flex-wrap gap-x-[0.9em] overflow-x-clip @max-sm:flex-col">
                  <span>{t("conf.modelAgreement")}</span>
                  <span className="-ms-[0.9em] flex @max-sm:ms-0">
                    <span className="w-[0.9em] shrink-0 text-center @max-sm:hidden" aria-hidden="true">
                      ·
                    </span>
                    <span>{t(confidenceLabelKey(confidence))}</span>
                  </span>
                </span>
              </div>
            )}
            {today && (
              <>
                <div className="mt-1 flex items-center gap-3 text-sm text-ink-soft">
                  <span className={hotCls("tnum flex items-center gap-1", today.tempMax)} style={hotStyle(today.tempMax)}>
                    <ArrowUp className="size-3.5 text-hot" />
                    {fmtTemp(today.tempMax, units, true, tag)}
                  </span>
                  <span className="tnum flex items-center gap-1">
                    <ArrowDown className="size-3.5 text-cold" />
                    {fmtTemp(today.tempMin, units, true, tag)}
                  </span>
                </div>
                {today.tempMax > today.tempMin && (
                  <div className="relative mt-1.5 h-1 w-full max-w-[150px] overflow-hidden rounded-full bg-veil" aria-hidden="true">
                    {/* Static position (was an animated `left` — a NON-composited layout
                        animation flagged by Lighthouse; #6.1). The dot lands at exactly the
                        same spot, only the slide-in is dropped. */}
                    <span
                      className="absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full"
                      style={{ background: BRAND, boxShadow: `0 0 6px ${BRAND}`, left: `${hiLoFrac * 100}%` }}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* KEIN 12-Stunden-Temperaturverlauf mehr. Er war eine 40 px hohe Linie ohne Achse,
            ohne Beschriftung und ohne Zahlen — zwei Kurven, die auf der Uebersicht fast immer
            flach nebeneinander lagen, plus eine zweizeilige Legende, um zu erklaeren, welche
            welche ist. Wer den Verlauf wirklich lesen will, hat die Stundenprognose direkt
            darunter: dieselben Stunden, aber mit Uhrzeit, Grad und Symbol.
            (Der Scrub-Tooltip verlangte dafuer eine Interaktion, die auf dem Telefon niemand
            findet, und den geraeumten Platz braucht der Kopfbereich besser fuer das, was ohne
            Erklaerung lesbar ist.) */}

        {/* Auto-fit columns: each tile is at least wide enough for a long metric
            label (e.g. German "Luftfeuchtigkeit"), so the panel is never narrower
            than its text — it just packs fewer columns on smaller screens. The
            label sits on its OWN row (full tile width, not competing with the
            icon) with compact tracking, and wraps (never clips) as a final
            safeguard at any width / in any language. */}
        <motion.div
          className="mt-4 grid grid-cols-2 gap-2.5 sm:mt-6 sm:grid-cols-4 sm:gap-3 [grid-auto-flow:row_dense]"
          variants={GRID_V}
          initial={reduce ? false : "hidden"}
          animate="show"
        >
          {/* KLEINE ANSICHTEN: je zwei Metriken in einer Karte. Einzeln gestellt lief der
              Wind ueber die volle Breite und die Luftfeuchtigkeit darunter fuellte eine halbe
              Zeile — die andere Haelfte blieb leer, auf einer Seite, die ohnehin zu lang war.
              Dasselbe galt fuer Taupunkt und Sichtweite, sobald jemand "Mehr" antippte.
              Gewechselt wird per CSS, nicht per JavaScript: beide Fassungen stehen im HTML,
              also stimmt schon der erste Anstrich und nichts springt nach der Hydration. */}
          <PaarKarte links={windChip} rechts={feuchteChip} code={code} reduce={reduce} />
          {detailsOffen && <PaarKarte links={taupunktChip} rechts={sichtChip} code={code} reduce={reduce} />}
          {sichtbareChips.map((chip) => (
            <Kachel
              key={chip.label}
              chip={chip}
              code={code}
              reduce={reduce}
              // Was auf dem Telefon in einer Paarkarte steckt, gibt es hier nicht noch einmal;
              // was `nurGross` traegt, dort ueberhaupt nicht.
              className={
                chip === windChip || chip === feuchteChip || chip === taupunktChip || chip === sichtChip || chip.nurGross
                  ? "max-sm:hidden"
                  : ""
              }
            />
          ))}
          {zusatzChip && <Kachel chip={zusatzChip} code={code} reduce={reduce} className="max-sm:hidden" />}
        </motion.div>
        {versteckte > 0 || detailsOffen ? (
          <DisclosureButton
            open={detailsOffen}
            onToggle={() => setDetailsOffen((v) => !v)}
            labelMore={t("nav.more")}
            labelLess={showLessLabel(code)}
            className="mt-2.5 self-start"
          />
        ) : null}
      </div>
    </GlassCard>
  );
}
