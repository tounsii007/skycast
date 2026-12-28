"use client";

import { Fragment, useEffect, useState, type ReactNode } from "react";
import { m as motion } from "framer-motion";
import {
  Bug,
  ChevronDown,
  CloudFog,
  CloudLightning,
  CloudRain,
  Compass,
  Droplets,
  Flame,
  Leaf,
  Plane,
  Scissors,
  Snowflake,
  Sprout,
  Sun,
  SunMedium,
  Thermometer,
  TrendingDown,
  TrendingUp,
  MoveRight,
  Waves,
  Wind,
  type LucideIcon,
} from "lucide-react";
import { getProfessional, BAND, type ProInsights } from "@/lib/professional";
import { UV_BAND_BREAKS } from "@/lib/weather/uv-scale";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { compass, fmtClock, fmtNum, fmtPercent, fmtSpeed, fmtTemp, tempInk, toDistance, unitsFor } from "@/lib/units";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";
import { IconTile } from "@/components/ui/IconTile";
import { Gauge } from "@/components/ui/Gauge";
import { Sparkline } from "@/components/ui/Sparkline";
import { BarSeries } from "@/components/ui/BarSeries";
import { WindRose } from "@/components/ui/WindRose";
import { CountUp } from "@/components/ui/CountUp";
import { ErrorState } from "@/components/ui/ErrorState";
import { StaleBadge } from "@/components/ui/StaleBadge";
import { fetchWithLkg } from "@/lib/lkg";
import { Skeleton } from "@/components/ui/Skeleton";
import { AdRectangle } from "@/components/ads";
import { BRAND, ACCENTS, tint } from "@/lib/colors";
import { cn } from "@/lib/cn";
import { useLocationGate } from "@/lib/location-gate";
import { useSmallViewport } from "@/lib/use-small-viewport";
import { SECTION_DEFAULT, SECTION_KEY, mergeStoredSections, sectionIsOpen } from "./pro-sections";
import { labelSep } from "@/lib/i18n-punctuation";

// Aviation flight categories are international ICAO/FAA abbreviations (VFR,
// MVFR, IFR, LIFR) — not translated, but their color comes from the shared ramp.
const CAT_COLOR: Record<string, string> = {
  VFR: BAND.good,
  MVFR: BAND.info,
  IFR: BAND.bad,
  LIFR: BAND.extreme,
};

// Die CAPE-Stufen des Gewitterrisikos als Referenzbaender hinter der Kurve.
//
// Die Karte nannte den Spitzenwert ("1.842 J/kg") und daneben ein Stufenwort — die KURVE aber
// lief gegen nichts: ob 1.842 knapp ueber der Schwelle liegt oder weit darueber, und wann im
// Zeitraum die Reihe eine Stufe ueberschreitet, war ihr nicht anzusehen. Mit den Baendern wird
// die Stufe zu einer HOEHE im Diagramm: wo die Kurve ins naechste Band steigt, steht die
// Uhrzeit darunter.
//
// Die Schwellen sind dieselben wie in professional.ts (250 / 500 / 1000 / 2500 J/kg); wandern
// sie dort, muessen sie hier mitwandern. Die Obergrenze des letzten Bandes ist bewusst weit
// oberhalb jedes realen Wertes — die y-Abbildung der Sparkline klemmt sie auf den Kartenrand.
const STORM_BANDS = [
  { from: 250, to: 500, color: BAND.info, opacity: 0.08 },
  { from: 500, to: 1000, color: BAND.warn, opacity: 0.08 },
  { from: 1000, to: 2500, color: BAND.bad, opacity: 0.08 },
  { from: 2500, to: 100000, color: BAND.extreme, opacity: 0.1 },
];

// Die WHO-Baender des UV-Index hinter der Tageskurve.
//
// Dieselbe Luecke wie beim Gewitterrisiko: die Rundanzeige nannte das Band ("Hoch"), die Kurve
// daneben lief gegen nichts. Mit den Baendern liest man ab, ab WELCHER Stunde der Schutzbedarf
// wechselt — und das ist bei UV die eigentliche Auskunft.
//
// Die Schwellen kommen aus der geteilten Tabelle (lib/weather/uv-scale), nicht aus einer
// fuenften Abschrift: sie sind WHO/WMO und nicht auslegungsfaehig. Das letzte Band ist nach
// oben offen; die y-Abbildung der Sparkline klemmt es auf den Kartenrand.
const UV_BAND_COLORS = [BAND.good, BAND.warn, BAND.high, BAND.bad, BAND.extreme];
const UV_BANDS_CHART = UV_BAND_BREAKS.map((from, i) => ({
  from,
  to: UV_BAND_BREAKS[i + 1] ?? 100,
  color: UV_BAND_COLORS[i + 1],
  opacity: 0.09,
}));

// Wind-speed (km/h) → colour ramp for the rose petals: calm→gale.
const windColor = (kmh: number) =>
  kmh >= 50 ? ACCENTS.bad : kmh >= 28 ? ACCENTS.warn : kmh >= 12 ? BRAND : ACCENTS.teal;

// Signature easing used across the app's entrance animations.
const EASE = [0.2, 0.8, 0.2, 1] as const;
const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};
const card = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } },
};

