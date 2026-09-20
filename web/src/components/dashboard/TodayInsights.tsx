"use client";

/**
 * DIE HEUTE-KARTE DER UEBERSICHT (§27).
 *
 * Vier Werte, dieselben wie auf der Ortsseite, im gemeinsamen Bauteil
 * (components/weather/TodayConditions): Sonnenaufgang, Sonnenuntergang, UV, Regen.
 *
 * WAS SICH GEGENUEBER DEM BESTAND AENDERT, und warum es eine Abwaegung ist:
 *
 * Diese Karte war bisher BEDINGT. Sie zeigte das UV nur ab Index 3 ("Eine ganze Kachelzeile,
 * um zu sagen, dass nichts zu tun ist", steht dazu im Quelltext des Heros), den Regen nur ab
 * 40 % und die Sonnenzeiten nur unterhalb von `lg` — auf dem Desktop standen sie schon in der
 * Sonnenbogen-Karte der Seitenspalte. Bei ruhiger Lage verschwand die Karte ganz.
 *
 * Das war gut begruendet. §27 verlangt trotzdem die vier festen Felder, und die Vorlagen
 * zeigen "UV 2 · Niedrig" ausdruecklich auch dann, wenn nichts zu tun ist. Der Kompromiss
 * steht im BAND statt in der Sichtbarkeit: der Wert steht immer, aber mit seinem Wort daneben.
 * Wer hinsieht, liest in einem Blick, dass nichts zu tun ist — statt es aus einer Luecke zu
 * raten. Eine fehlende Kachel ist keine Entwarnung, sie ist eine offene Frage.
 *
 * Die DOPPELUNG auf dem Desktop bleibt damit aber ein echter Einwand: ab `lg` stehen die
 * Sonnenzeiten hier UND auf dem Bogen der Seitenspalte. Gegen eine Karte mit zwei statt vier
 * Feldern auf dem Desktop hat §27 die klarere Vorgabe (vier Spalten), und der Bogen zeigt
 * mehr als die Zeiten — er zeigt den Stand. Gelöst ist der Einwand nicht; er ist eine
 * Entscheidung fuer die Vorgabe.
 *
 * Zeiten gehen durch fmtZoned (der Vorhersage-Zeitzonen-Vertrag — nie `new Date()` mit
 * timeZone fuer die Anzeige), damit sie ueber Zeitzonen hinweg stimmen.
 */
import { CloudRain, Sunrise, Sunset, SunMedium } from "lucide-react";
import { useForecastData } from "@/lib/forecast-context";
import { useLocale } from "@/lib/i18n";
import { fmtNum, fmtPercent, fmtZoned, uvBand } from "@/lib/units";
import { ACCENTS, METRIC } from "@/lib/colors";
import { effectivePop } from "@/lib/weather-codes";
import { TodayConditions, type TodayItem } from "@/components/weather/TodayConditions";

const round = (n: number) => Math.round(n);
const dayOf = (iso: string) => (iso || "").slice(0, 10);

export function TodayInsights() {
  const { forecast, loading } = useForecastData();
  const { t, tag, code } = useLocale();

  if (loading || !forecast) return null;
  const fc = forecast;
  const d0 = fc.daily?.[0];
  if (!d0) return null;

  const tz = fc.timezone;
  const hhmm = (s: string) => fmtZoned(s, tag, { hour: "2-digit", minute: "2-digit" }, tz);
  const today = dayOf(fc.current.time);

  // Der Tagesspitzenwert des UV, nicht der aktuelle: um 22 Uhr ist der aktuelle null, und
  // "UV 0" waere als Tagesaussage falsch.
  const dayHours = (fc.hourly ?? []).filter((h) => dayOf(h.time) === today);
  let uvMax = d0.uvIndexMax ?? 0;
  for (const h of dayHours) if (h.uvIndex != null && h.uvIndex > uvMax) uvMax = h.uvIndex;

  // effectivePop: eine Stunde, die nach ihrem Wettercode eindeutig regnet, zaehlt auch dann,
  // wenn die gemeldete Wahrscheinlichkeit null ist.
  const regen = Math.max(
    round(d0.precipitationProbability ?? 0),
    ...dayHours.map((h) => round(effectivePop(h.precipitationProbability, h.weatherCode, h.precipitation))),
    0,
  );

  const band = uvBand(uvMax, code);

  const items: TodayItem[] = [];
  if (d0.sunrise) items.push({ key: "sunrise", label: t("m.sunrise"), value: hhmm(d0.sunrise), icon: <Sunrise className="size-4" aria-hidden="true" />, accent: ACCENTS.warn });
  if (d0.sunset) items.push({ key: "sunset", label: t("m.sunset"), value: hhmm(d0.sunset), icon: <Sunset className="size-4" aria-hidden="true" />, accent: ACCENTS.hot });
  items.push({
    key: "uv",
    label: t("m.uvIndex"),
    value: fmtNum(round(uvMax), tag),
    note: band.label,
    noteColor: band.color,
    icon: <SunMedium className="size-4" aria-hidden="true" />,
    accent: METRIC.uv,
  });
  items.push({
    key: "rain",
    label: t("m.rain"),
    value: fmtPercent(regen, tag),
    icon: <CloudRain className="size-4" aria-hidden="true" />,
    accent: METRIC.precip,
  });

  return <TodayConditions label={t("lbl.today")} items={items} />;
}
