"use client";

import { m as motion } from "framer-motion";
import { ArrowDown, ArrowUp, Cloud, CloudRain, Droplets, SunMedium, Thermometer, Wind } from "lucide-react";
import { useState } from "react";
import { useForecastData } from "@/lib/forecast-context";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { numRange } from "@/lib/i18n-punctuation";
import { fmtNum, fmtPercent, fmtSpeed, fmtTemp, fmtZoned, speedUnit } from "@/lib/units";
import { hotCls, hotStyle } from "@/lib/hot";
import { localizedCondition, effectivePop } from "@/lib/weather-codes";
import { WeatherIcon } from "@/components/ui/WeatherIcon";
import { HourlyForecast, type HourCell } from "@/components/weather/HourlyForecast";
import { Skeleton } from "@/components/ui/Skeleton";

export function HourlyStrip() {
  const { forecast, loading } = useForecastData();
  const { units } = useLocation();
  const { t, tag, code } = useLocale();
  const [sel, setSel] = useState(0);

  if (loading || !forecast) {
    return <Skeleton className="h-[150px] rounded-3xl glass" />;
  }

  const spd = speedUnit(units, code);
  // Today's daily extremes (same source the hero shows), so the strip header
  // frames each hour against the day's low / high.
  const today = forecast.daily[0];
  const now = new Date(forecast.current.time).getTime();
  const hours = forecast.hourly
    .map((h, i) => ({ ...h, i }))
    .filter((h) => new Date(h.time).getTime() >= now - 3600_000)
    .slice(0, 24);

  const sh = hours[Math.min(sel, hours.length - 1)] ?? hours[0];
  const selTime = sh ? fmtZoned(sh.time, tag, { hour: "2-digit", minute: "2-digit" }, forecast.timezone) : "";

  /**
   * Die Stunden als Zellen des GEMEINSAMEN Bauteils (components/weather/HourlyForecast).
   *
   * Was die Uebersicht voraus hat, bleibt: jede Stunde ist ein Knopf, der die Detailtafel
   * darunter umschaltet. Was sie NICHT mehr selbst baut, ist die Leiste — die ist auf der
   * Ortsseite dieselbe (§43).
   *
   * Die Wind-Zeile der alten Kachel faellt weg. Sie stand als vierte Zeile auf einer 62 px
   * schmalen Kachel unter Uhrzeit, Symbol, Grad und Regen; der Wert der ausgewaehlten Stunde
   * steht eine Handbreit darunter in der Detailtafel, mit Boe und Einheit.
   */
  const zellen: HourCell[] = hours.map((h, idx) => {
    const label = idx === 0 ? t("lbl.now") : fmtZoned(h.time, tag, { hour: "numeric" }, forecast.timezone);
    const pp = Math.round(effectivePop(h.precipitationProbability, h.weatherCode, h.precipitation));
    return {
      key: h.time,
      label,
      temp: fmtTemp(h.temperature, units, true, tag),
      // DASSELBE Symbol wie auf der Ortsseite — statisch, aus dem Haus-Symbolsatz.
      //
      // Hier stand das animierte, illustrative. Nebeneinander gelegt sahen die beiden
      // Stundenleisten damit aus wie zwei Anwendungen: links Strichsymbole, rechts gemalte.
      // §34 verbietet die Mischung ausdruecklich und zieht die Grenze genau dort, wo sie
      // jetzt liegt: "Fuer Hauptwetterzustand darf ein hochwertiger illustrativer Weather
      // Icon Style verwendet werden. UI Icons bleiben konsistent mit dem bestehenden
      // Icon-System." Der Hero traegt also weiter das gemalte, die Leiste das der Anwendung.
      //
      // Nebenher fallen damit VIERUNDZWANZIG framer-motion-Instanzen aus der Uebersicht —
      // eine je Stunde, jede mit eigener Animationsschleife, direkt unter dem LCP-Element.
      icon: (
        <WeatherIcon
          code={h.weatherCode}
          isDay={h.isDay}
          className="size-8 text-ink-soft"
          aria-hidden="true"
        />
      ),
      // fmtPercent, nicht das Zeichen von Hand anhaengen: achtundzwanzig der vierunddreissig
      // Sprachen setzen ein geschuetztes Leerzeichen davor, sechs nicht. Wer es selbst
      // anhaengt, schreibt auf einer franzoesischen Seite "96%" neben ein "Humidité 60 %" aus
      // der Prosa. units.percent.guard.test.ts haelt das fest — und hat es hier gefangen.
      // (Der Waechter liest den Quelltext, Kommentare eingeschlossen: das Muster darf hier
      // also auch nicht als Beispiel stehen.)
      pop: pp >= 20 ? fmtPercent(pp, tag) : undefined,
      active: idx === sel,
      ariaLabel: `${label}, ${fmtTemp(h.temperature, units, true, tag)}, ${localizedCondition(h.weatherCode, code)}`,
      onSelect: () => setSel(idx),
    };
  });

  return (
    <HourlyForecast
      label={t("sec.hourly")}
      hours={zellen}
      headerExtra={
        today ? (
          <div
            className="ms-auto flex items-center gap-3 text-xs text-ink-soft"
            role="img"
            aria-label={`${t("chart.low")} ${fmtTemp(today.tempMin, units, true, tag)}, ${t("chart.high")} ${fmtTemp(today.tempMax, units, true, tag)}`}
          >
            <span className="tnum flex items-center gap-1" aria-hidden="true">
              <ArrowDown className="size-3.5 text-cold" />
              {fmtTemp(today.tempMin, units, true, tag)}
            </span>
            <span className={hotCls("tnum flex items-center gap-1", today.tempMax)} style={hotStyle(today.tempMax)} aria-hidden="true">
              <ArrowUp className="size-3.5 text-hot" />
              {fmtTemp(today.tempMax, units, true, tag)}
            </span>
          </div>
        ) : undefined
      }
    >
      {/* Selecting an hour swaps this panel's contents silently for SR users.
          A STABLE polite live region (it persists across selections — only the
          inner motion.div remounts, keyed on the hour) announces the newly
          selected hour's detail without interrupting. polite, not assertive:
          this is a user-driven browse, not an alert. */}
      <div aria-live="polite">
        {sh && (
          <motion.div
            key={sh.time}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="inset-surface mt-3 rounded-2xl p-3"
          >
            <div className="mb-2.5 flex items-center gap-2">
              <WeatherIcon code={sh.weatherCode} isDay={sh.isDay} className="size-6 text-ink-soft" aria-hidden="true" />
              <span className="tnum text-sm font-semibold text-ink">{selTime}</span>
              <span className="truncate text-xs text-ink-soft">· {localizedCondition(sh.weatherCode, code)}</span>
            </div>
            <div className="grid grid-cols-3 gap-3 gap-y-3 text-xs sm:grid-cols-6">
              <Stat icon={Thermometer} caption={t("lbl.feelsLike")} value={fmtTemp(sh.apparentTemperature, units, true, tag)} />
              <Stat icon={Wind} caption={t("m.wind")} value={sh.windGusts > sh.windSpeed ? `${numRange(fmtSpeed(sh.windSpeed, units, tag), fmtSpeed(sh.windGusts, units, tag), tag)} ${spd}` : `${fmtSpeed(sh.windSpeed, units, tag)} ${spd}`} />
              <Stat icon={CloudRain} caption={`${sh.precipitation.toFixed(1)} mm`} value={fmtPercent(sh.precipitationProbability, tag)} />
              <Stat icon={Droplets} caption={t("m.humidity")} value={fmtPercent(sh.humidity, tag)} />
              <Stat icon={SunMedium} caption={t("m.uvIndex")} value={fmtNum(Math.round(sh.uvIndex), tag)} />
              <Stat icon={Cloud} caption={t("m.cloud")} value={fmtPercent(sh.cloudCover, tag)} />
            </div>
          </motion.div>
        )}
      </div>
    </HourlyForecast>
  );
}

function Stat({ icon: Icon, caption, value }: { icon: typeof Wind; caption: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="size-4 shrink-0 text-brand/80" />
      <div className="min-w-0">
        <div className="tnum font-semibold leading-tight text-ink">{value}</div>
        {/* hyphens first, `anywhere` only as the last resort that lets the 3-column grid shrink:
            alone it broke "Luftfeuchtigke|it" mid-syllable with no hyphen (15.09.2026). */}
        <div className="tnum text-[10px] leading-tight text-ink-dim hyphens-auto [overflow-wrap:anywhere]">{caption}</div>
      </div>
    </div>
  );
}
