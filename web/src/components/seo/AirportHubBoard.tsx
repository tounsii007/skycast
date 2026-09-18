// SERVER-ONLY (liest den Flughafen-Datensatz und holt Vorhersagen) — die Live-Kachelreihe des
// /airport-weather-Hubs.
//
// Warum sie existiert: der Hub trug am 18.09.2026 exakt eine nackte Länderliste und keinen
// einzigen Messwert. Eine Vertikale, die auf 8.600 Seiten mit Sicht, Wolkenuntergrenze und
// Flugkategorie steht, muss über ihrem Verzeichnis zeigen, WAS dort unten steht — sonst ist
// der Hub eine Inhaltsangabe ohne Inhalt.
//
// Bewusst SSR und nicht am Besucherstandort: diese Reihe ist die crawlbare Hälfte. Der
// standortabhängige Block steht darunter (AirportHubNearby) und ist deshalb ein Client.
//
// Die Kachel zeigt dieselben vier Werte, mit denen die Flughafenseite selbst aufmacht, und
// leitet die Flugkategorie mit derselben Funktion ab (flugwetter.ts) — der Hub darf den Platz
// nicht anders bewerten als die Seite dahinter.
import Link from "next/link";
import { Plane } from "lucide-react";
import { getForecastCached, timezoneForCoords } from "@/lib/seo/air-cached";
import { hasForecastData } from "@/lib/seo/data-quality";
import { estimateCeilingFt, flightCategory, categoryColor } from "@/lib/flugwetter";
import { featuredAirports } from "@/lib/seo/airport-hub-featured";
import { airportPath } from "@/lib/seo/airports";
import { airportLabel } from "@/lib/seo/airport-label";
import { apStr } from "@/lib/seo/airport-locales";
import { localizedCountry } from "@/lib/place-i18n";
import { countryName } from "@/lib/seo/place-format";
import { Flag } from "@/components/ui/Flag";
import { compass, dewPoint, fmtNum, speedUnit } from "@/lib/units";
import { tint } from "@/lib/colors";
import { BCP47, type PageLang } from "@/lib/seo/i18n-seo";

interface Tile {
  href: string;
  label: string;
  iata: string;
  countryCode: string;
  country: string;
  cat: string;
  catColor: string;
  facts: Array<{ label: string; value: string }>;
}

export async function AirportHubBoard({ lang, prefix, heading }: { lang: PageLang; prefix: string; heading: string }) {
  const bcp = BCP47[lang];
  const num = (n: number, d = 0) => fmtNum(n, bcp, { maximumFractionDigits: d });
  // Vierstellige Fuss-Werte bekommen ihren Tausenderpunkt: fmtNum schaltet die Gruppierung
  // standardmaessig AB (units.ts), was fuer Messwerte richtig ist und fuer „4700 ft" falsch.
  const grouped = (n: number) => fmtNum(n, bcp, { maximumFractionDigits: 0, useGrouping: true });
  const s = (k: string) => apStr(lang, k);
  const airports = featuredAirports(lang, 6);

  const tiles: Tile[] = [];
  // MIT Zeitzone, obwohl die Kachel keine Uhr zeigt: faellt Open-Meteo aus, antwortet MET
  // Norway, und deren Produkt traegt keine Zone — der Mapper raet sie dann aus dem
  // Laengengrad und bucht die Tageswerte um bis zu einen ganzen Tag falsch ein (siehe
  // forecast-tz-wiring.test.ts). Der Nachschlag ist je Koordinate React-memoisiert.
  const forecasts = await Promise.all(
    airports.map(async (a) => getForecastCached(a.lat, a.lon, await timezoneForCoords(a.lat, a.lon))),
  );

  for (let i = 0; i < airports.length; i++) {
    const a = airports[i];
    const fc = forecasts[i];
    // Ein Flughafen ohne Messwerte fällt aus der Reihe, statt eine Kachel mit Strichen zu
    // stellen: die Reihe soll die Frage „wie ist es dort gerade" beantworten oder schweigen.
    if (!fc || !hasForecastData(fc)) continue;
    const c = fc.current;
    const dew = dewPoint(c.temperature, c.humidity);
    const ceilingFt = estimateCeilingFt(c.temperature, dew, c.cloudCover);
    const visSm = c.visibility > 0 ? c.visibility / 1609.34 : 10;
    const cat = flightCategory(ceilingFt, visSm);
    const facts = [
      { label: s("factVisibility"), value: c.visibility > 0 ? `${num(c.visibility / 1000)} km` : "—" },
      { label: s("factWind"), value: `${num(c.windSpeed)} ${speedUnit("metric", lang)} ${compass(c.windDirection)}` },
      { label: s("factCloud"), value: `${num(c.cloudCover)} %` },
      {
        label: s("factCeiling"),
        value: Number.isFinite(ceilingFt) ? `${grouped(Math.round(ceilingFt / 100) * 100)} ft` : s("ceilingUnlimited"),
      },
    ];
    tiles.push({
      href: `${prefix}${airportPath(a)}`,
      label: airportLabel(a, lang),
      iata: a.iata,
      countryCode: a.countryCode,
      country: localizedCountry(a.countryCode, lang, countryName(a.countryCode)),
      cat,
      catColor: categoryColor(cat),
      facts,
    });
  }

  // Alle sechs Vorhersagen tot (Open-Meteo gedrosselt) → der Block verschwindet, statt eine
  // Überschrift über sechs Platzhaltern stehen zu lassen. Das Verzeichnis darunter trägt die
  // Seite dann allein, wie zuvor.
  if (!tiles.length) return null;

  return (
    <section className="rounded-3xl glass p-5" aria-label={heading}>
      <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
        <Plane className="size-4 text-accent" aria-hidden="true" />
        {heading}
      </h2>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {tiles.map((t) => (
          <li key={t.iata}>
            <Link href={t.href} className="block rounded-2xl inset-surface px-3.5 py-3 transition hover:bg-veil">
              <span className="flex items-center gap-2">
                <span className="flag-dot">
                  <Flag code={t.countryCode} />
                </span>
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{t.label}</span>
                <span className="font-mono text-xs text-ink-dim">{t.iata}</span>
              </span>
              <span
                className="mt-2 inline-flex items-baseline rounded-full px-2 py-0.5 text-xs font-semibold"
                style={{ background: tint(t.catColor, 16), color: t.catColor }}
              >
                {t.cat}
              </span>
              <span className="sr-only">{t.country}</span>
              {/* Etikett OBEN, Wert darunter — nicht nebeneinander: auf 375 px teilen sich zwei
                  Spalten rund 150 px, und „Wolkenuntergrenze" neben „Unbegrenzt" lief dort
                  ineinander (Nutzerbefund 18.09.2026). Gestapelt hat jede Zeile die volle
                  Spaltenbreite, und der Wert bleibt einzeilig. */}
              <span className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5">
                {t.facts.map((f) => (
                  <span key={f.label} className="flex flex-col gap-0.5 text-[13px]">
                    <span className="text-[11px] leading-tight text-ink-dim">{f.label}</span>
                    <span className="tnum whitespace-nowrap text-ink-soft">{f.value}</span>
                  </span>
                ))}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-ink-dim">{s("estimateNote")}</p>
    </section>
  );
}
