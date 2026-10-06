import { cache } from "react";
import { getMountainDirect } from "@/lib/mountain-server";
import { hasMountainData } from "@/lib/seo/data-quality";
import { withLastGood } from "@/lib/seo/last-good";

/** Per-request-memoised mountain/altitude fetch (React cache), shared by a /mountain-weather
 *  page's generateMetadata (index gate) and its render, so a single request hits the upstream at
 *  most once. Both halves therefore see the SAME answer — the metadata can noindex a transient
 *  thin fallback instead of indexing an empty page.
 *
 *  MIT LETZTEM GUTEN WERT, wie /air-quality und /flood-risk ihn laengst haben. Gemessen am
 *  06.10.2026: /mountain-weather lieferte fuer JEDEN geprueften Ort die Titel-Seite —
 *  united-states/golden (1.733 m), france/chamonix-mont-blanc, germany/garmisch-partenkirchen,
 *  173 KB statt 508 KB, drei h2 statt vierzehn —, waehrend dieselbe Abfrage direkt an Open-Meteo
 *  fuer dieselben Koordinaten in 0,55–0,94 s mit 27 KB antwortete: Hoehe 1.733 m, Temperatur
 *  26,8 °C, Nullgradgrenze 4.540 m, sieben Tage. `hasMountainData` haette zugestimmt. Die Quelle
 *  lieferte also; der Weg dorthin nicht.
 *
 *  Warum ausgerechnet diese Ansicht. /weather ueberlebt denselben Ausfall, weil es nach einem
 *  gescheiterten Open-Meteo-Versuch MET Norway nimmt (vier Anlaeufe, je 8 s — forecast-server.ts,
 *  und der Kommentar dort benennt genau diesen Fehler: "a single transient blip here would
 *  ISR-CACHE an empty page for the whole revalidate window"). Diese Ansicht hatte weder einen
 *  zweiten Anbieter noch einen Wiederholungsversuch noch einen letzten guten Wert — ein
 *  `catch { return null }` und sonst nichts. Ein Aussetzer von Sekunden schrieb damit `noindex`
 *  plus Titel-Seite fuer die vollen 30 Minuten des ISR-Fensters in den Eintrag.
 *
 *  `hasMountainData` ist hier Pflicht und nicht Geschmack: es MUSS dieselbe Pruefung sein, die
 *  das robots-Tor der Seite benutzt (page.tsx: `cityDataRobots(city, hasMountainData(data))`),
 *  sonst landet eine Messung im Cache, die das Tor ohnehin ablehnt. */
export const getMountainCached = cache(async (lat: number, lon: number) =>
  withLastGood("mountain", lat, lon, () => getMountainDirect(lat, lon), hasMountainData),
);
