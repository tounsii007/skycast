import { cache } from "react";
import { getSoaringDirect } from "@/lib/soaring-server";
import { hasSoaringData } from "@/lib/seo/data-quality";
import { withLastGood } from "@/lib/seo/last-good";

/** Per-request-memoised thermal/soaring fetch (React cache), shared by a /soaring-weather page's
 *  generateMetadata (index gate) and its render, so a single request hits the upstream at most
 *  once and both halves see the same answer.
 *
 *  (Der Kommentar hier sprach bis v1.38.34 von /mountain-weather — eine mitkopierte Zeile, die
 *  nie gestimmt hat.)
 *
 *  MIT LETZTEM GUTEN WERT, als letzte der sechs Ansichten, die am 06.10.2026 reihum die
 *  Titel-Seite auslieferten. Gemessen an demselben Ort, kalt gerendert, auf gesunder Maschine
 *  (load 1,77) und bei antwortender Quelle:
 *
 *    fire-weather     234.837 B   7 h2   4,14 s
 *    farming-weather  271.464 B   9 h2   2,85 s
 *    soaring-weather  173.656 B   3 h2   4,71 s   ← Titel-Seite
 *
 *  Die Seiten, die durchkommen, brauchen 2,8–4,9 s; der Deckel fuer einen einzelnen Abruf lag
 *  bei 4,5 s. Diese Ansicht lag knapp darueber — und hatte nichts, was den Abbruch auffaengt.
 *
 *  `hasSoaringData` ist dieselbe Pruefung, die das robots-Tor der Seite benutzt (microNicheGate),
 *  sonst landet im Cache, was das Tor ohnehin ablehnt. */
export const getSoaringCached = cache(async (lat: number, lon: number) =>
  withLastGood("soaring", lat, lon, () => getSoaringDirect(lat, lon), hasSoaringData),
);