export function ProBoard() {
  const { place, units } = useLocation();
  const { t, tag } = useLocale();
  const [data, setData] = useState<ProInsights | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [staleTs, setStaleTs] = useState<number | null>(null);
  const [nonce, setNonce] = useState(0);

  // Einklappbare Gruppen — nur auf dem Telefon. `useSmallViewport` antwortet auf dem Server und
  // durch die Hydration hindurch `false`; das ist hier gefahrlos, weil das Board server-seitig
  // ohnehin nur Platzhalter zeichnet (geolocation-gated) und es keine Auslieferung gibt, die
  // nach der Hydration zusammenfallen koennte.
  const small = useSmallViewport();
  // Die Wahl ueberdauert den Besuch: wer auf dem Profi-Board regelmaessig nach dem Flugwetter
  // sieht, klappt es EINMAL auf.
  //
  // Gelesen wird beim ANLEGEN des Zustands, nicht in einem Effekt. Das ist hier gefahrlos,
  // obwohl `localStorage` auf dem Server fehlt: solange die Daten nicht da sind, zeichnet das
  // Board nur Platzhalter und kehrt vorher zurueck — der Wert beruehrt also nichts, was
  // hydriert wird. Ein Effekt mit `setState` waere das Gegenteil von gefahrlos: er zeichnet
  // erst die Vorgabe und raeumt sie dann weg (und `react-hooks/set-state-in-effect` verbietet
  // ihn zu Recht).
  const [openSections, setOpenSections] = useState<Record<string, boolean>>(() => {
    try {
      if (typeof localStorage === "undefined") return SECTION_DEFAULT;
      const raw = localStorage.getItem(SECTION_KEY);
      return raw ? mergeStoredSections(SECTION_DEFAULT, JSON.parse(raw)) : SECTION_DEFAULT;
    } catch {
      /* privates Fenster, gesperrter Speicher, kaputtes JSON — die Vorgabe traegt */
      return SECTION_DEFAULT;
    }
  });
  const toggleSection = (id: string) =>
    setOpenSections((vorher) => {
      const naechste = { ...vorher, [id]: !vorher[id] };
      try {
        localStorage.setItem(SECTION_KEY, JSON.stringify(naechste));
      } catch {
        /* nicht speichern zu koennen darf das Aufklappen nicht verhindern */
      }
      return naechste;
    });
  /** Ab `sm` ist jede Gruppe offen und ihr Kopf kein Schalter (siehe pro-sections). */
  const sectionOpen = (id: string) => sectionIsOpen(id, openSections, small);

  // Never fetch for the San-Francisco placeholder — wait for the real place.

  const deferred = useLocationGate(place.latitude, place.longitude);


  useEffect(() => {

    if (deferred) return;
    const ctrl = new AbortController();
    queueMicrotask(() => {
      if (ctrl.signal.aborted) return;
      const memKey = `pro:${place.latitude.toFixed(3)},${place.longitude.toFixed(3)}`;
      setLoading(true);
      setError(false);
    // Stale-while-error: on a rate-limited / network failure, serve the last good
    // board (flagged stale) instead of blanking; only a first-ever load with no cache
    // shows the recoverable error card.
    fetchWithLkg(memKey, () => getProfessional(place.latitude, place.longitude, ctrl.signal))
      .then(({ data, staleTs }) => {
        setStaleTs(staleTs);
        setData(data);
      })
      .catch((e) => {
        if (e?.name === "AbortError") return; // superseded / unmounted
        setError(true);
      })
        .finally(() => setLoading(false));
    });
    return () => ctrl.abort();
  }, [deferred, place.latitude, place.longitude, nonce]);

  if (error && !data) {
    return <ErrorState onRetry={() => setNonce((x) => x + 1)} examplePlace={place} />;
  }

  if (loading || !data) {
    // Der Ladezustand bildet den AUFBAU ab, den er ersetzt: die breite Stundenkarte, dann zwei
    // Sektionen mit ihrer Trennlinie und je drei Karten. Fuenf gleich hohe graue Kaesten in
    // einem Raster hatten mit dem, was danach kommt, nichts gemeinsam — die Seite sprang beim
    // Eintreffen der Daten in eine voellig andere Form. Kein Text, also keine Uebersetzung.
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
        <Skeleton className="h-40 rounded-3xl glass sm:col-span-2 lg:col-span-3" />
        {[0, 1].map((sec) => (
          <Fragment key={sec}>
            <div className="col-span-full mt-4 flex items-center gap-3">
              <Skeleton className="h-3.5 w-28 rounded-full" />
              <span
        aria-hidden="true"
        className="h-px flex-1 rounded-full"
        // Ein fester Weisston: im hellen Thema lag weiss bei 15 % auf einem fast weissen
        // Grund und die Trennlinie war schlicht nicht da (gemessen 30.09.2026 auf /de bei
        // 1440 px, helles Thema). Das Rand-Token dreht sich mit dem Thema mit.
        style={{ background: "linear-gradient(to right, var(--color-border-strong), transparent)" }}
      />
            </div>
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-60 rounded-3xl glass" />
            ))}
          </Fragment>
        ))}
      </div>
    );
  }

  const { solar, wind, agri, garden, aviation, marine, degreeDays, fire, uv, storm, vpd, fog, outlook } = data;
  // Localized wall-clock labels parallel to every series (all start at the
  // current hour), so the Sparkline scrub tooltip can show "value · time".
  const hourLabels = data.times.map((s) => fmtClock(s, tag));
  // Tageslicht, auf die Laenge der jeweiligen Reihe zugeschnitten (die Karten zeichnen 24, 12
  // oder 6 Stunden aus demselben Zeitraster). Ist die Reihe laenger als die Tageslichtdaten —
  // etwa die Platzhalterreihe [0,0] ohne Antwort der Quelle —, entfaellt das Band, statt es
  // gegen die falschen Stunden zu legen.
  const dayl = (len: number) => (data.isDay.length >= len ? data.isDay.slice(0, len) : undefined);
  // Solarstrahlung als Anteil der Nennleistung: 1.000 W/m² sind die
  // Standard-Testbedingungen einer PV-Anlage, also ist W/m² geteilt durch zehn der
  // Prozentwert. Erst damit steht die Solarkurve auf derselben Achse wie die
  // Windauslastung, die genau dasselbe schon ist.
  const solarShare = solar.series.map((v) => v / 10);

  // Aggregate-strip derivations: the next-hours temperature tiles + the 24h
  // precipitation-window bars share the outlook block's localized hour labels.
  const outlookLabels = outlook.times.map((s) => fmtClock(s, tag));
  // The next six hours (v1.26.5). The card showed a 48-cell ribbon whose cells carried no
  // numbers plus three daypart tiles; it now shows the six hours themselves, each with its
  // temperature, and names the low and the high with their hour.
  const next = outlook.temp.slice(0, 6);
  const nextMax = next.length ? next.indexOf(Math.max(...next)) : -1;
  const nextMin = next.length ? next.indexOf(Math.min(...next)) : -1;
  const flat = nextMax < 0 || next[nextMax] === next[nextMin];
  const pop24 = outlook.pop.slice(0, 24);
  const popPeak = pop24.length ? Math.max(...pop24) : 0;
  // Wind-rose prevailing direction (the sector the wind blew from most often).
  const prevailingIdx = wind.rose.reduce((b, r, i, a) => (r.freq > a[b].freq ? i : b), 0);
  const prevailingDir = compass(prevailingIdx * 22.5, tag);
  const prevailingSpeed = wind.rose[prevailingIdx]?.speed ?? 0;
  const roseTotal = wind.rose.reduce((s, r) => s + r.freq, 0) || 1;
  const prevailingShare = Math.round(((wind.rose[prevailingIdx]?.freq ?? 0) / roseTotal) * 100);
  const u = unitsFor(units, tag);
  const spd = u.speed;      // "km/h" | "км/ч" | "km/t" | … | "mph"
  const distLabel = u.distance; // "km" | "км" | "mi"

  const visibility = toDistance(aviation.visibilityKm, units);
  const waveImperial = units === "imperial";
  const waveValue = waveImperial ? marine.waveHeight * 3.28084 : marine.waveHeight;
  const waveUnit = waveImperial ? t("pro.unit.ft") : t("pro.unit.m");

  const ddTrend =
    degreeDays.trend === "rising"
      ? t("pro.dd.trendRising")
      : degreeDays.trend === "falling"
        ? t("pro.dd.trendFalling")
        : t("pro.dd.trendSteady");
  const ddMode = degreeDays.mode === "heating" ? t("pro.dd.modeHeating") : t("pro.dd.modeCooling");

  // Garden verdicts → localized text + a status colour from the shared band ramp.
  const gWater =
    garden.water === "yes" ? { text: t("pro.garden.waterYes"), color: BAND.high }
      : garden.water === "no" ? { text: t("pro.garden.waterNo"), color: BAND.good }
        : { text: t("pro.garden.waterMaybe"), color: BAND.info };
  const gFungus =
    garden.fungusRisk === "high" ? { text: t("pro.garden.fungusHigh"), color: BAND.bad }
      : garden.fungusRisk === "moderate" ? { text: t("pro.garden.fungusMod"), color: BAND.warn }
        : { text: t("pro.garden.fungusLow"), color: BAND.good };

  return (
    <>
      {staleTs != null && (
        <div className="mb-3 flex justify-end">
          <StaleBadge ts={staleTs} />
        </div>
      )}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="flex flex-col gap-4"
      >
      {/* Die naechsten sechs Stunden — eine Temperaturkurve ueber die volle Breite, darunter die
          sechs Stunden als Achsenkacheln.
          VORHER standen hier nur die sechs Kacheln, jede mit einem 24 px breiten Farbstrich, und
          darunter eine Zeile, die Tief und Hoch mit ihrer Stunde ein ZWEITES Mal nannte. Auf
          1440 px war jede Kachel 330 px breit fuer eine zweistellige Zahl, und der Verlauf — die
          eigentliche Auskunft einer Stundenvorhersage — war auf sechs Farbstriche verteilt, die
          nebeneinander keine Linie ergeben. Jetzt traegt die Kurve die Form, die Kacheln tragen
          die Zahlen, und die Kurve beschriftet Tief und Hoch selbst (Sparkline-Vorgabe) — die
          doppelte Fusszeile entfaellt. */}
      <motion.div variants={card}>
        {/* `strong` — die EINE betonte Karte des Boards.
            Im Haus steht diese Glasstufe fuer die Leitkarte einer Ansicht (Uebersicht:
            KI-Karte und Warnungen). Auf dem Profi-Board trug sie bis v1.36.5 den „Ausblick
            Erneuerbare" — die ZWEITE Karte der ersten Gruppe, mitten im Raster. Damit gab es
            zwei Betonungen, die miteinander konkurrierten, und das Board las sich flach: alle
            sechzehn Fachkarten gleich laut, keine davon zuerst.
            Die Stundenkarte ist die Leitkarte: sie steht ueber allen Gruppen, laeuft ueber die
            volle Breite, bleibt auf dem Telefon immer sichtbar, und sie ist die einzige, die
            JEDEN angeht — die uebrigen fuenfzehn sind Fachkarten. Alles andere bleibt leise. */}
        <GlassCard strong className="@container group flex h-full flex-col transition-[box-shadow,border-color] duration-300">
          <div className="flex items-center justify-between">
            <CardLabel>{t("pro.temp6.title")}</CardLabel>
            <IconTile icon={Thermometer} color={ACCENTS.warn} size="sm" />
          </div>
          <Sparkline
            values={next.length > 1 ? next : [0, 0]}
            daylight={outlook.isDay.length >= next.length ? outlook.isDay.slice(0, next.length) : undefined}
            restLabel={t("pro.dd.trendSteady")}
            color={ACCENTS.warn}
            height={72}
            strokeWidth={2.5}
            interactive
            dot={false}
            live={false}
            ariaLabel={t("pro.temp6.title")}
            times={outlookLabels}
            className="mt-3"
            formatValue={(n) => fmtTemp(n, units, true, tag)}
          />
          {/* Achsenkacheln: EINE Zeile unter der Kurve, auf deren Stuetzpunkte ausgerichtet. Die
              waermste und die kaelteste Stunde behalten ihren Ring — auf einem Telefon gibt es
              keinen Zeiger, der die Kurve abtasten koennte. */}
          <ol className="mt-1 grid grid-cols-6 gap-1.5" aria-label={t("pro.temp6.title")}>
            {next.map((v, i) => {
              const hi = !flat && i === nextMax;
              const lo = !flat && i === nextMin;
              return (
                <li
                  key={i}
                  className="inset-surface flex min-w-0 flex-col items-center gap-0.5 rounded-xl px-1 py-1.5"
                  // Die Auszeichnung der waermsten und der kaeltesten Stunde als INLINE-Stil,
                  // nicht als Klasse. `.inset-surface` steht ungelayert in globals.css und setzt
                  // Hintergrund UND Schatten; `bg-warn/10 ring-1 ring-warn/70` verlor dagegen
                  // jedes Mal. Am 30.09.2026 im Browser nachgemessen: alle sechs Kacheln trugen
                  // denselben berechneten Hintergrund, obwohl zwei die Klassen hatten. Der Ring
                  // war damit seit jeher unsichtbar, auch im Bestand.
                  // `outline` statt `box-shadow`, weil der Schatten der Vertiefung bleiben soll;
                  // `outline-offset: -1px` legt die Linie auf die Kante statt darum herum.
                  style={
                    hi || lo
                      ? {
                          background: tint(hi ? ACCENTS.warn : ACCENTS.cold, 12),
                          outline: `1px solid ${tint(hi ? ACCENTS.warn : ACCENTS.cold, 55)}`,
                          outlineOffset: -1,
                        }
                      : undefined
                  }
                >
                  <span className="tnum text-[10px] font-medium text-ink-dim">{outlookLabels[i]}</span>
                  <span className="tnum text-sm font-semibold leading-none" style={{ color: tempInk(v) }}>
                    {fmtTemp(v, units, false, tag)}°
                  </span>
                </li>
              );
            })}
          </ol>
        </GlassCard>
      </motion.div>

      <Section id="energy" label={t("pro.grp.energy")} tone={ACCENTS.mod} open={sectionOpen("energy")} collapsible={small} onToggle={() => toggleSection("energy")}>

      {/* Renewable summary */}
      <motion.div variants={card}>
        <GlassCard className="@container group flex h-full flex-col transition-[box-shadow,border-color] duration-300">
          <CardLabel as="h3">{t("pro.sec.renewable")}</CardLabel>
          {/* Modern dual 24h generation profile: solar (amber, filled area) and
              wind (cyan line) overlaid — each scaled to its own range so the
              SHAPE/timing of both renewables reads at a glance. */}
          {/* EINE Achse fuer beide Reihen — beide als Anteil ihrer NENNLEISTUNG in Prozent.

              Vorher lagen hier zwei y-Skalen uebereinander: Solarstrahlung in W/m² auf ihrer
              eigenen Spanne, Windauslastung in Prozent auf ihrer. Das ist der haeufigste
              Diagrammfehler ueberhaupt, und zwar kein kosmetischer: wo zwei Skalen willkuerlich
              uebereinandergelegt werden, behauptet das Bild einen Zusammenhang, der in den
              Daten nicht steht. Der Kreuzungspunkt der beiden Kurven kam allein daher, wie die
              Achsen zufaellig zueinander standen — nicht daher, dass Wind und Sonne dort
              gleich viel liefern.

              Die gemeinsame Groesse ist nicht erfunden, sondern die der Branche: die
              Solarstrahlung geteilt durch die 1.000 W/m² der Standard-Testbedingungen ergibt
              den Anteil der Nennleistung einer PV-Anlage — genau das, was der
              Kapazitaetsfaktor beim Wind schon ist. 675 W/m² sind damit 68 % und stehen neben
              40 % Windauslastung auf DERSELBEN Achse. Die absoluten W/m² bleiben in der
              Sprechblase und auf der Solarkarte daneben. */}
          {/* Der Behaelter muss selbst wachsen, sonst hat die Kurve darin nichts zu fuellen. */}
          <div className="relative mt-3 flex min-h-0 flex-1 flex-col">
            <Sparkline
              values={solarShare.length ? solarShare : [0, 0]}
              daylight={dayl(solarShare.length)}
              color={ACCENTS.mod}
              height={60}
              grow
              interactive
              ariaLabel={t("pro.sec.renewable")}
              times={hourLabels}
              zeroBaseline
              dot={false}
              live={false}
              formatValue={(n) => fmtPercent(Math.round(n), tag)}
              overlaySeries={{
                values: wind.series.length ? wind.series : [0, 0],
                color: BRAND,
                sharedScale: true,
                // KEINE eigenen Hoch-/Tief-Marken fuer die zweite Reihe. Auf einer gemeinsamen
                // Achse liegt die schwaechere Reihe nah an der Null, und ihre beiden Marken
                // landen dort, wo die staerkere ihre Tiefpunkte hat — vier Beschriftungen auf
                // zwei Zentimetern, die einander ueberschreiben. Beschriftet wird sparsam und
                // an der Reihe, um die es geht; die zweite traegt Legende und Sprechblase.
              }}
              tip={(i) => ({
                label: hourLabels[i],
                // In der Sprechblase steht der Anteil UND der Rohwert — die gemeinsame Achse
                // nimmt der Kurve die Einheit, nicht der Auskunft.
                value: `${fmtPercent(Math.round(solarShare[i] ?? 0), tag)} · ${fmtNum(Math.round(solar.series[i] ?? 0), tag)} W/m²`,
                accent: ACCENTS.mod,
                delta: `${fmtPercent(Math.round(wind.series[i] ?? 0), tag)} · ${t("pro.sec.wind")}`,
                deltaColor: BRAND,
              })}
            />
          </div>
          <div className="mt-1.5 flex items-center gap-4 text-[10px] text-ink-dim">
            <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-mod" />{t("pro.sec.solar")}</span>
            <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-brand" />{t("pro.sec.wind")}</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">
            {summaryText(t, solar.kWhPerKWp, wind.avgCF24h)}
          </p>
          <div className="mt-auto flex gap-2 pt-3">
            <div className="metric-tile flex-1 p-3 text-center">
              <div className="text-lg font-semibold text-mod">{fmtNum(solar.kWhPerKWp, tag, { maximumFractionDigits: 1, minimumFractionDigits: 1 })}</div>
              <div className="text-xs text-ink-dim hyphens-auto [overflow-wrap:break-word]">{t("pro.renewable.solar")}</div>
            </div>
            <div className="metric-tile flex-1 p-3 text-center">
              <div className="text-lg font-semibold text-brand">{fmtNum(Math.round(wind.avgCF24h * 100), tag)}%</div>
              <div className="text-xs text-ink-dim hyphens-auto [overflow-wrap:break-word]">{t("pro.renewable.wind")}</div>
            </div>
          </div>
        </GlassCard>
      </motion.div>

      {/* Solar */}
      <motion.div variants={card}>
        <GlassCard className="@container group flex h-full flex-col transition-[box-shadow,border-color] duration-300">
          <div className="flex items-center justify-between">
            <CardLabel as="h3">{t("pro.sec.solar")}</CardLabel>
            <IconTile icon={Sun} color={ACCENTS.mod} size="sm" />
          </div>
          <div className="mt-3 flex items-end gap-2">
            <span className="text-4xl font-semibold text-ink">
              <CountUp value={solar.kWhPerKWp} format={(n) => fmtNum(n, tag, { maximumFractionDigits: 1, minimumFractionDigits: 1 })} />
            </span>
            <span className="mb-1 text-sm text-ink-soft">{t("pro.solar.yield")}</span>
          </div>
          <Sparkline restLabel={t("pro.dd.trendSteady")} daylight={dayl(solar.series.length)} values={solar.series.length ? solar.series : [0, 0]} color={ACCENTS.mod} height={56} interactive ariaLabel={t("pro.sec.solar")} times={hourLabels} zeroBaseline grow className="mt-2" formatValue={(n) => `${fmtNum(Math.round(n), tag)} W/m²`} />
          <PeakNote lang={tag} label={t("pro.sec.solar")} values={solar.series} times={hourLabels} peakWord={t("chart.peak")} format={(n) => `${fmtNum(Math.round(n), tag)} W/m²`} />
          <div className="mt-auto grid grid-cols-3 gap-2 pt-2 text-center text-xs text-ink-dim">
            <div><div className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(Math.round(solar.nowGHI), tag)}</div>{t("pro.solar.now")}</div>
            <div><div className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(Math.round(solar.peakGHI), tag)}</div>{t("pro.lbl.peak")}</div>
            <div><div className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(solar.peakSunHours, tag, { maximumFractionDigits: 1, minimumFractionDigits: 1 })}</div>{t("pro.solar.sunHrs")}</div>
          </div>
        </GlassCard>
      </motion.div>

      {/* Wind energy */}
      <motion.div variants={card}>
        <GlassCard className="@container group flex h-full flex-col transition-[box-shadow,border-color] duration-300">
          <div className="flex items-center justify-between">
            <CardLabel as="h3">{t("pro.sec.wind")}</CardLabel>
            <IconTile icon={Wind} color={BRAND} size="sm" />
          </div>
          <div className="mt-3 flex items-end gap-2">
            <span className="text-4xl font-semibold text-ink">
              <CountUp value={wind.capacityFactorNow * 100} format={(n) => fmtNum(Math.round(n), tag)} />
            </span>
            <span className="mb-1 text-sm text-ink-soft">{t("pro.wind.capacityNow")}</span>
          </div>
          <Sparkline restLabel={t("pro.dd.trendSteady")} daylight={dayl(wind.series.length)} values={wind.series.length ? wind.series : [0, 0]} color={BRAND} height={56} interactive ariaLabel={t("pro.sec.wind")} times={hourLabels} zeroBaseline grow className="mt-2" formatValue={(n) => `${fmtNum(Math.round(n), tag)} %`} />
          <PeakNote lang={tag} label={t("pro.sec.wind")} values={wind.series} times={hourLabels} peakWord={t("chart.peak")} format={(n) => `${fmtNum(Math.round(n), tag)} %`} />
          <div className="mt-auto grid grid-cols-2 gap-2 pt-2 text-center text-xs text-ink-dim">
            <div><div className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtSpeed(wind.now100, units, tag)} {spd}</div>{t("pro.wind.hubWind")}</div>
            <div><div className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(Math.round(wind.avgCF24h * 100), tag)}%</div>{t("pro.wind.avg24h")}</div>
          </div>
        </GlassCard>
      </motion.div>

      {/* Wind direction — a 24h wind rose. Petal length = how often the wind blew
          from each sector; petal colour = mean speed. A NEW directional viz. */}
      <motion.div variants={card}>
        <GlassCard className="@container group flex h-full flex-col transition-[box-shadow,border-color] duration-300">
          <div className="flex items-center justify-between">
            <CardLabel as="h3">{t("m.wind")}</CardLabel>
            <IconTile icon={Compass} color={ACCENTS.cold} size="sm" />
          </div>
          {/* Stapelt sich, solange die KARTE schmaler als 20rem ist — nach ihrer eigenen Breite,
              nicht nach dem Viewport. Das ist hier der Unterschied: die Karten sind nicht auf
              dem Telefon am schmalsten, sondern bei genau 1024 px, wo `lg:` auf drei Spalten
              schaltet, der Viewport aber der kleinste der dreispaltigen ist (ueber 14 Breiten
              gemessen: 263 px dort gegen 417 px bei 834 px und 403 px bei 1440 px). Eine
              Rundanzeige von 104 px liess dort 140 px fuer die Treiber, und „Luftfeuchtigkeit"
              verlor 41 px an die Auslassungspunkte. Ein Viewport-Breakpoint kann das nicht
              ausdruecken, ohne die Aussage zu verdrehen — `lg:` hiesse hier „schmal". */}
          <div className="mt-2 flex flex-1 flex-col items-stretch gap-3 @[20rem]:flex-row @[20rem]:items-center">
            <WindRose
              rose={wind.rose}
              colorFor={windColor}
              lang={tag}
              size={140}
              ringLabel={fmtPercent(prevailingShare, tag)}
              label={`${t("wind.from")} ${prevailingDir}`}
              tip={(i) => {
                const total = wind.rose.reduce((s, r) => s + r.freq, 0) || 1;
                return {
                  // Dieselbe Wortstellung wie die Karte darunter und wie der Rest der App; der
                  // Mittelpunkt dazwischen machte aus Partikel und Richtung zwei Angaben statt
                  // einer Fuegung.
                  label: `${t("wind.from")} ${compass(i * 22.5, tag)}`,
                  value: `${fmtSpeed(wind.rose[i].speed, units, tag)} ${spd}`,
                  sub: `${fmtNum(Math.round((wind.rose[i].freq / total) * 100), tag)} %`,
                  accent: windColor(wind.rose[i].speed),
                };
              }}
            />
            {/* Richtung und Partikel auf EINER Zeile, in der Wortstellung des Hauses.
                Gestapelt stand hier die Richtung oben und `wind.from` darunter — zu lesen also
                „S / aus". Das Partikel ist in 26 der 30 Sprachen eine PRAEPOSITION (aus, from,
                de, z, с, من) und gehoert davor; in vier (hu felől, fi suunnasta, et suunast,
                tr yönünden) ist es eine Postposition und gehoert dahinter. Die uebrigen drei
                Stellen der App — CurrentHero, Metrics und die Sprechblase dieser Rose selbst —
                schreiben seit jeher `{wind.from} {Richtung}`. Diese Karte war der einzige
                Ausreisser, und sie wird hier zum Regelfall, statt dass ich eine eigene
                Stellungsregel erfinde: ob die Hausstellung fuer hu/fi/et/tr richtig ist, ist
                EINE app-weite Frage fuer Muttersprachler, kein Sonderfall dieser Karte. */}
            <div className="flex-1 text-xs text-ink-dim">
              <div className="leading-tight">
                {t("wind.from")}{" "}
                <span className="text-3xl font-semibold text-ink">{prevailingDir}</span>
              </div>
              <div className="mt-2"><span className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtSpeed(prevailingSpeed, units, tag)} {spd}</span> {t("pro.lbl.peak")}</div>
            </div>
          </div>
          {/* Die Farbskala der Blueten. Sie stand fuer die mittlere Geschwindigkeit je Sektor,
              und nichts sagte das — vier Farbtoene ohne Legende sind Dekor. Die Schwellen sind
              dieselben wie in windColor(). */}
          <WindScale unit={spd} tag={tag} units={units} />
        </GlassCard>
      </motion.div>

      {/* Degree days (energy demand) */}
      <motion.div variants={card}>
        <GlassCard className="@container group flex h-full flex-col transition-[box-shadow,border-color] duration-300">
          <div className="flex items-center justify-between">
            <CardLabel as="h3">{t("pro.sec.degreeDays")}</CardLabel>
            <IconTile icon={Thermometer} color={ACCENTS.warn} size="sm" />
          </div>
          {/* Heiz- und Kuehlgradtage schliessen einander aus: an einem Tag ist genau EINER von
              beiden ungleich null (`ddMode` entscheidet das im Rechenteil). Die Karte stellte
              sie trotzdem als gleichrangiges Paar nebeneinander, beide in einer 3xl-Zahl auf
              getoentem Grund — die Haelfte davon war jeden Tag eine rot hinterlegte Null.
              Jetzt traegt die geltende Groesse den Hero-Wert wie auf jeder anderen Karte des
              Boards, die andere steht klein daneben, damit der Nullwert nachpruefbar bleibt. */}
          {(() => {
            const heating = degreeDays.mode === "heating";
            const main = heating ? degreeDays.hdd : degreeDays.cdd;
            const other = heating ? degreeDays.cdd : degreeDays.hdd;
            const mainKey = heating ? "pro.dd.hdd" : "pro.dd.cdd";
            const otherKey = heating ? "pro.dd.cdd" : "pro.dd.hdd";
            const mainColor = heating ? ACCENTS.bad : BRAND;
            return (
              <div className="mt-3 flex items-end justify-between gap-3">
                <div className="flex items-end gap-2">
                  <span className="text-4xl font-semibold leading-none" style={{ color: mainColor }}>
                    <CountUp value={main} format={(n) => fmtNum(Math.round(n), tag)} />
                  </span>
                  <span className="mb-0.5 text-sm text-ink-soft">{t(mainKey)}</span>
                </div>
                <div className="text-end text-xs text-ink-dim">
                  <div className="tnum font-semibold text-ink-soft">{fmtNum(Math.round(other), tag)}</div>
                  <div>{t(otherKey)}</div>
                </div>
              </div>
            );
          })()}
          {/* Taller curve with its low and high marked (value + hour, Sparkline default), and the
              mode + trend as a status pill with a direction arrow instead of a bare text line. */}
          <Sparkline restLabel={t("pro.dd.trendSteady")} daylight={dayl(degreeDays.series.length)} values={degreeDays.series.length ? degreeDays.series : [0, 0]} color={degreeDays.mode === "heating" ? ACCENTS.bad : BRAND} height={64} strokeWidth={2.5} interactive ariaLabel={t("pro.sec.degreeDays")} times={hourLabels} zeroBaseline grow className="mt-3" formatValue={(n) => fmtNum(n, tag, { maximumFractionDigits: 1 })} />
          {(() => {
            const TrendIcon = degreeDays.trend === "rising" ? TrendingUp : degreeDays.trend === "falling" ? TrendingDown : MoveRight;
            const c = degreeDays.mode === "heating" ? ACCENTS.bad : BRAND;
            return (
              <div
                className="mt-auto inline-flex items-center gap-1.5 self-start rounded-full px-2.5 py-1 text-xs font-medium"
                style={{ background: tint(c, 12), color: c }}
              >
                <TrendIcon className="size-3.5" strokeWidth={2.2} aria-hidden="true" />
                <span>{ddMode} · {ddTrend}</span>
              </div>
            );
          })()}
        </GlassCard>
      </motion.div>

      {/* Rechteck-Anzeige #1 — füllt die freie Grid-Zelle am Ende der Energie-Sektion
          (Energie hat 5 Karten → auf 2/3 Spalten bleibt eine Zelle frei). Rendert
          nichts, wenn Ads aus sind → nie eine leere Kachel. */}
      <AdRectangle visibilityClassName="block" className="!my-0 h-full w-full max-w-none" />

      </Section>

      <Section id="hazards" label={t("pro.grp.hazards")} tone={ACCENTS.bad} open={sectionOpen("hazards")} collapsible={small} onToggle={() => toggleSection("hazards")}>

      {/* Aviation */}
      <motion.div variants={card}>
        <GlassCard className="@container group flex h-full flex-col transition-[box-shadow,border-color] duration-300">
          <div className="flex items-center justify-between">
            <CardLabel as="h3">{t("pro.sec.aviation")}</CardLabel>
            <IconTile icon={Plane} color={BRAND} size="sm" />
          </div>
          {/* Die Flugkategorie als LEITER statt als einzelner Farbchip. Der Chip nannte die
              Kategorie, aber nicht ihren Ort auf der Skala: dass VFR das beste und LIFR das
              schlechteste der vier Faecher ist, musste man wissen — und wie nah die Lage an
              der naechsten Grenze steht, sah man gar nicht. Die vier Kuerzel sind ICAO/FAA und
              werden nicht uebersetzt, die Leiter kostet also keinen neuen Schluessel. */}
          <div className="mt-3">
            <CategoryLadder current={aviation.category} />
            <div className="mt-1.5 text-xs text-ink-dim">{t("pro.aviation.category")}</div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs text-ink-dim hyphens-auto [overflow-wrap:break-word]">
            <div><div className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(Math.round(visibility), tag)} {distLabel}</div>{t("pro.aviation.visibility")}</div>
            {/* Die Einheit fehlte: „5 SSO" nennt eine Zahl ohne Groesse. Jede andere Windangabe
                des Boards traegt sie (Nabenwind, Boeen, Rosenspitze) — ausgerechnet die
                Flugwetterkarte, auf der eine Knotenangabe mit einer km/h-Angabe verwechselt
                werden KANN, liess sie weg. */}
            <div><div className="font-semibold text-ink-soft tnum"><span className="whitespace-nowrap">{fmtSpeed(aviation.windSpeed, units, tag)} {spd}</span> {compass(aviation.windDir, tag)}</div>{t("pro.aviation.wind")}</div>
            {/* Untergrenze STATT Bewoelkung. Die Flugkategorie ist die schlechtere aus
                Untergrenze und Sicht; die Karte nannte nur die Sicht und daneben die
                Gesamtbewoelkung in Prozent. Genau die lud zum Fehlschluss ein: am 30.09.2026
                stand hier „VFR" neben „100 % Bewoelkung", und was die beiden vereinbar macht —
                eine HOHE Decke bildet ueberhaupt keine Untergrenze — stand nirgends. Es ist
                derselbe Fehlschluss, den professional.ts in der BERECHNUNG laengst behoben
                hat; nur die Anzeige lief ihm noch hinterher.

                Ohne tiefe Decke ist die Untergrenze unbegrenzt. Das Unendlichzeichen sagt
                das in jeder Sprache — anders als ein Wort dafuer, das 34 Uebersetzungen
                kostete, und anders als der Gedankenstrich, den das Board fuer FEHLENDE Werte
                fuehrt: unbegrenzt ist ein Befund, kein fehlender Wert. */}
            <div>
              <div className="whitespace-nowrap font-semibold text-ink-soft tnum">
                {aviation.ceilingFt != null ? `${fmtNum(aviation.ceilingFt, tag)} ${t("pro.unit.ft")}` : "∞"}
              </div>
              {t("fw.ceiling")}
            </div>
          </div>
          {/* 12h visibility trend — the deterioration story pilots actually fly by
              (zero-baseline so 0 km reads as worst). */}
          <Sparkline restLabel={t("pro.dd.trendSteady")} daylight={dayl(aviation.series.length)} values={aviation.series.length ? aviation.series : [0, 0]} color={CAT_COLOR[aviation.category]} height={40} interactive ariaLabel={t("pro.sec.aviation")} times={hourLabels} zeroBaseline grow dot={false} live={false} className="mt-3" formatValue={(n) => `${fmtNum(Math.round(toDistance(n, units)), tag)} ${distLabel}`} />
          <PeakNote lang={tag} label={t("pro.sec.aviation")} values={aviation.series} times={hourLabels} peakWord={t("chart.low")} format={(n) => `${fmtNum(Math.round(toDistance(n, units)), tag)} ${distLabel}`} mode="min" />
        </GlassCard>
      </motion.div>

      {/* Storm risk */}
      <motion.div variants={card}>
        <GlassCard className="@container group flex h-full flex-col transition-[box-shadow,border-color] duration-300">
          <div className="flex items-center justify-between gap-2">
            <CardLabel as="h3">{t("pro.sec.storm")}</CardLabel>
            <div className="flex shrink-0 items-center gap-2">
              {/* Tier badge lives in the header (not the value row) so a 4-digit
                  CAPE + a long localized tier word can never collide. */}
              <span className="rounded-full px-2.5 py-0.5 text-xs font-medium" style={{ background: `${tint(storm.color, 12)}`, color: storm.color }}>{t(storm.tierKey)}</span>
              <IconTile icon={CloudLightning} color={storm.color} size="sm" />
            </div>
          </div>
          <div className="mt-3 flex items-end gap-2">
            <span className="text-4xl font-semibold text-ink">
              <CountUp value={storm.maxCape} format={(n) => fmtNum(Math.round(n), tag)} />
            </span>
            <span className="mb-1 text-sm text-ink-soft">{t("pro.storm.cape")}</span>
          </div>
          <Sparkline restLabel={t("pro.dd.trendSteady")} daylight={dayl(storm.series.length)} values={storm.series.length ? storm.series : [0, 0]} color={storm.color} height={48} interactive ariaLabel={t("pro.sec.storm")} times={hourLabels} zeroBaseline grow bands={STORM_BANDS} className="mt-2" formatValue={(n) => `${fmtNum(Math.round(n), tag)} J/kg`} />
          <PeakNote lang={tag} label={t("pro.sec.storm")} values={storm.series} times={hourLabels} peakWord={t("chart.peak")} format={(n) => `${fmtNum(Math.round(n), tag)} J/kg`} />
          <div className="mt-auto grid grid-cols-2 gap-2 pt-2 text-center text-xs text-ink-dim">
            <div><div className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(Math.round(storm.peakProb), tag)}%</div>{t("pro.storm.rainChance")}</div>
            <div><div className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtSpeed(storm.maxGust, units, tag)} {spd}</div>{t("pro.storm.maxGust")}</div>
          </div>
          {storm.capped && (
            <div className="mt-2 text-xs text-ink-dim">{t("pro.storm.cappedNote")}</div>
          )}
          {storm.lightning && (
            <div className="mt-2"><span className="rounded-full bg-accent/15 px-3 py-1 text-xs font-medium text-accent">{t("pro.storm.lightning")}</span></div>
          )}
        </GlassCard>
      </motion.div>

      {/* Fire weather */}
      <motion.div variants={card}>
        <GlassCard className="@container group flex h-full flex-col transition-[box-shadow,border-color] duration-300">
          <div className="flex items-center justify-between">
            <CardLabel as="h3">{t("pro.sec.fire")}</CardLabel>
            <IconTile icon={Flame} color={fire.color} size="sm" />
          </div>
          {/* Stapelt sich, solange die KARTE schmaler als 20rem ist — nach ihrer eigenen Breite,
              nicht nach dem Viewport. Das ist hier der Unterschied: die Karten sind nicht auf
              dem Telefon am schmalsten, sondern bei genau 1024 px, wo `lg:` auf drei Spalten
              schaltet, der Viewport aber der kleinste der dreispaltigen ist (ueber 14 Breiten
              gemessen: 263 px dort gegen 417 px bei 834 px und 403 px bei 1440 px). Eine
              Rundanzeige von 104 px liess dort 140 px fuer die Treiber, und „Luftfeuchtigkeit"
              verlor 41 px an die Auslassungspunkte. Ein Viewport-Breakpoint kann das nicht
              ausdruecken, ohne die Aussage zu verdrehen — `lg:` hiesse hier „schmal". */}
          <div className="mt-2 flex flex-1 flex-col items-stretch gap-3 @[20rem]:flex-row @[20rem]:items-center">
            <Gauge ticks={4} range={["0", fmtNum(100, tag)]} value={fire.risk} max={100} color={fire.color} size={104} label={fmtNum(fire.risk, tag)} sublabel={t(fire.categoryKey)} name={t("pro.sec.fire")} />
            {/* Die drei Treiber als BALKEN auf einer gemeinsamen Skala, mit ihrem Rohwert
                daneben. Vorher standen hier drei Zahlen in drei Einheiten (56 %, 4 km/h,
                14,4 mm) — daraus liest niemand ab, welche von ihnen den Gesamtwert treibt,
                und genau das ist bei einem zusammengesetzten Index die Frage. Die Teilwerte
                kommen aus derselben Rechnung wie die Rundanzeige. */}
            {/* `min-w-0`: ein Flex-Kind schrumpft ohne das nicht unter seinen Inhalt
                (min-width: auto ist die Vorgabe), und die Werte hier tragen `whitespace-nowrap`.
                Bei 1024 px — dort schaltet lg: auf drei Spalten, die Karte ist also an ihrer
                SCHMALSTEN — schob der Block sich 19 px ueber die Kartenkante und wurde von deren
                overflow-hidden hart abgeschnitten: „12 kr…", „Regen 48…". Mit min-w-0 kuerzt
                stattdessen die Beschriftung mit Auslassungspunkten, und der Wert bleibt ganz —
                genau die Rangfolge, die DriverBar schon vorsieht. */}
            <div className="min-w-0 flex-1 space-y-2">
              <DriverBar label={t("chart.temp")} share={fire.drivers.temp} value={fmtTemp(fire.tempNow, units, true, tag)} color={fire.color} />
              <DriverBar label={t("pro.lbl.humidity")} share={fire.drivers.rh} value={`${fmtNum(Math.round(fire.rh), tag)} %`} color={fire.color} />
              <DriverBar label={t("pro.lbl.gusts")} share={fire.drivers.wind} value={`${fmtSpeed(fire.gust, units, tag)} ${spd}`} color={fire.color} />
              {/* Der Vorregen ist kein vierter Teilwert, sondern ein Aufschlag auf das Ergebnis
                  (unter 2 mm in 48 h: +15 %). Er bekommt deshalb keinen Balken auf derselben
                  Skala, sondern bleibt eine Zeile. */}
              <div className="pt-0.5 text-xs text-ink-dim">
                <span className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(fire.antecedentRain, tag, { maximumFractionDigits: 1, minimumFractionDigits: 1 })} mm</span> {t("pro.fire.rain48h")}
              </div>
            </div>
          </div>
          {fire.redFlag && (
            <div className="mt-2"><span className="rounded-full bg-bad/15 px-3 py-1 text-xs font-medium text-bad">{t("pro.fire.redFlag")}</span></div>
          )}
        </GlassCard>
      </motion.div>

      {/* Nebelrisiko — die VIERTE Karte der Gefahren-Sektion.
          Auf drei Spalten stand sie allein in der zweiten Zeile, mit zwei leeren Zellen daneben:
          ein Loch mitten auf der Seite, waehrend jede andere Sektion aufgeht (Energie 5+Anzeige,
          Garten 3, Sonne 2+Anzeige). Statt die Sektionen umzusortieren — sie ordnen nach Sache,
          nicht nach Rasterarithmetik — fuellt die letzte Karte die Restzeile und legt sich dafuer
          QUER: Rundanzeige und Treiber links, die Taupunktkurve daneben, die auf der vollen
          Breite ohnehin mehr zeigt als in einem Drittel. Unter lg gibt es kein Loch (zwei bzw.
          eine Spalte), dort bleibt der gestapelte Aufbau. */}
      <motion.div variants={card} className="lg:col-span-3">
        <GlassCard className="@container group flex h-full flex-col transition-[box-shadow,border-color] duration-300">
          <div className="flex items-center justify-between">
            <CardLabel as="h3">{t("pro.sec.fog")}</CardLabel>
            <IconTile icon={CloudFog} color={fog.color} size="sm" />
          </div>
          <div className="mt-2 flex min-h-0 flex-1 flex-col gap-3 lg:flex-row lg:items-stretch lg:gap-6">
            <div className="flex items-center gap-3 lg:w-[300px] lg:shrink-0">
              <Gauge ticks={4} range={["0", fmtNum(100, tag)]} value={fog.risk} max={100} color={fog.color} size={104} label={fmtNum(fog.risk, tag)} sublabel={t(fog.categoryKey)} name={t("pro.sec.fog")} />
              <div className="min-w-0 flex-1 space-y-1.5 text-xs text-ink-dim">
                <div><span className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(fog.spread, tag, { maximumFractionDigits: 1, minimumFractionDigits: 1 })}°</span> {t("pro.fog.spread")}</div>
                <div><span className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(Math.round(fog.rh), tag)}%</span> {t("pro.lbl.humidity")}</div>
                {/* "--" means no fog onset in the window — show a real state, not a dash. */}
                <div>
                  {fog.onset === "--"
                    ? <span className="whitespace-nowrap font-semibold text-ink-soft tnum">{t("pro.fog.clear")}</span>
                    : <><span className="whitespace-nowrap font-semibold text-ink-soft tnum">{fog.onset}</span> {t("pro.fog.onset")}</>}
                </div>
                {fog.lowVis && (
                  <div className="pt-1"><span className="rounded-full bg-warn/15 px-3 py-1 text-xs font-medium text-warn">{t("pro.fog.lowVis")} {fmtNum(Math.round(fog.visM), tag)} m</span></div>
                )}
              </div>
            </div>
            {/* 12h temp−dewpoint spread — the real fog predictor: as the curve
                approaches the zero baseline the air saturates and fog forms. */}
            <div className="flex min-h-0 min-w-0 flex-1 flex-col justify-center">
              <Sparkline restLabel={t("pro.dd.trendSteady")} daylight={dayl(fog.series.length)} values={fog.series.length ? fog.series : [0, 0]} color={fog.color} height={56} interactive ariaLabel={t("pro.sec.fog")} times={hourLabels} zeroBaseline grow dot={false} live={false} formatValue={(n) => `${fmtNum(n, tag, { maximumFractionDigits: 1 })}°`} />
              <PeakNote lang={tag} label={t("pro.sec.fog")} values={fog.series} times={hourLabels} peakWord={t("chart.low")} format={(n) => `${fmtNum(n, tag, { maximumFractionDigits: 1 })}°`} mode="min" />
            </div>
          </div>
        </GlassCard>
      </motion.div>

      </Section>

      <Section id="garden" label={t("pro.grp.garden")} tone={ACCENTS.good} open={sectionOpen("garden")} collapsible={small} onToggle={() => toggleSection("garden")}>

      {/* Garden & watering — the agri fields reframed as plain "should I …?"
          verdicts for hobby gardeners: a soil-moisture gauge + five decision
          chips (water / frost / mow / sow / fungus) + a 24h soil-moisture curve. */}
      <motion.div variants={card}>
        <GlassCard className="@container group flex h-full flex-col transition-[box-shadow,border-color] duration-300">
          <div className="flex items-center justify-between">
            <CardLabel as="h3">{t("pro.sec.garden")}</CardLabel>
            <IconTile icon={Leaf} color={ACCENTS.good} size="sm" />
          </div>
          {/* Stapelt sich, solange die KARTE schmaler als 20rem ist — nach ihrer eigenen Breite,
              nicht nach dem Viewport. Das ist hier der Unterschied: die Karten sind nicht auf
              dem Telefon am schmalsten, sondern bei genau 1024 px, wo `lg:` auf drei Spalten
              schaltet, der Viewport aber der kleinste der dreispaltigen ist (ueber 14 Breiten
              gemessen: 263 px dort gegen 417 px bei 834 px und 403 px bei 1440 px). Eine
              Rundanzeige von 104 px liess dort 140 px fuer die Treiber, und „Luftfeuchtigkeit"
              verlor 41 px an die Auslassungspunkte. Ein Viewport-Breakpoint kann das nicht
              ausdruecken, ohne die Aussage zu verdrehen — `lg:` hiesse hier „schmal". */}
          <div className="mt-2 flex flex-col items-stretch gap-3 @[20rem]:flex-row @[20rem]:items-center">
            <Gauge
              ticks={4}
              range={["0", fmtNum(100, tag)]}
              value={garden.soilAvailable ? garden.soilMoisture : 0}
              max={100}
              color={garden.soilMoistureColor}
              size={104}
              label={garden.soilAvailable ? fmtPercent(garden.soilMoisture, tag) : "—"}
              sublabel={garden.soilAvailable ? t(garden.soilMoistureBandKey) : t("pro.garden.soilMoisture")}
              name={t("pro.garden.soilMoisture")}
            />
            <div className="min-w-0 flex-1 space-y-1.5 text-xs text-ink-dim">
              <div><span className="whitespace-nowrap font-semibold text-ink-soft tnum">{garden.soilAvailable ? fmtTemp(garden.soilTemp, units, true, tag) : "—"}</span> {t("pro.garden.soilTemp")}</div>
              <div><span className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(garden.rainNext24h, tag, { maximumFractionDigits: 1, minimumFractionDigits: 1 })} mm</span> {t("pro.garden.rain24h")}</div>
              <div><span className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(Math.round(garden.humidityNow), tag)}%</span> {t("pro.lbl.humidity")}</div>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-2 @[20rem]:grid-cols-2">
            <VerdictChip icon={Droplets} label={t("pro.garden.water")} value={gWater.text} color={gWater.color} />
            {/* Frost chip: the overnight low IS the verdict — the FROST label + the
                green/red colour carry the risk, so the value stays a compact number
                (never the four-line "No frost tonight" wrap). */}
            <VerdictChip icon={Snowflake} label={t("pro.garden.frost")} value={fmtTemp(agri.minTonight, units, true, tag)} color={agri.frostRisk ? BAND.bad : BAND.good} />
            <VerdictChip icon={Scissors} label={t("pro.garden.mow")} value={garden.mowOk ? t("pro.garden.mowYes") : t("pro.garden.mowNo")} color={garden.mowOk ? BAND.good : BAND.warn} />
            <VerdictChip icon={Sprout} label={t("pro.garden.sow")} value={garden.sowOk ? t("pro.garden.sowYes") : t("pro.garden.sowNo")} color={garden.sowOk ? BAND.good : BAND.info} />
            <div className="@[20rem]:col-span-2">
              <VerdictChip icon={Bug} label={t("pro.garden.fungus")} value={gFungus.text} color={gFungus.color} />
            </div>
          </div>
          {garden.soilAvailable && (
            <div className="flex min-h-0 flex-1 flex-col">
              <Sparkline restLabel={t("pro.dd.trendSteady")} daylight={dayl(garden.soilMoistureSeries.length)} values={garden.soilMoistureSeries.length ? garden.soilMoistureSeries : [0, 0]} color={garden.soilMoistureColor} height={40} interactive ariaLabel={t("pro.garden.soilMoisture")} times={hourLabels} zeroBaseline grow band={{ from: 15, to: 35, color: BAND.good }} className="mt-3" formatValue={(n) => fmtPercent(Math.round(n), tag)} />
              <PeakNote lang={tag} label={t("pro.garden.soilMoisture")} values={garden.soilMoistureSeries} times={hourLabels} peakWord={t("chart.low")} format={(n) => fmtPercent(Math.round(n), tag)} mode="min" />
            </div>
          )}
        </GlassCard>
      </motion.div>

      {/* Agriculture */}
      <motion.div variants={card}>
        <GlassCard className="@container group flex h-full flex-col transition-[box-shadow,border-color] duration-300">
          <div className="flex items-center justify-between">
            <CardLabel as="h3">{t("pro.sec.agri")}</CardLabel>
            <IconTile icon={Sprout} color={ACCENTS.good} size="sm" />
          </div>
          {/* ET₀ als Hero-Wert. Die Karte hatte als einzige der Sektion keinen — drei gleich
              grosse Fusszahlen unter zwei Pillen, darunter ein 36 px hohes Kurvenband und dann
              zwei Drittel Leere (gemessen 30.09.2026, 1440 px). Die Referenz-Verdunstung ist
              die agronomische Kopfzahl dieser Karte: sie sagt, wie viel Wasser der Bestand
              heute verliert. Wachstumsgradtage und der 6-Stunden-Regen bleiben in der
              Fussleiste. */}
          <div className="mt-3 flex items-end gap-2">
            <span className="text-4xl font-semibold text-ink">
              <CountUp value={agri.et0Today} format={(n) => fmtNum(n, tag, { maximumFractionDigits: 1, minimumFractionDigits: 1 })} />
            </span>
            <span className="mb-1 text-sm text-ink-soft">mm {t("pro.agri.et0")}</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Pill ok={!agri.frostRisk} okText={t("pro.agri.noFrost")} badText={`${t("pro.agri.frostRisk")} · ${fmtNum(Math.round(agri.minTonight), tag)}°`} />
            <Pill ok={agri.sprayOk} okText={t("pro.agri.sprayOk")} badText={t("pro.agri.sprayPoor")} />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-center text-xs text-ink-dim hyphens-auto [overflow-wrap:break-word]">
            <div><div className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(agri.gdd, tag, { maximumFractionDigits: 1, minimumFractionDigits: 1 })}</div>{t("pro.agri.gdd")}</div>
            <div><div className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(agri.rainNext6h, tag, { maximumFractionDigits: 1, minimumFractionDigits: 1 })} mm</div>{t("pro.agri.rain6h")}</div>
          </div>
          {/* 24-Stunden-Regenkurve — Anbauer planen nach dem ZEITPUNKT, nicht nach der Summe
              (bleibt das Spritzfenster trocken?). Sechs Stunden waren dafuer zu kurz; in einer
              trockenen Nacht war die Reihe sechs Mal null. */}
          <Sparkline restLabel={t("pro.dd.trendSteady")} daylight={dayl(agri.rainSeries.length)} values={agri.rainSeries.length ? agri.rainSeries : [0, 0]} color={BRAND} height={36} interactive ariaLabel={t("pro.sec.agri")} times={hourLabels} zeroBaseline grow dot={false} live={false} className="mt-3" formatValue={(n) => `${fmtNum(n, tag, { maximumFractionDigits: 1 })} mm`} />
          <PeakNote lang={tag} label={t("pro.sec.agri")} values={agri.rainSeries} times={hourLabels} peakWord={t("chart.peak")} format={(n) => `${fmtNum(n, tag, { maximumFractionDigits: 1 })} mm`} />
        </GlassCard>
      </motion.div>

      {/* Crop VPD */}
      <motion.div variants={card}>
        <GlassCard className="@container group flex h-full flex-col transition-[box-shadow,border-color] duration-300">
          <div className="flex items-center justify-between">
            <CardLabel as="h3">{t("pro.sec.vpd")}</CardLabel>
            <IconTile icon={Droplets} color={vpd.color} size="sm" />
          </div>
          {/* Stapelt sich, solange die KARTE schmaler als 20rem ist — nach ihrer eigenen Breite,
              nicht nach dem Viewport. Das ist hier der Unterschied: die Karten sind nicht auf
              dem Telefon am schmalsten, sondern bei genau 1024 px, wo `lg:` auf drei Spalten
              schaltet, der Viewport aber der kleinste der dreispaltigen ist (ueber 14 Breiten
              gemessen: 263 px dort gegen 417 px bei 834 px und 403 px bei 1440 px). Eine
              Rundanzeige von 104 px liess dort 140 px fuer die Treiber, und „Luftfeuchtigkeit"
              verlor 41 px an die Auslassungspunkte. Ein Viewport-Breakpoint kann das nicht
              ausdruecken, ohne die Aussage zu verdrehen — `lg:` hiesse hier „schmal". */}
          <div className="mt-2 flex flex-col items-stretch gap-3 @[20rem]:flex-row @[20rem]:items-center">
            <Gauge ticks={5} range={["0", fmtNum(2.5, tag, { maximumFractionDigits: 1, minimumFractionDigits: 1 })]} value={vpd.now} max={2.5} color={vpd.color} size={104} label={fmtNum(vpd.now, tag, { maximumFractionDigits: 1, minimumFractionDigits: 1 })} sublabel={t(vpd.bandKey)} name={t("pro.sec.vpd")} />
            <div className="min-w-0 flex-1 space-y-1.5 text-xs text-ink-dim">
              <div><span className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(vpd.hoursOptimal, tag)} h</span> {t("pro.vpd.inRange")}</div>
              <div><span className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(vpd.peak, tag, { maximumFractionDigits: 1, minimumFractionDigits: 1 })} kPa</span> {t("pro.lbl.peakToday")}</div>
            </div>
          </div>
          <Sparkline restLabel={t("pro.dd.trendSteady")} daylight={dayl(vpd.series.length)} values={vpd.series.length ? vpd.series : [0, 0]} color={vpd.color} height={44} interactive ariaLabel={t("pro.sec.vpd")} times={hourLabels} zeroBaseline grow band={{ from: 0.8, to: 1.2, color: BAND.good }} className="mt-2" formatValue={(n) => `${fmtNum(n, tag, { maximumFractionDigits: 1, minimumFractionDigits: 1 })} kPa`} />
          <PeakNote lang={tag} label={t("pro.sec.vpd")} values={vpd.series} times={hourLabels} peakWord={t("chart.peak")} format={(n) => `${fmtNum(n, tag, { maximumFractionDigits: 1, minimumFractionDigits: 1 })} kPa`} />
        </GlassCard>
      </motion.div>

      </Section>

      <Section id="sky" label={t("pro.grp.sky")} tone={BRAND} open={sectionOpen("sky")} collapsible={small} onToggle={() => toggleSection("sky")}>

      {/* UV & sun exposure */}
      <motion.div variants={card}>
        <GlassCard className="@container group flex h-full flex-col transition-[box-shadow,border-color] duration-300">
          <div className="flex items-center justify-between">
            <CardLabel as="h3">{t("pro.sec.uv")}</CardLabel>
            <IconTile icon={SunMedium} color={uv.color} size="sm" />
          </div>
          {/* Stapelt sich, solange die KARTE schmaler als 20rem ist — nach ihrer eigenen Breite,
              nicht nach dem Viewport. Das ist hier der Unterschied: die Karten sind nicht auf
              dem Telefon am schmalsten, sondern bei genau 1024 px, wo `lg:` auf drei Spalten
              schaltet, der Viewport aber der kleinste der dreispaltigen ist (ueber 14 Breiten
              gemessen: 263 px dort gegen 417 px bei 834 px und 403 px bei 1440 px). Eine
              Rundanzeige von 104 px liess dort 140 px fuer die Treiber, und „Luftfeuchtigkeit"
              verlor 41 px an die Auslassungspunkte. Ein Viewport-Breakpoint kann das nicht
              ausdruecken, ohne die Aussage zu verdrehen — `lg:` hiesse hier „schmal". */}
          <div className="mt-2 flex flex-col items-stretch gap-3 @[20rem]:flex-row @[20rem]:items-center">
            <Gauge ticks={6} range={["0", fmtNum(12, tag)]} value={uv.now} max={12} color={uv.color} size={104} label={fmtNum(Math.round(uv.now), tag)} sublabel={t(uv.bandKey)} name={t("pro.sec.uv")} />
            <div className="min-w-0 flex-1 space-y-1.5 text-xs text-ink-dim">
              {/* Burn time only makes sense in daylight — at night the badge
                  below ("After dark") carries the state instead of a bare dash. */}
              {uv.isDay && (
                <div><span className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(uv.burnMin, tag)} min</span> {t("pro.uv.burnTime")}</div>
              )}
              <div><span className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(Math.round(uv.max), tag)}</span> {t("pro.lbl.peakToday")}</div>
            </div>
          </div>
          <Sparkline restLabel={t("pro.dd.trendSteady")} daylight={dayl(uv.series.length)} values={uv.series.length ? uv.series : [0, 0]} color={uv.color} height={44} interactive ariaLabel={t("pro.sec.uv")} times={hourLabels} zeroBaseline grow bands={UV_BANDS_CHART} className="mt-2" formatValue={(n) => `UV ${fmtNum(Math.round(n), tag)}`} />
          <PeakNote lang={tag} label={t("pro.sec.uv")} values={uv.series} times={hourLabels} peakWord={t("chart.peak")} format={(n) => `UV ${fmtNum(Math.round(n), tag)}`} />
          <div className="mt-auto pt-2">
            <span
              className="rounded-full px-3 py-1 text-xs font-medium"
              style={{
                background: uv.spfLevel === "bad" ? "rgba(255,93,108,0.14)" : uv.spfLevel === "warn" ? "rgba(255,210,76,0.14)" : "rgba(56,224,138,0.12)",
                color: uv.spfLevel === "bad" ? BAND.bad : uv.spfLevel === "warn" ? ACCENTS.mod : BAND.good,
              }}
            >
              {t(uv.spfKey)}
            </span>
          </div>
        </GlassCard>
      </motion.div>

      {/* Precipitation window — when rain is likely over the next 24h. A NEW
          visualization type: hourly probability bars (intensity-ramped blue). */}
      <motion.div variants={card}>
        <GlassCard className="@container group flex h-full flex-col transition-[box-shadow,border-color] duration-300">
          <div className="flex items-center justify-between">
            <CardLabel as="h3">{t("chart.precip")}</CardLabel>
            <IconTile icon={CloudRain} color={BRAND} size="sm" />
          </div>
          <div className="mt-3 flex items-end gap-2">
            <span className="text-4xl font-semibold text-ink">
              <CountUp value={popPeak} format={(n) => fmtNum(Math.round(n), tag)} />
            </span>
            <span className="mb-1 text-sm text-ink-soft">% {t("pro.storm.rainChance")}</span>
          </div>
          <BarSeries
            values={pop24}
            max={100}
            // EIN Farbton fuer alle Balken. Vorher stieg die Deckkraft mit dem Wert — ein
            // Wert-Verlauf auf einer Reihe, deren Wert die BALKENHOEHE schon traegt. Das
            // verbrennt den einzigen freien Kanal fuer eine Auskunft, die das Diagramm ohnehin
            // zeigt, und laesst die kleinen Balken gleichzeitig blasser werden, also schlechter
            // sichtbar — doppelt verkehrt herum.
            color={BRAND}
            times={outlookLabels}
            daylight={outlook.isDay.slice(0, pop24.length)}
            restLabel={t("pro.dd.trendSteady")}
            gridAt={[50]}
            gridLabel={(v) => fmtPercent(v, tag)}
            height={56}
            grow
            className="mt-3"
            formatValue={(v) => fmtPercent(Math.round(v), tag)}
            tickEvery={6}
            tickLabel={(i) => outlookLabels[i] ?? ""}
            ariaLabel={t("chart.precip")}
          />
        </GlassCard>
      </motion.div>

      {/* Rechteck-Anzeige #2 — füllt die freie Grid-Zelle am Ende der Sonne-&-
          Niederschlag-Sektion (2 Karten → auf 3 Spalten bleibt eine Zelle frei). */}
      <AdRectangle visibilityClassName="block" className="!my-0 h-full w-full max-w-none" />

      </Section>

      {marine.available && (
        <Section id="marine" label={t("pro.sec.marine")} tone={ACCENTS.cold} open={sectionOpen("marine")} collapsible={small} onToggle={() => toggleSection("marine")}>

      {/* Marine — coastal only. Inland the card is omitted entirely rather than
          shown as a dead "no marine data" placeholder taking a full grid cell. */}
      {/* Die EINZIGE Karte ihrer Sektion — und damit auf drei Spalten allein in der Zeile, mit
        // zwei leeren Zellen daneben. Dasselbe Loch wie beim Nebelrisiko, nur sieht man es
          ausschliesslich an der Kueste; eine Abnahme im Binnenland zeigt die Sektion gar nicht.
          Gemessen 30.09.2026 an Lissabon. Dieselbe Loesung: die Karte fuellt die Zeile und legt
          sich dafuer quer — Hoehe und Fusszahlen links, der Seegang-Verlauf daneben, der auf
          der vollen Breite ohnehin mehr zeigt als in einem Drittel. */}
        <motion.div variants={card} className="lg:col-span-3">
          <GlassCard className="@container group flex h-full flex-col transition-[box-shadow,border-color] duration-300">
            <div className="flex items-center justify-between">
              <CardLabel as="h3">{t("pro.sec.marine")}</CardLabel>
              <IconTile icon={Waves} color={ACCENTS.cold} size="sm" />
            </div>
            <div className="mt-2 flex min-h-0 flex-1 flex-col gap-3 lg:flex-row lg:items-stretch lg:gap-6">
              <div className="lg:flex lg:w-[300px] lg:shrink-0 lg:flex-col lg:justify-center">
                <div className="flex items-end gap-2">
                  <span className="text-4xl font-semibold text-ink">
                    <CountUp value={waveValue} format={(n) => fmtNum(n, tag, { maximumFractionDigits: 1, minimumFractionDigits: 1 })} />
                  </span>
                  <span className="mb-1 text-sm text-ink-soft">{waveUnit} {t("pro.marine.waveHeight")}</span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2 text-center text-xs text-ink-dim">
                  <div><div className="whitespace-nowrap font-semibold text-ink-soft tnum">{fmtNum(Math.round(marine.wavePeriod), tag)} s</div>{t("pro.marine.period")}</div>
                  <div><div className="whitespace-nowrap font-semibold text-ink-soft tnum">{compass(marine.waveDirection, tag)}</div>{t("pro.marine.direction")}</div>
                </div>
              </div>
              {/* 24-Stunden-Seegang. Die Karte war die EINZIGE des Boards ohne Diagramm — Hero-Wert
                  und zwei Fusszahlen, sonst nichts. Dabei ist gerade beim Seegang der Verlauf die
                  Auskunft: ob die See auflaeuft oder abflaut, entscheidet ueber das Auslaufen,
                  nicht die Hoehe im Augenblick. Fehlt die stuendliche Reihe (die Quelle liefert
                  sie nicht ueberall), bleibt die Karte ohne Diagramm — kein Diagramm ist besser
                  als eine Nullreihe, die eine glatte See behauptet. */}
              {marine.series.length > 1 && (
                <div className="flex min-h-0 min-w-0 flex-1 flex-col justify-center">
                  <Sparkline
                    values={waveImperial ? marine.series.map((v) => v * 3.28084) : marine.series}
                    daylight={dayl(marine.series.length)}
                    restLabel={t("pro.dd.trendSteady")}
                    color={ACCENTS.cold}
                    height={56}
                    grow
                    interactive
                    ariaLabel={t("pro.sec.marine")}
                    times={hourLabels}
                    zeroBaseline
                    formatValue={(n) => `${fmtNum(n, tag, { maximumFractionDigits: 1, minimumFractionDigits: 1 })} ${waveUnit}`}
                  />
                </div>
              )}
            </div>
          </GlassCard>
        </motion.div>
        </Section>
      )}
    </motion.div>
    </>
  );
}

