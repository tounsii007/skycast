import Link from "next/link";
import { nearbyDestinations, curatedSlug } from "@/lib/seo/curated";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { countryName } from "@/lib/seo/place-format";
import { localizedBeachName } from "@/lib/seo/beach-names-l10n";
import { localizedSkiName } from "@/lib/seo/ski-names-l10n";
import { BCP47, type PageLang } from "@/lib/seo/i18n-seo";
import { Flag } from "@/components/ui/Flag";
import { getMarineSparse } from "@/lib/forecast-server";
import { SEA_COMFORT_ORDER, SEA_COMFORT_RAMP, seaComfortOf } from "@/lib/seo/sea-comfort";
import { distanceKm } from "@/lib/travel";
import { fmtNum, fmtTemp } from "@/lib/units";
import { beachStrings } from "@/lib/seo/beach-i18n";

/**
 * "More <beaches|resorts> nearby" — the curated destinations closest to this one, so a
 * beach/ski page is never a crawl dead-end and readers can hop to a neighbour. Each card
 * shows the COUNTRY (and, where present, distinguishes same-named spots) so the link is
 * unambiguous. Server component. `lang` localizes the place + country names; the English
 * `blurb` is shown only on the EN pages (it isn't translated).
 *
 * ── Warum die Karten jetzt Zahlen tragen ───────────────────────────────────────────────────
 * Sechs Namen mit einer Flagge und einem Kartennadel-Symbol beantworteten die Frage nicht, die
 * man an diese Karte stellt: Wenn ich HIER nicht bleibe — wohin dann? Dafuer braucht es die
 * beiden Groessen, die einen Nachbarn vom anderen unterscheiden: wie warm sein Wasser ist und
 * wie weit es ist. Die Nadel sagte nichts davon und ist entfallen.
 *
 * Die Entfernung kostet nichts (`distanceKm`, dieselbe Haversine, die die Auswahl trifft). Das
 * Wasser kostet EINE gebuendelte Anfrage je Strandseite — dasselbe Muster, das die vier Hubs
 * laengst benutzen (`getMarineSparse`), und der Schluessel sind die Koordinaten, also teilen
 * sich alle 34 Sprachfassungen einer Strandseite denselben Abruf. Faellt der Abruf aus, stehen
 * die Karten wie zuvor ohne Zahl da; die Seite haengt nicht daran.
 */
export async function DestinationSuggestions({ kind, lat, lon, excludeName, heading, prefix = "", lang = "en" }: { kind: "beach" | "ski"; lat: number; lon: number; excludeName: string; heading: string; prefix?: string; lang?: string }) {
  const near = nearbyDestinations(kind, lat, lon, 6, excludeName);
  if (!near.length) return null;
  const base = `${prefix}${kind === "ski" ? "/ski-weather" : "/beach-weather"}`;
  const tag = BCP47[lang as PageLang] ?? "en";

  // Nur am Meer: ein Skigebiet hat keine Wassertemperatur.
  const marine = kind === "beach" ? await getMarineSparse(near.map((d) => ({ lat: d.lat, lon: d.lon }))) : [];
  // Die Flagge nur, wo sie unterscheidet. Der Landesname steht in JEDER Karte in der zweiten
  // Zeile; liegen alle sechs Nachbarn im selben Land, ist die Flagge sechsmal dieselbe Auskunft
  // direkt neben demselben Wort. Dieselbe Regel wie auf den Laender-Hubs (v1.36.28).
  const mixedCountries = new Set(near.map((d) => d.countryCode)).size > 1;

  return (
    <section className="rounded-3xl glass p-5" aria-labelledby="destination-suggestions-heading">
      <h2 id="destination-suggestions-heading" className="text-sm font-semibold text-ink">{heading}</h2>
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {near.map((d, i) => {
          const slug = curatedSlug(d.name);
          // The name the neighbour's OWN page carries: its slug table first, the city table as the
          // fallback — BeachView and SkiView resolve their H1 exactly so. localizedCity alone left
          // 2,302 of 2,405 beaches and 535 of 546 resorts Latin in these cards on /ar (Dahab, Naama
          // Bay and Ras Mohammed under Sharm el-Sheikh; Mavrovo and Popova Šapka under Dardhë).
          const city = localizedCity(d.name, lang, d.countryCode);
          const name = kind === "ski" ? localizedSkiName(slug, city, lang as PageLang) : localizedBeachName(slug, city, lang as PageLang);
          const water = marine[i]?.waterTemp ?? null;
          const bandKey = seaComfortOf(water);
          const band = bandKey ? SEA_COMFORT_RAMP[SEA_COMFORT_ORDER.indexOf(bandKey)] : null;
          const km = distanceKm(lat, lon, d.lat, d.lon);
          return (
            <Link
              key={`${d.name}-${d.lat}`}
              href={`${base}/${slug}`}
              className="group flex items-center gap-3 rounded-2xl bg-veil px-3 py-2.5 transition hover:-translate-y-0.5 hover:bg-veil hover:ring-1 hover:ring-white/15"
            >
              {mixedCountries && <Flag code={d.countryCode} className="text-lg" />}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-ink">{name}</span>
                <span className="block truncate text-[11px] text-ink-dim">
                  {lang === "en" && d.blurb ? `${d.blurb} · ` : ""}
                  {localizedCountry(d.countryCode, lang, countryName(d.countryCode) || d.country)}
                  {/* Die Entfernung macht aus sechs gleich aussehenden Namen eine Reihenfolge,
                      die der Leser selbst nachvollziehen kann — sie steht ohnehin schon fest,
                      denn danach ist die Liste ausgewaehlt. */}
                  <span dir="ltr"> · {fmtNum(km, tag, { maximumFractionDigits: 0 })} km</span>
                </span>
              </span>
              {water != null && (
                <span dir="ltr" className="tnum shrink-0 text-sm font-semibold" style={band ? { color: band } : undefined}>
                  {fmtTemp(water, "metric", true, tag)}
                  {/* „29 Grad" neben einem Ortsnamen ist fuer einen Screenreader eine Zahl ohne
                      Gegenstand — Luft oder Wasser? Dieselbe Loesung wie in der Weltreihe der
                      Hubs, mit dem Wort, das die Strandseite ohnehin fuehrt. */}
                  <span className="sr-only"> {beachStrings(lang)("seaTemperature")}</span>
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
