// SERVER-ONLY — der Werteblock der Vertikalen-Hubs: Ortsname UND die Kennzahl, die den Hub
// ausmacht, serverseitig gerendert.
//
// Befund vom 02.10.2026, gegen die Produktion gemessen (v1.35.76): /de/heat-stress, /de/uv-index,
// /de/solar-weather, /de/fire-weather, /de/farming-weather und /de/surf-weather trugen NULL
// Messwerte im ausgelieferten HTML. Die 24 Ortslinks waren da — ViewExplore liefert sie
// serverseitig, der im Auftrag vermutete „erst clientseitig erzeugt"-Befund hat sich beim
// Nachmessen NICHT bestaetigt (24 von 24 standen im curl-HTML). Was fehlte, waren die Zahlen:
// eine Wand aus Ortsnamen unter einem Satz, der beschreibt, was die UNTERSEITE zeigt.
//
// Dieser Block dreht das um. Er zeigt dieselben Orte MIT ihrem heutigen Wert, verlinkt jeden in
// genau diese Ansicht, und er steht VOR dem Erklaertext und der FAQ — die Antwort zuerst, das
// Verzeichnis danach. Dieselbe Bauform, die ViewHubLive den neun Ansichts-Hubs daneben schon gibt;
// der Unterschied ist die Kennzahl: ViewHubLive zeigt ueberall die Lufttemperatur, hier zeigt
// jeder Hub, was ihn ausmacht (lib/seo/hub-metrics.ts).
//
// BEWUSST NICHT `hidden lg:grid` wie das Verweis-Raster darunter (ViewExplore): das hier ist
// Inhalt, kein Verzeichnis — auf dem Telefon soll er lesbar sein.
//
// Die Liste zaehlt 24 Zeilen und nicht zwoelf wie ViewHubLive: unter 20 Werten im ausgelieferten
// HTML bliebe die Seite unter der Abnahmeschwelle des Auftrags, und sie kostet keinen zusaetzlichen
// Netzabruf — die Mehrpunkt-Anfrage traegt bis zu 200 Koordinaten.
import Link from "next/link";
import { Flag } from "@/components/ui/Flag";
import { countryName } from "@/lib/seo/place-format";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { viewCityTarget } from "@/lib/seo/internal-links";
import { hubCityPool } from "@/lib/seo/hub-city-pool";
import { hubMetrics, type HubMetricView } from "@/lib/seo/hub-metrics";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { PLACE_GRID_COLS } from "@/lib/place-grid";
import { SEO_LANGS, type PageLang } from "@/lib/seo/i18n-seo";

/** Genug fuer eine aussagekraeftige Uebersicht und fuer die Abnahmeschwelle von 20 Werten. */
const N = 24;