// A full-width section divider that clusters the board into themed groups
// (energy / hazards / garden / sky / marine). A quiet label + a fading hairline — so the
// 16-card board reads as sections, not a flat wall. Normal case since 22.09.2026: the tracked
// uppercase eyebrow was the last one of its kind on the views (v1.33.42 took out 182 others).
// `col-span-full` spans the whole responsive grid; it animates in with the cards.
/**
 * Wann eine Reihe ihre Spitze (oder ihren Tiefpunkt) hat.
 *
 * Jede Karte des Boards nennt ihre Zahlen als Text - jetzt, Spitze, Mittel. Was nur die KURVE
 * sagt, ist das WANN: um 13 Uhr liefert die Anlage am meisten, gegen 05 Uhr faellt die Sicht.
 * Genau das fehlte am Screenreader vollstaendig; die Diagramme trugen einen Titel und sonst
 * nichts. Zwoelf oder vierundzwanzig Punkte vorzulesen hilft niemandem - der Extremwert schon.
 *
 * `mode: "min"` fuer Reihen, deren TIEFPUNKT die Auskunft ist (Sicht, Taupunktspanne).
 */
function PeakNote({
  label,
  values,
  times,
  format,
  peakWord,
  lang,
  mode = "max",
}: {
  label: string;
  values: number[];
  times: string[];
  format: (v: number) => string;
  peakWord: string;
  lang: string;
  mode?: "max" | "min";
}) {
  if (values.length < 2 || times.length === 0) return null;
  const i = values.reduce((best, v, j, a) => ((mode === "min" ? v < a[best] : v > a[best]) ? j : best), 0);
  if (times[i] == null) return null;
  return <p className="sr-only">{`${label}${labelSep(lang)}${peakWord} ${format(values[i])} ${times[i]}`}</p>;
}

