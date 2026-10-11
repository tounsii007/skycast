// SERVER-ONLY — das Laenderverzeichnis von /severe-weather, MIT Messwerten und in der Sprache
// der Seite.
//
// Zwei Befunde vom 02.10.2026, beide gegen die Produktion gemessen (v1.35.76, curl):
//
//   /severe-weather      0 Messwerte · 37 Laenderlinks
//   /de/severe-weather   0 Messwerte ·  0 Laenderlinks
//
// Die englische Seite trug das Verzeichnis als festverdrahteten Block mit englischer Ueberschrift
// und englischen Laendernamen; die 33 lokalisierten Zwillinge trugen es GAR NICHT. Damit hatte
// /de/severe-weather keinen einzigen Verweis auf die Seiten, fuer die der Hub der Verteiler ist —
// und genau diese Seite war zur Indexierung eingereicht und ist nicht im Index. Ein Crawler, der
// eine Seite ohne Ausgaenge und ohne Werte bekommt, hat keinen Grund, sie aufzunehmen.
//
// Dieser Block ersetzt beide Haelften durch eine: lokalisierte Ueberschrift, lokalisierte
// Laendernamen, und je Land die beiden Groessen, um die es auf einer Warnseite geht — Wind und
// Boeen in der groessten Stadt des Landes. EIN gebuendelter Abruf fuer alle 37 (getBriefsSparse,
// komma-getrennte Koordinaten), und weil sein Schluessel die Koordinaten sind, teilen sich alle 34
// Sprachfassungen denselben.
//
// Die Koordinaten kommen aus dem GEBUENDELTEN Datensatz (lib/country-geo → outlook-cities), nicht
// aus dem Ortsspeicher: dieses Verzeichnis darf nicht leer werden, wenn der Speicher gerade
// schweigt — das war der Fehler, den /countries schon einmal hatte ([[build-time-empty-lists]]).
//
// KEIN amtlicher Warnabruf hier. 37 Meteoalarm-Feeds je Seitenaufruf waere eine Last, die der Hub
// nicht tragen muss, und eine Warnlage gehoert auf die Landesseite, die sie mit Quelle und
// Gueltigkeit nennt. Der Hub zeigt, WAS dort unten gemessen wird, und verweist.
import Link from "next/link";
import { Flag } from "@/components/ui/Flag";
import { MA } from "@/lib/warnings/sources/meteoalarm";
import { citiesOf } from "@/lib/country-geo";
import { countryName, countrySlug } from "@/lib/seo/place-format";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { getBriefsSparse } from "@/lib/forecast-server";
import { fmtNum, speedUnit } from "@/lib/units";
import { hubStrings } from "@/lib/seo/hub-i18n";
import { tstr } from "@/lib/i18n-server";
import { BCP47, SEO_LANGS, type PageLang } from "@/lib/seo/i18n-seo";

export async function SevereCountryBoard({ lang: langProp }: { lang?: string }) {
  const lang: PageLang = langProp && (SEO_LANGS as readonly string[]).includes(langProp) ? (langProp as PageLang) : "en";
  const prefix = lang === "en" ? "" : `/${lang}`;
  const tag = BCP47[lang];
  const unit = speedUnit("metric", lang);
  const hub = hubStrings(lang);
  // EINE Zeichenkette, nicht zwei JSX-Kinder mit einem Mittelpunkt dazwischen: React setzt zwischen
  // zwei Ausdruecke einen Kommentarknoten, und die Ueberschrift ist dann im HTML in drei Textknoten
  // zerlegt. Fuer den Leser identisch, fuer jede Messung am gelieferten HTML nicht.
  const heading = `${tstr(lang, "sev.warnings")} · ${hub("dir.byCountry")}`;

  // Sortiert nach dem LOKALISIERTEN Namen: die Reihenfolge, in der ein Leser sucht, ist die seiner
  // Sprache. Vorher war es die englische Sortierung auf allen 34 Fassungen.
  const countries = Object.keys(MA)
    .map((cc) => {
      const city = citiesOf(cc)[0] ?? null;
      return { cc, label: localizedCountry(cc, lang, countryName(cc)), city };
    })
    .filter((c) => c.label)
    .sort((a, b) => a.label.localeCompare(b.label, lang));

  // Index-gleich: ein Land ohne Stadt im gebuendelten Datensatz bekommt keinen Punkt und damit
  // keinen Wert — es bleibt aber im Verzeichnis, denn der Verweis ist der eigentliche Zweck.
  const pts = countries.map((c) => (c.city ? { lat: c.city.lat, lon: c.city.lon } : null));
  const fetchable = pts.filter((p): p is { lat: number; lon: number } => p != null);
  const briefs = fetchable.length ? await getBriefsSparse(fetchable) : [];
  let k = 0;
  const rows = countries.map((c, i) => {
    const b = pts[i] ? briefs[k++] : null;
    const fin = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
    return {
      ...c,
      href: `${prefix}/severe-weather/${countrySlug(c.cc)}`,
      // Der Mittelwind — die Groesse, die der gebuendelte Kurzabruf traegt. Die BOE waere auf einer
      // Warnseite die aussagekraeftigere Zahl, steht aber nicht in CurrentBrief; sie dafuer
      // nachzuholen waere ein zweiter Abruf fuer eine Uebersichtszeile. Wer sie braucht, folgt dem
      // Verweis — die Landesseite nennt sie. Fehlt der Wind, steht die Zeile ohne Wert: kein Strich
      // und keine Null.
      wind: b && fin(b.windSpeed) ? `${fmtNum(b.windSpeed, tag, { maximumFractionDigits: 0 })} ${unit}` : null,
      cityName: c.city ? localizedCity(c.city.name, lang, c.cc) : null,
    };
  });

  const headingId = "severe-countries";
  return (
    <section className="mb-4 rounded-3xl glass p-5" aria-labelledby={headingId}>
      <h2 id={headingId} className="text-sm font-semibold text-ink">
        {heading}
      </h2>
      <ul className="mt-3 grid gap-x-4 gap-y-1.5 grid-cols-1 min-[480px]:grid-cols-2 sm:grid-cols-3 xl:grid-cols-4">
        {rows.map((r) => (
          <li key={r.cc}>
            <Link href={r.href} className="group flex flex-col rounded-lg px-1 py-1.5 transition hover:bg-veil">
              <span className="flex items-center gap-2">
                <span className="flag-dot">
                  <Flag code={r.cc} />
                </span>
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink group-hover:underline">{r.label}</span>
              </span>
              {r.wind && (
                <span className="mt-0.5 flex flex-wrap items-baseline gap-x-1.5 text-[13px] leading-tight">
                  {/* Die GROESSE steht sichtbar vor der Zahl, nicht nur im sr-only.
                      Sie war bis zum 11.10.2026 nur fuer den Screenreader da — fuer einen
                      Screenreader also „24 km/h Wind", fuer jedes Auge „24 km/h · Wien" unter
                      einer Karte mit der Ueberschrift „Amtliche Warnungen". Eine Zahl ohne
                      Gegenstand unter genau dieser Ueberschrift liest sich wie eine
                      Warnschwelle, und das ist sie nicht. Das Wort gibt es in allen 34
                      Sprachen (m.wind), kostet also keine Uebersetzung. */}
                  <span className="text-ink-dim">{tstr(lang, "m.wind")}</span>
                  <span className="tnum font-semibold text-ink">{r.wind}</span>
                  {r.cityName && <span className="text-ink-soft">· {r.cityName}</span>}
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