export async function ViewHubBoard({
  view,
  lang: langProp,
}: {
  /** Ansichtsschluessel ("heatstress", "uv", …). Er waehlt die Kennzahl UND — ueber
   *  viewCityTarget — den Pfad der Unterseiten, damit Werteblock und Verweis-Raster nie
   *  auseinanderlaufen. */
  view: HubMetricView;
  lang?: string;
}) {
  const lang: PageLang = langProp && (SEO_LANGS as readonly string[]).includes(langProp) ? (langProp as PageLang) : "en";
  const prefix = lang === "en" ? "" : `/${lang}`;

  // ZWEIMAL so viele Orte holen, wie gezeigt werden, und die MESSBAREN vorziehen.
  //
  // Der Grund ist /surf-weather: dessen Kennzahl kommt aus dem Meeresgitter, und eine
  // bevoelkerungssortierte Weltliste ist ueberwiegend binnenlaendisch — gemessen am 02.10.2026
  // trugen 14 von 24 Zeilen keine Wellenhoehe, und ein Surf-Hub, der mit Muenchen und Madrid
  // aufmacht, ist auch inhaltlich falsch. Welche Koordinate ein Meeresgitter hat, weiss man erst
  // NACH dem Abruf; also wird grosszuegig gefragt (eine Anfrage traegt bis zu 200 Punkte, es kostet
  // keinen zusaetzlichen Aufruf) und danach sortiert.
  //
  // Zeilen OHNE Wert fallen nicht weg, sie ruecken nach hinten und werden ohne Wert gezeigt — so
  // bleibt die Liste vollstaendig, wenn eine Quelle schweigt, statt auf vier Namen zu schrumpfen.
  // Die Reihenfolge ist stabil (hubCityPool ist deterministisch), der Crawler sieht also dieselbe.
  const pool = await hubCityPool(view, N * 2);
  // Unter vier Eintraegen ist es keine Uebersicht. Dann traegt das Verzeichnis darunter die Seite
  // allein, wie zuvor — statt einer Ueberschrift ueber zwei Namen.
  if (pool.length < 4) return null;

  const metrics = await hubMetrics(view, pool.map((c) => ({ lat: c.lat, lon: c.lon })), lang);
  const all = pool.map((c, i) => ({
    href: `${prefix}${viewCityTarget(view, c.path)}`,
    name: localizedCity(c.name, lang, c.countryCode),
    country: localizedCountry(c.countryCode, lang, countryName(c.countryCode)),
    cc: c.countryCode,
    ...(metrics.rows[i] ?? { value: null, band: null, detail: null }),
  }));
  const rows = [...all.filter((r) => r.value), ...all.filter((r) => !r.value)].slice(0, N);

  // Alle Abrufe tot → der Block verschwindet, statt eine Ueberschrift ueber Namen OHNE Werte zu
  // stellen. Das waere genau der Zustand, den er behebt, nur mit einer zusaetzlichen Ueberschrift.
  if (!rows.some((r) => r.value)) return null;

  const headingId = `hub-board-${view}`;
  const heading = metrics.label
    ? `${ps(lang, "common.worldwide")} · ${metrics.label}`
    : ps(lang, "common.worldwide");

  return (
    <section className="mt-4 rounded-3xl glass p-5" aria-labelledby={headingId}>
      <h2 id={headingId} className="text-sm font-semibold text-ink">
        {heading}
      </h2>
      {/* Dasselbe geteilte Ortsnamen-Raster wie ViewExplore und die Laender-Hubs: feste Spalten je
          Breakpoint, damit Name und Wert sich nicht gegenseitig kuerzen (lib/place-grid). */}
      <ul className={`mt-3 grid gap-x-4 gap-y-1.5 ${PLACE_GRID_COLS}`}>
        {rows.map((r) => (
          <li key={r.href}>
            <Link href={r.href} className="group flex flex-col rounded-lg px-1 py-1.5 transition hover:bg-veil">
              <span className="flex items-center gap-2">
                <span className="flag-dot">
                  <Flag code={r.cc} />
                </span>
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink group-hover:underline">{r.name}</span>
              </span>
              {/* OHNE Wert bleibt die Zeile einfach kuerzer. Kein Strich und keine Null: beides
                  behauptet eine Messung, die nicht vorliegt. */}
              {r.value && (
                <span className="mt-0.5 flex flex-wrap items-baseline gap-x-1.5 text-[13px] leading-tight">
                  <span className="tnum font-semibold text-ink">{r.value}</span>
                  {/* Die Beschriftung steht EINMAL in der Ueberschrift; fuer einen Screenreader
                      muss sie an jeder Zeile stehen, sonst ist „34°" eine Zahl ohne Gegenstand. */}
                  <span className="sr-only">{metrics.label}</span>
                  {r.band && <span className="text-ink-soft">· {r.band}</span>}
                </span>
              )}
              {r.detail && <span className="mt-0.5 line-clamp-1 text-xs leading-tight text-muted">{r.detail}</span>}
              {/* Das Land traegt die Flagge visuell; ein Screenreader braucht es ausgeschrieben,
                  sonst sind zwei gleichnamige Orte nicht auseinanderzuhalten. */}
              <span className="sr-only">{r.country}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