/**
 * Eine Themengruppe des Boards — Kopfzeile plus eigenes Raster.
 *
 * AUF DEM TELEFON EINKLAPPBAR. Das Board sind sechzehn Fachkarten; einspaltig untereinander
 * ergibt das einen sehr langen Lauf, und wer wegen EINES Fachs gekommen ist — Solarertrag,
 * Flugwetter, Garten — scrollt an allem anderen vorbei. Eingeklappt steht statt der Gruppe
 * ihre Zeile, und der Leser springt in zwei Bewegungen dorthin, wo er hinwollte.
 *
 * Ab `sm` (zwei Spalten) bleibt alles offen und der Kopf ist kein Schalter: dort ist der Lauf
 * halb so lang, und eine Schaltflaeche, die nichts tut, waere schlimmer als keine.
 *
 * KEIN neuer Uebersetzungsschluessel: der zugaengliche Name des Schalters IST die
 * Gruppenbezeichnung, und den Zustand traegt `aria-expanded` — das spricht jede Assistenz in
 * ihrer eigenen Sprache aus.
 *
 * Der Kopf ist jetzt eine `h2`; die Karten darunter ruecken deshalb auf `h3`. Vorher war er
 * ein blankes `span`, damit die Gliederung nicht von h1 auf h3 sprang — als Schalter eines
 * Ausklappers gehoert er nach dem ARIA-Muster in eine Ueberschrift, und CardLabel sieht die
 * Ausnahme ausdruecklich vor.
 */
