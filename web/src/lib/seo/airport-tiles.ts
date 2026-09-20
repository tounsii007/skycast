// SERVER-ONLY — der Kachelbau des /airport-weather-Hubs, einmal.
//
// Warum ausgelagert (18.09.2026): die Kachelreihe der meistgesuchten Flughaefen stand in
// AirportHubBoard, und der standortabhaengige Block darunter zeigte nur Namen und Abstand —
// „Flughaefen in deiner Naehe" ohne einen Messwert, waehrend zwei Zentimeter darueber Sicht,
// Wind und Bewoelkung standen. Beide Reihen zeigen jetzt dasselbe, und zwar aus DIESER
// Funktion: eine zweite Ableitung der Flugkategorie waere genau die Art von Drift, die den
// Hub anders urteilen laesst als die Flughafenseite dahinter.
//
// Gerechnet und uebersetzt wird hier, weil der Block am Besucherort ein Client ist: er soll
// keine Schwelle und kein Etikett im Browser-Bundle tragen (dieselbe Begruendung wie bei
// seo/hub-place-block.ts).
import { getForecastCached, timezoneForCoords } from "@/lib/seo/air-cached";
import { hasForecastData } from "@/lib/seo/data-quality";
import { estimateCeilingFt, flightCategory, categoryColor } from "@/lib/flugwetter";
import { airportPath, type Airport } from "@/lib/seo/airports";
import { airportLabel } from "@/lib/seo/airport-label";
import { apStr } from "@/lib/seo/airport-locales";
import { localizedCountry } from "@/lib/place-i18n";
import { countryName } from "@/lib/seo/place-format";
import { compass, dewPoint, fmtNum, speedUnit } from "@/lib/units";
import { BCP47, type PageLang } from "@/lib/seo/i18n-seo";

/** Eine fertig gerechnete, fertig uebersetzte Kachel — serialisierbar (sie geht auch ueber
 *  die Leitung an den Standort-Block). */
export interface AirportTile {
  href: string;
  label: string;
  iata: string;
  countryCode: string;
  /** Nur fuer Screenreader: die Flagge traegt das Land visuell. */
  country: string;
  cat: string;
  catColor: string;
  facts: Array<{
    label: string;
    value: string;
    /** Erklaert einen Wert, der FEHLT — als title-Attribut an der Zelle. */
    note?: string;
    /** true, wenn `value` kein Messwert ist, sondern die Auskunft, dass keiner vorliegt. */
    missing?: boolean;
  }>;
  /** Nur im Standort-Block: der Abstand, fertig formatiert („42 km"). */
  distance?: string;
}

/**
 * Baut die Kacheln zu einer Liste von Flughaefen. Plaetze ohne Messwerte fallen HERAUS,
 * statt eine Kachel mit Strichen zu stellen — die Reihe beantwortet „wie ist es dort
 * gerade" oder sie schweigt.
 */
export async function airportTiles(
  airports: Airport[],
  lang: PageLang,
  prefix: string,
  distancesKm?: number[],
): Promise<AirportTile[]> {
  const bcp = BCP47[lang];
  const num = (n: number, d = 0) => fmtNum(n, bcp, { maximumFractionDigits: d });
  // Vierstellige Fuss-Werte bekommen ihren Tausenderpunkt: fmtNum schaltet die Gruppierung
  // standardmaessig AB (units.ts), was fuer Messwerte richtig ist und fuer „4700 ft" falsch.
  const grouped = (n: number) => fmtNum(n, bcp, { maximumFractionDigits: 0, useGrouping: true });
  const s = (k: string) => apStr(lang, k);

  // MIT Zeitzone, obwohl die Kachel keine Uhr zeigt: faellt Open-Meteo aus, antwortet MET
  // Norway, und deren Produkt traegt keine Zone — der Mapper raet sie dann aus dem
  // Laengengrad und bucht die Tageswerte um bis zu einen ganzen Tag falsch ein (siehe
  // forecast-tz-wiring.test.ts). Der Nachschlag ist je Koordinate React-memoisiert.
  const forecasts = await Promise.all(
    airports.map(async (a) => getForecastCached(a.lat, a.lon, await timezoneForCoords(a.lat, a.lon))),
  );

  const tiles: AirportTile[] = [];
  for (let i = 0; i < airports.length; i++) {
    const a = airports[i];
    const fc = forecasts[i];
    if (!fc || !hasForecastData(fc)) continue;
    const c = fc.current;
    const dew = dewPoint(c.temperature, c.humidity);
    const ceilingFt = estimateCeilingFt(c.temperature, dew, c.cloudCover);
    // KEIN Messwert, sondern eine Annahme: ohne Sicht rechnet flightCategory mit 10 Meilen
    // weiter, die Kategorie beruht dann allein auf der Wolkenuntergrenze. Das war vorher
    // unsichtbar — die Kachel zeigte einen Strich und daneben ein rundes „VFR". Der Leser
    // erfaehrt es jetzt (`visibilityNoneNote`), und die Annahme steht hier weiterhin, weil die
    // Alternative — gar keine Kategorie — die Reihe an den schwaechsten Datensatz koppelt.
    const hasVis = c.visibility > 0;
    const visSm = hasVis ? c.visibility / 1609.34 : 10;
    const cat = flightCategory(ceilingFt, visSm);
    const km = distancesKm?.[i];
    tiles.push({
      href: `${prefix}${airportPath(a)}`,
      label: airportLabel(a, lang),
      iata: a.iata,
      countryCode: a.countryCode,
      country: localizedCountry(a.countryCode, lang, countryName(a.countryCode)),
      cat,
      catColor: categoryColor(cat),
      facts: [
        hasVis
          ? { label: s("factVisibility"), value: `${num(c.visibility / 1000)} km` }
          : { label: s("factVisibility"), value: s("factVisibilityNone"), note: s("visibilityNoneNote"), missing: true },
        { label: s("factWind"), value: `${num(c.windSpeed)} ${speedUnit("metric", lang)} ${compass(c.windDirection, lang)}` },
        { label: s("factCloud"), value: `${num(c.cloudCover)} %` },
        {
          label: s("factCeiling"),
          value: Number.isFinite(ceilingFt) ? `${grouped(Math.round(ceilingFt / 100) * 100)} ft` : s("ceilingUnlimited"),
        },
      ],
      ...(km != null ? { distance: `${grouped(km)} km` } : {}),
    });
  }
  return tiles;
}
