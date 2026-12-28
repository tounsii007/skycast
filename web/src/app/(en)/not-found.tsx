import { NotFoundView } from "@/components/seo/NotFoundView";

// Branded 404 for every notFound() raised inside the ENGLISH tree — the SEO catch-alls
// (air-quality / pollen / compare / country / …) — so a bad slug lands on a helpful,
// on-theme page instead of a bare default. The body is the client NotFoundView so its copy
// + links follow the app language (34 locales).
//
// ACHTUNG — DER HTTP-STATUS IST HIER 200, NICHT 404. Frueher stand an dieser Stelle "Next
// returns the 404 status automatically"; unter app/(en)/loading.tsx stimmt das nicht. Die
// Suspense-Grenze dieser Datei umschliesst JEDE Seite der Gruppe, der Strom startet mit den
// Kopfzeilen, und danach kann Next den Status nicht mehr aendern — dieselbe Mechanik, die
// schon einen redirect() unter der Grenze wirkungslos gemacht hat (siehe canonical-path.ts).
//
// Das ist dokumentiertes Verhalten, kein Fehler:
// node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/loading.md,
// Abschnitt "Status Codes". Next legt dafuer `<meta name="robots" content="noindex">` in den
// Strom, und GENAU DARAN haengt die Schutzwirkung: die Seite wird nicht indexiert, obwohl sie
// 200 antwortet. Gemessen 23.09.2026 an acht erfundenen Slugs quer durch die Vertikalen —
// alle 200, alle noindex. deploy/vps-update.sh prueft es seither bei jedem Deploy nach.
//
// Wer hier einen echten 404 braucht (Analyse, Compliance), muss die Existenz VOR dem Streamen
// pruefen — laut derselben Doku in `proxy`. Fuer die Ortsseiten hiesse das ein Datenbankzugriff
// pro Anfrage; gemessen am 23.09.2026 traf keine einzige von 200 zufaelligen Ortsadressen aus
// dem Zugriffslog eine Nicht-gefunden-Seite, und alle Hub-Routen zusammen kamen auf 68 Anfragen
// am Tag. Der Preis lohnt den Ertrag also nicht — die Entscheidung ist gemessen, nicht geraten.
//
// UPDATE 28.12.2026: app/(en)/loading.tsx no longer exists in the tree, so the
// mechanism above may no longer apply and the status may be a real 404 again.
// That is NOT verified — re-measure status + noindex live before relying on
// either behaviour, then replace this note with the measured result.
//
// Mirrored by app/(intl)/not-found.tsx: with two root layouts each route group needs its
// own copy. A URL that matches no route at all has no group, and is handled by
// app/global-not-found.tsx.
export default function NotFound() {
  return <NotFoundView />;
}