function Section({
  id,
  label,
  tone,
  open,
  collapsible,
  onToggle,
  children,
}: {
  id: string;
  label: string;
  tone: string;
  open: boolean;
  collapsible: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  const panelId = `pro-sec-${id}`;
  const kopf = (
    <>
      {/* Ein Farbpunkt im Ton der Sektion. Die Karten darunter tragen ihre Farben laengst —
          Solar bernstein, Luftfahrt blau, Garten gruen —, der Sektionskopf war als einziger
          Teil des Boards farblos und band die Gruppe deshalb nur ueber die Naehe zusammen.
          Der Punkt macht aus dem Etikett eine Zugehoerigkeit. */}
      <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ background: tone, boxShadow: `0 0 8px -1px ${tint(tone, 70)}` }} />
      <span className="whitespace-nowrap text-[13px] font-semibold text-ink-soft">{label}</span>
      <span
        aria-hidden="true"
        className="h-px flex-1 rounded-full"
        // Ein fester Weisston: im hellen Thema lag weiss bei 15 % auf einem fast weissen
        // Grund und die Trennlinie war schlicht nicht da (gemessen 30.09.2026 auf /de bei
        // 1440 px, helles Thema). Das Rand-Token dreht sich mit dem Thema mit.
        style={{ background: "linear-gradient(to right, var(--color-border-strong), transparent)" }}
      />
      {collapsible && (
        <ChevronDown
          aria-hidden="true"
          className={cn("size-4 shrink-0 text-ink-dim transition-transform duration-200 motion-reduce:transition-none", open && "rotate-180")}
          strokeWidth={2.2}
        />
      )}
    </>
  );

  return (
    <motion.section variants={card}>
      <h2 className="m-0">
        {collapsible ? (
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={open}
            aria-controls={panelId}
            // Die ganze Zeile ist die Trefferflaeche, nicht nur der Pfeil — mit `py-2` misst
            // sie ueber 44 px und bleibt damit auch mit dem Daumen sicher zu treffen.
            className="flex w-full items-center gap-2.5 rounded-xl py-2 text-start outline-none focus-visible:ring-2 focus-visible:ring-white/40"
          >
            {kopf}
          </button>
        ) : (
          <span className="flex items-center gap-2.5">{kopf}</span>
        )}
      </h2>
      {/* `variants={container}`: der aeussere Behaelter staffelt jetzt die GRUPPEN, nicht mehr
          die Karten — die sind seit dem Umbau keine direkten Kinder von ihm mehr. Ohne diese
          zweite Staffel-Ebene erschienen alle Karten einer Gruppe gleichzeitig. */}
      <motion.div
        variants={container}
        id={panelId}
        // `hidden` statt Ausbauen: der eingeklappte Zustand behaelt seine Diagramme samt
        // gemessener Breite, und das Aufklappen zeigt sie sofort statt sie neu zu vermessen.
        hidden={!open}
        className="mt-2 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {children}
      </motion.div>
    </motion.section>
  );
}

