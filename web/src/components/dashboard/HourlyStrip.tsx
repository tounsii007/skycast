"use client";

import { formatPrecipitationProbability } from "@/lib/precipitation-probability";
import { m as motion } from "framer-motion";
import { ArrowDown, ArrowUp, Cloud, CloudRain, Droplets, SunMedium, Thermometer, Wind } from "lucide-react";
import { useState } from "react";
import { useForecastData } from "@/lib/forecast-context";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { ForecastAvailability } from "@/components/weather/ForecastAvailability";
import { numRange } from "@/lib/i18n-punctuation";
import { fmtNum, fmtPercent, fmtPrecip, fmtSpeed, fmtTemp, fmtZoned, speedUnit } from "@/lib/units";
import { hotCls, hotStyle } from "@/lib/hot";
import { localizedCondition, precipitationChance } from "@/lib/weather-codes";
import { WeatherIcon } from "@/components/ui/WeatherIcon";
import { HourlyForecast, type HourCell } from "@/components/weather/HourlyForecast";
import { stundenFenster } from "@/lib/weather/current-hour";
import { Skeleton } from "@/components/ui/Skeleton";
import { NextHoursBrief } from "@/components/home/NextHoursBrief";

export function HourlyStrip({ withBrief = false }: { withBrief?: boolean } = {}) {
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
  // Die laufende Stunde kommt aus lib/weather/current-hour — derselben Rechnung, die die
  // Ortsseite benutzt. Hier stand `filter(zeit >= jetzt - 1h)`, was exakt zur vollen Stunde
  // die VERGANGENE Stunde durchliess und ihr das Etikett "Jetzt" gab; die Ortsseite nahm
  // `findIndex(zeit >= jetzt)` und lag dadurch fast immer eine Stunde in der Zukunft. Am
  // 27.09.2026 zeigten die beiden Flaechen deshalb 15,5 und 18,3 Grad fuer denselben
  // Moment — neben einer Messung von 17,6.
  const { hours, jetztIdx } = stundenFenster(
    forecast.hourly.map((h, i) => ({ ...h, i })),
    forecast.current.time,
    24,
  );

  const selectedIndex = Math.min(sel, Math.max(0, hours.length - 1));
  const sh = hours[selectedIndex];
  const selTime = sh ? fmtZoned(sh.time, tag, { hour: "2-digit", minute: "2-digit" }, forecast.timezone) : "";
  const selectedChance = sh ? precipitationChance(sh.precipitationProbability) : null;
  const chanceText = (chance: { value: number | null; estimated: boolean }) => `${chance.estimated ? "≈" : ""}${formatPrecipitationProbability(chance.value, tag)}`;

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
    const istJetzt = idx === jetztIdx;
    const label = istJetzt ? t("lbl.now") : fmtZoned(h.time, tag, { hour: "numeric" }, forecast.timezone);
    const chance = precipitationChance(h.precipitationProbability);
    const pp = chance.value == null ? null : Math.round(chance.value);
    // "Jetzt" traegt die MESSUNG, nicht den Stundenwert des Modells. Der Stundenwert ist ein
    // Mittel ueber sechzig Minuten; direkt unter einem Hero, der die Messung zeigt, sind das
    // zwei Zahlen fuer denselben Moment (gemessen 2,1 Grad auseinander). Jede andere Stunde
    // bleibt die Prognose — etwas anderes gibt es fuer sie nicht.
    const grad = istJetzt && Number.isFinite(forecast.current.temperature)
      ? forecast.current.temperature
      : h.temperature;
    return {
      key: h.time,
      label,
      temp: fmtTemp(grad, units, true, tag),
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
      pop: pp != null && pp >= 20 ? chanceText(chance) : undefined,
      active: idx === selectedIndex,
      now: istJetzt,
      ariaLabel: `${label}, ${fmtTemp(grad, units, true, tag)}, ${localizedCondition(h.weatherCode, code)}, ${t("m.rain")} ${chanceText(chance)}`,
      onSelect: () => setSel(idx),
    };
  });

  return (
    <>
    {!withBrief && forecast.example && <ForecastAvailability forecast={forecast} lang={code} />}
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
      {withBrief && <NextHoursBrief compact />}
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
              <span className="min-w-0 break-words text-sm text-ink-soft">· {localizedCondition(sh.weatherCode, code)}</span>
            </div>
            <div className="grid min-w-0 grid-cols-1 gap-3 text-sm @min-[14rem]:grid-cols-2 @min-[30rem]:grid-cols-3 @min-[48rem]:grid-cols-6">
              <Stat icon={Thermometer} caption={t("lbl.feelsLike")} value={fmtTemp(sh.apparentTemperature, units, true, tag)} />
              <Stat icon={Wind} caption={t("m.wind")} value={sh.windGusts > sh.windSpeed ? `${numRange(fmtSpeed(sh.windSpeed, units, tag), fmtSpeed(sh.windGusts, units, tag), tag)} ${spd}` : `${fmtSpeed(sh.windSpeed, units, tag)} ${spd}`} />
              {/* DAS DEZIMALTRENNZEICHEN GEHOERT DER SPRACHE, und die EINHEIT auch. `toFixed(1)`
                  schrieb hier immer einen Punkt ("0.1 mm") — auf /de gemessen am 03.10.2026, in
                  jeder der 28 Sprachen mit Dezimalkomma genau einmal. Dazu stand "mm" fest, wo
                  ru/uk/bg "мм" schreiben, und ein Nutzer mit imperialen Einheiten bekam Millimeter
                  mit dem Etikett "mm" statt Zoll. `fmtPrecip` loest alle drei auf einmal. */}
              <Stat icon={CloudRain} caption={fmtPrecip(sh.precipitation, units, tag, 1)} value={chanceText(selectedChance!)} />
              <Stat icon={Droplets} caption={t("m.humidity")} value={fmtPercent(sh.humidity, tag)} />
              <Stat icon={SunMedium} caption={t("m.uvIndex")} value={fmtNum(Math.round(sh.uvIndex), tag)} />
              <Stat icon={Cloud} caption={t("m.cloud")} value={fmtPercent(sh.cloudCover, tag)} />
            </div>
            {selectedChance?.estimated && <p className="mt-3 text-xs leading-relaxed text-ink-soft">{t("home.rainEstimate")}</p>}
          </motion.div>
        )}
      </div>
    </HourlyForecast>
    </>
  );
}

function Stat({ icon: Icon, caption, value }: { icon: typeof Wind; caption: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="size-4 shrink-0 text-brand/80" />
      <div className="min-w-0">
        <div className="tnum font-semibold leading-tight text-ink"><bdi dir="ltr">{value}</bdi></div>
        {/* hyphens first, `anywhere` only as the last resort that lets the 3-column grid shrink:
            alone it broke "Luftfeuchtigke|it" mid-syllable with no hyphen (15.09.2026). */}
        <div className="tnum text-sm leading-snug text-ink-soft hyphens-auto [overflow-wrap:anywhere]"><bdi>{caption}</bdi></div>
      </div>
    </div>
  );
}
