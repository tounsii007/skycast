// 96 SACKGASSEN, DIE EINEN AUSWEG HABEN.
//
// `/weather/<ein-segment>` loest den Abschnitt als ORTSNAMEN auf, nicht als Land
// ([[weather-land-ist-keine-laenderseite]]). Fuer 96 der 248 Laender-Slugs gibt es keinen Ort
// dieses Namens, und die Adresse antwortet mit „location not found" — gemessen am 13.10.2026
// ueber alle 248:
//
//     Soft-404 (HTTP 200 + „location not found")    96
//     auf einen Ort aufgeloest                     152
//     echte Nicht-200                                0
//
// Fuer den Index ist das harmlos: `notFound()` unterhalb von `loading.tsx` streamt 200, und Next
// legt `noindex` dazu (und seit v1.41.37 ist jeder einsegmentige Stadtpfad ohnehin noindex). Fuer
// einen MENSCHEN, der „weathervio.com/weather/nigeria" tippt, ist es eine Sackgasse — obwohl
// `/country/nigeria` existiert und genau das zeigt, was er wollte.
//
// Diese Funktion beantwortet darum die eine Frage, die die Nicht-gefunden-Seite braucht: ist der
// Abschnitt, der nichts getroffen hat, der Slug eines LANDES? Dann bekommt die Seite einen
// Verweis dorthin. Keine Umleitung — `/weather/<x>` bleibt ein mehrdeutiger Pfad, und die
// Entscheidung, einen mehrdeutigen Pfad in Ruhe zu lassen, steht begruendet in
// `country-canonical.ts`.
import { COUNTRIES_STATIC } from "./countries-static";

const BY_SLUG = new Map(COUNTRIES_STATIC.map((c) => [c.slug, c]));

/** Der Laenderhinweis fuer einen Pfad, der nichts getroffen hat — oder nichts. */
export function countrySlugHint(citySegs: readonly string[]): { slug: string; name: string } | undefined {
  // NUR bei einem Segment. `/weather/germany/xyz` ist ein verunglueckter ORT in Deutschland, und
  // dort nach „Deutschland" zu verweisen wuerde die Suche nach dem Ort verdecken.
  if (citySegs.length !== 1) return undefined;
  const c = BY_SLUG.get(citySegs[0]);
  return c ? { slug: c.slug, name: c.name } : undefined;
}