// A garden decision chip: a tinted icon + a quiet label over a coloured verdict.
// The colour comes from the shared BAND ramp so "good/attention/bad" reads at a
// glance across the five decisions.
function VerdictChip({ icon, label, value, color }: { icon: LucideIcon; label: string; value: string; color: string }) {
  return (
    <div className="metric-tile flex items-start gap-2.5 px-3 py-2">
      <IconTile icon={icon} color={color} size="sm" className="mt-0.5" />
      <div className="min-w-0">
        <div className="truncate text-[11px] font-medium text-ink-dim">{label}</div>
        {/* Wrap (don't truncate) so a longer verdict like "No frost tonight" stays
            fully readable in the narrow 3-column desktop card. */}
        <div className="text-sm font-semibold leading-tight" style={{ color }}>{value}</div>
      </div>
    </div>
  );
}

/**
 * Ein Treiber eines zusammengesetzten Index: Name, Anteil als Balken, Rohwert.
 *
 * Ein Index wie die Waldbrandgefahr setzt sich aus mehreren Groessen zusammen, die in
 * VERSCHIEDENEN Einheiten gemessen werden. Nebeneinander als Zahlen — 24°, 56 %, 4 km/h —
 * sind sie unvergleichbar: man sieht drei Werte und weiss nicht, welcher den Ausschlag gibt.
 * Als Anteile derselben Skala sind sie es, und der Rohwert bleibt daneben stehen, damit die
 * Karte nichts unterschlaegt.
 *
 * `share` ist 0…1 und kommt aus derselben Rechnung wie der Gesamtwert — die Oberflaeche
 * rechnet hier nichts nach.
 */
