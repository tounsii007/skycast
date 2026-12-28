import { cache } from "react";
import { getEnsembleDirect } from "@/lib/ensemble-server";
import { hasEnsembleData } from "@/lib/seo/data-quality";
import { withLastGood } from "@/lib/seo/last-good";

/** Per-request-memoised ensemble/confidence fetch (React cache), shared by a /forecast-confidence
 *  page's generateMetadata (index gate) and its render, so a single request hits the upstream at
 *  most once and both halves see the same answer.
 *
 *  MIT LETZTEM GUTEN WERT, aus demselben Grund wie [mountain-cached] — und hier mit einem
 *  eigenen: die Ensemble-Familie hat KEINEN customer-*-Host, ein bezahlter Schluessel hebt ihre
 *  429-Decke also nicht. Darum sitzt im api zusaetzlich ein Semaphor von vier Plaetzen vor
 *  /om/ensemble und /om/flood (UpstreamProxyService.HEAVY_GATE), das sechs Sekunden auf einen
 *  Platz wartet — waehrend der Abruf hier nach 4,5 s aufgibt (SSR_UPSTREAM_TIMEOUT_MS). Unter
 *  Andrang laeuft die Geduld dieser Seite also ab, BEVOR der api ueberhaupt entschieden hat:
 *  jeder gestaute Abruf wird clientseitig abgebrochen, und das ist keine seltene Verkettung,
 *  sondern der Normalfall, sobald mehr als vier dieser Abrufe gleichzeitig unterwegs sind.
 *
 *  Gemessen am 06.10.2026: /forecast-confidence/united-states/golden = 173 KB, drei h2,
 *  `noindex, follow` — dieselbe Titel-Seite wie /mountain-weather und /flood-risk.
 *
 *  `hasEnsembleData` ist dieselbe Pruefung, die das robots-Tor der Seite benutzt. */
export const getEnsembleCached = cache(async (lat: number, lon: number) =>
  withLastGood("ensemble", lat, lon, () => getEnsembleDirect(lat, lon), hasEnsembleData),
);
