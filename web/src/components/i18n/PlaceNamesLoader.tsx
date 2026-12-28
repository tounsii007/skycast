"use client";

import { useEffect } from "react";
import { APP_VERSION } from "@/lib/version";
import { useLocale } from "@/lib/i18n";
import {
  installPlaceNames,
  hasPlaceNames,
  type PlaceNamesSlice,
} from "@/lib/place-i18n-client";

// HOLT DIE ORTSNAMEN-SCHEIBE DER AKTIVEN SPRACHE — nach dem Mounten, einmal je Sprache.
//
// WARUM (gemessen 12.10.2026, docs/pagespeed-plan-2026-10-12.md, Befund B2). Bis dahin trug
// `shell/TopBar`/`Sidebar`/`PageHeading` den vollen Importbaum von `place-i18n` ins
// Client-Buendel: 396 KB brotli / 1.269 KB roh, Staedtenamen in zehn Schriftsystemen, weltweit,
// im HTML von 11 von 11 geprueften Ansichten. Jetzt kommt eine Sprache als JSON
// (94–127 KB brotli, /api/place-names/<lang>), unveraenderlich gecacht.
//
// WARUM „NACH DEM MOUNTEN" HIER KEIN HYDRATIONSRISIKO IST, und das ist der Grund, warum diese
// Komponente so einfach sein darf: die Shell rendert serverseitig und im ersten Client-Render
// gar keinen echten Ortsnamen. `location-context` startet mit `resolved: false` und zeigt bis
// dahin ausdruecklich einen Platzhalter statt des Vorgabeorts; der echte Ort kommt erst aus
// localStorage / IP / Geraetestandort, also ebenfalls erst nach dem Mounten. Es gibt an dieser
// Stelle also kein serverseitig gerendertes Markup, von dem der Client abweichen koennte.
//
// H1, `<title>`, Brotkrume-JSON-LD und WebPage.name sind davon UNBERUEHRT: die rendert der
// Server durch das unveraenderte `place-i18n`.
//
// Der Rueckfall ist still und richtig: solange die Scheibe fehlt (offline, 404, langsame
// Leitung), gibt `localizedCity` den Namen unveraendert zurueck — derselbe Rueckfall, den es
// seit jeher fuer eine fehlende Tabellenzeile nimmt.
export function PlaceNamesLoader() {
  const { code } = useLocale();

  useEffect(() => {
    const base = code.split("-")[0];
    if (!base || hasPlaceNames(base)) return;
    let alive = true;
    // `?v=` = die App-Version, aus demselben Grund wie bei /api/i18n: die Route antwortet
    // `immutable, max-age=86400` auf einer URL, die sich zwischen zwei Auslieferungen nicht
    // aendert, und ein Browser behielte sonst die Scheibe von gestern.
    fetch(`/api/place-names/${encodeURIComponent(base)}?v=${APP_VERSION}`)
      .then((r) => (r.ok ? (r.json() as Promise<PlaceNamesSlice>) : Promise.reject(r.status)))
      .then((slice) => {
        if (!alive) return;
        // Weckt jede Komponente, die an `usePlaceNames()` haengt.
        installPlaceNames(slice);
      })
      .catch(() => {
        /* offline / 404 -> der Name bleibt, wie er kam */
      });
    return () => {
      alive = false;
    };
  }, [code]);

  return null;
}
