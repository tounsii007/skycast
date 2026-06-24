"use client";

import Link from "next/link";
import { useLocale } from "@/lib/i18n";
import { conditionLabel, weatherInfo } from "@/lib/weather-codes";
import { ACCENTS } from "@/lib/colors";

export interface NewsRow {
  name: string;
  temp: number;
  tempMax: number;
  tempMin: number;
  wind: number;
  code: number;
  href?: string;
}

const round = (n: number) => Math.round(n);

// Localized column headers + section title (the live values themselves localize via
// conditionLabel; numbers are locale-independent).
const H: Record<string, { rank: string; city: string; cond: string; hilo: string; wind: string; temp: string; hottest: string; windiest: string }> = {
  en: { rank: "#", city: "City", cond: "Condition", hilo: "High / Low", wind: "Wind", temp: "Now", hottest: "Hottest cities right now", windiest: "Windiest cities right now" },
  de: { rank: "#", city: "Stadt", cond: "Wetter", hilo: "Höchst / Tief", wind: "Wind", temp: "Jetzt", hottest: "Heißeste Städte gerade jetzt", windiest: "Windigste Städte gerade jetzt" },
  es: { rank: "#", city: "Ciudad", cond: "Tiempo", hilo: "Máx / Mín", wind: "Viento", temp: "Ahora", hottest: "Ciudades más calurosas ahora", windiest: "Ciudades más ventosas ahora" },
  fr: { rank: "#", city: "Ville", cond: "Temps", hilo: "Max / Min", wind: "Vent", temp: "Actuel", hottest: "Villes les plus chaudes maintenant", windiest: "Villes les plus venteuses maintenant" },
  it: { rank: "#", city: "Città", cond: "Meteo", hilo: "Max / Min", wind: "Vento", temp: "Ora", hottest: "Città più calde in questo momento", windiest: "Città più ventose in questo momento" },
  pt: { rank: "#", city: "Cidade", cond: "Tempo", hilo: "Máx / Mín", wind: "Vento", temp: "Agora", hottest: "Cidades mais quentes agora", windiest: "Cidades mais ventosas agora" },
  nl: { rank: "#", city: "Stad", cond: "Weer", hilo: "Hoog / Laag", wind: "Wind", temp: "Nu", hottest: "Heetste steden op dit moment", windiest: "Winderigste steden op dit moment" },
};

export function NewsRanking({ rows, metric }: { rows: NewsRow[]; metric: "heat" | "wind" }) {
  const { locale } = useLocale();
  const lc = locale.code;
  const h = H[lc] ?? H.en;
  const isWind = metric === "wind";
  // Extreme thresholds trigger the red, blinking alarm.
  const alarm = (r: NewsRow) => (isWind ? r.wind >= 50 : r.temp >= 33);

  return (
    <section className="overflow-hidden rounded-3xl glass" aria-label={isWind ? h.windiest : h.hottest}>
      <h2 className="px-5 pb-1 pt-5 text-sm font-semibold text-ink">{isWind ? h.windiest : h.hottest}</h2>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-[10px] uppercase tracking-wide text-ink-dim">
            <th className="py-2 pl-5 pr-2 font-semibold">{h.rank}</th>
            <th className="px-2 py-2 font-semibold">{h.city}</th>
            <th className="hidden px-2 py-2 font-semibold sm:table-cell">{h.cond}</th>
            <th className="hidden px-2 py-2 text-right font-semibold md:table-cell">{h.hilo}</th>
            <th className="hidden px-2 py-2 text-right font-semibold sm:table-cell">{h.wind}</th>
            <th className="py-2 pl-2 pr-5 text-right font-semibold">{isWind ? h.wind : h.temp}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => {
            const lead = isWind ? `${round(r.wind)} km/h` : `${round(r.temp)}°C`;
            const isAlarm = alarm(r);
            // Podium colours for the top three, consistent with the best-weather rankings.
            const medal = i === 0 ? "#f5c451" : i === 1 ? "#cdd5e0" : i === 2 ? "#cd8e57" : null;
            return (
              <tr key={r.name} className="border-t border-white/5 transition hover:bg-white/[0.03]">
                <td className={`py-2.5 pl-5 pr-2 text-xs tnum ${medal ? "font-bold" : "text-ink-dim"}`} style={medal ? { color: medal } : undefined}>{i + 1}</td>
                <td className="px-2 py-2.5 font-medium text-ink">
                  {r.href ? <Link href={r.href} className="transition hover:underline">{r.name}</Link> : r.name}
                </td>
                <td className="hidden px-2 py-2.5 text-ink-dim sm:table-cell">{conditionLabel(weatherInfo(r.code).kind, lc)}</td>
                <td className="hidden px-2 py-2.5 text-right tnum text-ink-soft md:table-cell">{round(r.tempMax)}° / {round(r.tempMin)}°</td>
                <td className="hidden px-2 py-2.5 text-right tnum text-ink-dim sm:table-cell">{round(r.wind)} km/h</td>
                <td className="py-2.5 pl-2 pr-5 text-right">
                  <span
                    className={`tnum font-semibold ${isAlarm ? "skycast-alarm" : ""}`}
                    style={{ color: isAlarm ? ACCENTS.bad : i === 0 ? (isWind ? ACCENTS.warn : ACCENTS.bad) : undefined }}
                  >
                    {lead}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