function DriverBar({ label, share, value, color }: { label: string; share: number; value: string; color: string }) {
  const pct = Math.round(Math.max(0, Math.min(1, share)) * 100);
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="min-w-0 truncate text-ink-dim">{label}</span>
        <span className="tnum whitespace-nowrap font-semibold text-ink-soft">{value}</span>
      </div>
      <div className="mt-1 h-1 rounded-full" style={{ background: "var(--color-border)" }}>
        <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

/**
 * Die vier Flugkategorien als Leiter — von der schlechtesten zur besten.
 *
 * Die Karte zeigte nur die GELTENDE Kategorie als Farbchip. Wer die ICAO-Reihenfolge nicht im
 * Kopf hat, las daraus eine Farbe und ein Kuerzel, aber keine Lage: ob „MVFR" nah am guten
 * oder nah am schlechten Ende liegt, stand nirgends. Die Leiter zeigt alle vier Faecher,
 * hebt das geltende hervor und blendet die uebrigen zurueck.
 *
 * Die Kuerzel sind international und werden nicht uebersetzt — die Leiter braucht deshalb
 * keinen einzigen neuen Uebersetzungsschluessel.
 */
const CATEGORY_LADDER = ["LIFR", "IFR", "MVFR", "VFR"] as const;

function CategoryLadder({ current }: { current: string }) {
  return (
    <div className="flex gap-1" role="img" aria-label={current}>
      {CATEGORY_LADDER.map((c) => {
        const on = c === current;
        const col = CAT_COLOR[c];
        return (
          <div
            key={c}
            aria-hidden="true"
            className={cn(
              "flex-1 rounded-lg px-1 py-1 text-center text-[11px] font-bold leading-none transition-colors",
              // Volle Deckkraft, nicht /70: `ink-dim` haelt den Kontrastwert nur ungedaempft
              // (src/test/ink-opacity.test.ts). Die nicht geltenden Faecher sind kein Schmuck —
              // sie SIND die Skala und muessen lesbar bleiben. Abgesetzt wird das geltende
              // Fach ueber Farbe, Tuchung und Innenrand, nicht ueber blasse Nachbarn.
              on ? "" : "text-ink-dim",
            )}
            style={
              on
                ? { background: tint(col, 18), color: col, boxShadow: `inset 0 0 0 1px ${tint(col, 45)}` }
                : { background: "var(--color-border)" }
            }
          >
            {c}
          </div>
        );
      })}
    </div>
  );
}

/**
 * Die Farbskala der Windrosen-Blueten.
 *
 * Die Bluetenfarbe stand fuer die mittlere Geschwindigkeit ihres Sektors — und nichts auf der
 * Karte sagte das. Vier Farbtoene ohne Legende sind Dekor, kein Diagramm: man sah, dass eine
 * Richtung „rot" ist, ohne zu wissen, dass das 50 km/h bedeutet.
 *
 * Die Skala kommt OHNE eigenen Text aus — sie zeigt die Schwellen als Zahlen in der Einheit
 * des Lesers. Damit kostet sie keinen neuen Uebersetzungsschluessel und stimmt in jeder
 * Sprache, solange fmtSpeed und die Einheit stimmen. Die Schwellen sind dieselben wie in
 * windColor(); stehen sie dort einmal anders, muessen sie hier mitwandern.
 */
const WIND_STOPS = [0, 12, 28, 50] as const;

function WindScale({ unit, tag, units }: { unit: string; tag: string; units: "metric" | "imperial" }) {
  return (
    <div className="mt-3">
      <div className="flex h-1.5 gap-0.5" aria-hidden="true">
        {WIND_STOPS.map((s) => (
          <span key={s} className="flex-1 rounded-full" style={{ background: windColor(s) }} />
        ))}
      </div>
      <div className="mt-1 flex text-[9px] leading-none text-ink-dim">
        {WIND_STOPS.map((s, i) => (
          <span key={s} className="tnum flex-1">
            {/* Die erste Marke traegt die Einheit; sie vier Mal zu wiederholen macht die
                Zeile auf der schmalsten Karte unlesbar. */}
            {fmtSpeed(s, units, tag)}
            {i === 0 ? ` ${unit}` : ""}
          </span>
        ))}
      </div>
    </div>
  );
}

function Pill({ ok, okText, badText }: { ok: boolean; okText: string; badText: string }) {
  return (
    <span
      className="rounded-full px-3 py-1 text-xs font-medium"
      style={ok ? { background: tint(BAND.good, 12), color: BAND.good } : { background: tint(BAND.bad, 12), color: BAND.bad }}
    >
      {ok ? okText : badText}
    </span>
  );
}

// Renewable outlook prose, assembled from localized fragments (strength bands +
// a verdict) — never concatenated English. Both halves resolve through t().
function summaryText(t: (k: string) => string, solarYield: number, windCF: number): string {
  const s = solarYield >= 5 ? t("pro.lvl.strong") : solarYield >= 3 ? t("pro.lvl.moderate") : t("pro.lvl.weak");
  const w = windCF >= 0.4 ? t("pro.lvl.strong") : windCF >= 0.2 ? t("pro.lvl.moderate") : t("pro.lvl.light");
  const verdict = solarYield >= 4 || windCF >= 0.35 ? t("pro.renewable.favorable") : t("pro.renewable.belowAvg");
  return `${t("pro.renewable.solarLooks")} ${s}. ${t("pro.renewable.windLooks")} ${w}. ${verdict}`;
}
