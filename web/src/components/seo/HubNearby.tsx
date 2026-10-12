"use client";

// ── „Erst die Antwort, dann das Verzeichnis" — der fehlende Einstieg auf den Vertikalen-Hubs ──
//
// Befund vom 31.08.2026: Wer auf „Bergwetter" klickt, bekommt einen Weltatlas — sechs
// Kontinente und über sechzig Länder als Chips. Nicht: die Gipfel in der Nähe. Auf den
// Strand- und Ski-Hubs steht dieselbe Bauform. Genau diese Seiten sollen die
// Nischen-Suchanfragen einsammeln; dann muss oben eine Antwort für den erkannten Standort
// stehen und das Verzeichnis darunter.
//
// Bewusst eine CLIENT-Komponente. Das Ergebnis hängt am Besucher, nicht an der URL — als
// SSR-Inhalt wäre es entweder für alle gleich (also falsch) oder es machte aus einer
// statischen Hub-Seite eine dynamische. Dieselbe Begründung wie bei ViewMyPlace.
//
// Solange der Standort nicht feststeht, steht an derselben Stelle der „Mein Standort"-Knopf;
// während der Abfrage ein Gerüst in Chip-Höhe — in keinem der drei Zustände springt das
// Layout.
//
// Keine neuen Zeichenketten: die Überschrift reicht die aufrufende Hub-Seite aus ihrer
// eigenen, bereits übersetzten Tabelle herein.
import { useEffect, useState } from "react";
import Link from "next/link";
import { LocateFixed, Loader2 } from "lucide-react";
import { useLocation } from "@/lib/location-context";
import { useGeolocate } from "@/lib/use-geolocate";
import { myLocationLabel } from "@/lib/my-location-label";
import { coarsenCoord } from "@/lib/geo-relocalize";
import { localizedCountry } from "@/lib/place-i18n-pure";
import { countryName } from "@/lib/seo/place-format";
import { Flag } from "@/components/ui/Flag";
import { Skeleton } from "@/components/ui/Skeleton";
import { fmtNum } from "@/lib/units";
import { BCP47, SEO_LANGS, type PageLang } from "@/lib/seo/i18n-seo";
import { SuggestRow } from "@/components/ui/SuggestRow";
import { AirportTileGrid } from "@/components/seo/AirportTileGrid";
import type { AirportTile } from "@/lib/seo/airport-tiles";

export type HubKind = "summit" | "beach" | "ski" | "airport";

interface NearItem {
  slug: string;
  name: string;
  countryCode: string;
  km: number;
  elevationM?: number;
  /** Am Strand UND am Gipfel (`live=1`): der fertig formatierte Live-Wert, z. B. „24 °C". Fertig
   *  formatiert, damit im Browser-Bundle keine Einheitenlogik landet — dieselbe Form, in der
   *  der Stadt- und der Flughafen-Nahbereich ihre Werte bekommen. */
  value?: string | null;
  /** Das uebersetzte Bandwort dazu („Angenehm zum Schwimmen"), nur fuer Screenreader. */
  band?: string | null;
  /** Die Farbe des Bandes als Token-Verweis. */
  bandColor?: string | null;
}

/** Wohin ein Treffer verlinkt — je Vertikale ein anderer Pfad. */
const SEGMENT: Record<HubKind, string> = {
  summit: "mountains",
  beach: "beach-weather",
  ski: "ski-weather",
  // Der Flughafen-Hub kam am 18.09.2026 dazu: er trug bis dahin nur eine Laenderliste und
  // beantwortete die naechstliegende Frage — „welcher Flugplatz ist hier in der Naehe" —
  // ueberhaupt nicht.
  airport: "airport-weather",
};

export function HubNearby({
  kind,
  lang: langProp,
  title,
  prefix,
}: {
  kind: HubKind;
  /** Sprache der Seite. Bewusst `string`: die Strand- und Ski-Hubs sind Client-Components
   *  und reichen nach dem Mounten die APP-Sprache herein, die auch ausserhalb der
   *  SEO-Sprachen liegen kann. Unbekanntes faellt auf "en" zurueck — dieselbe Regel, nach
   *  der die Hubs daneben ihr URL-Präfix bilden. */
  lang: string;
  /** Die bereits übersetzte Überschrift, von der Hub-Seite hereingereicht. Ein STRING —
   *  alles, was zwischen Server- und Client-Component wandert, muss serialisierbar sein. */
  title: string;
  /** Sprach-Präfix der Ziel-URLs ("" für Englisch, sonst "/<lang>"). */
  prefix: string;
}) {
  const lang: PageLang = (SEO_LANGS as readonly string[]).includes(langProp)
    ? (langProp as PageLang)
    : "en";
  const { place, resolved, setPlace } = useLocation();
  const { locate, status } = useGeolocate();
  const bcp = BCP47[lang];
  const locating = status === "locating";

  const [items, setItems] = useState<NearItem[] | null>(null);
  // Nur der Flughafen-Hub: dieselben Kacheln wie die Reihe darueber, fertig gerechnet und
  // fertig uebersetzt von der Route. Bleibt `null`, wenn die Vorhersagen ausfallen — dann
  // stehen die Chips, statt dass der Block verschwindet.
  const [tiles, setTiles] = useState<AirportTile[] | null>(null);
  const [failed, setFailed] = useState(false);

  const lat = resolved ? place?.latitude : undefined;
  const lon = resolved ? place?.longitude : undefined;

  useEffect(() => {
    if (lat == null || lon == null) return;
    const ctrl = new AbortController();
    // `lang`: die Route liefert den Namen fertig lokalisiert, aus den Tabellen der Zielseiten.
    // `live=1` nur fuer Flughaefen: dort zeigt der Block Sicht, Wind und Bewoelkung, wie die
    // Reihe darueber. Fuer Gipfel, Straende und Skigebiete bleibt es beim Chip — und bei der
    // langen Zwischenspeicherung, die ein reines Namens-und-Abstand-Ergebnis erlaubt.
    // `live=1` fuer Flughaefen UND Straende: dort traegt der Block Messwerte wie die Reihe
    // darueber. Gipfel und Skigebiete bleiben beim reinen Namens-und-Abstand-Chip — und damit
    // bei der langen Zwischenspeicherung, die ein Ergebnis ohne Live-Werte erlaubt.
    const live = kind === "airport" || kind === "beach" || kind === "summit" ? "&live=1" : "";
    fetch(`/api/hubs/nearby?kind=${kind}&lat=${coarsenCoord(lat)}&lon=${coarsenCoord(lon)}&n=${kind === "airport" ? 6 : 8}&lang=${lang}${live}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j: { items?: NearItem[]; tiles?: AirportTile[] }) => {
        // Ein früherer Fehlschlag wird erst mit der nächsten Antwort zurückgenommen, nicht
        // synchron im Effekt (react-hooks/set-state-in-effect).
        setFailed(false);
        setItems(Array.isArray(j.items) ? j.items : []);
        setTiles(Array.isArray(j.tiles) && j.tiles.length ? j.tiles : null);
      })
      .catch((err) => {
        if ((err as { name?: string })?.name === "AbortError") return;
        // Ein Fehlschlag darf den Hub nicht beschädigen: der Block verschwindet still,
        // das Verzeichnis darunter steht ohnehin.
        setFailed(true);
      });
    return () => ctrl.abort();
  }, [kind, lat, lon, lang]);

  if (failed) return null;
  // Ein leeres Ergebnis heißt: in erreichbarer Nähe liegt nichts Kuratiertes (ein Ski-Hub
  // für jemanden in Tunesien). Dann ist das Verzeichnis die richtige Antwort — der Block
  // verschwindet, statt eine leere Überschrift stehen zu lassen.
  if (items != null && items.length === 0) return null;

  return (
    <section className="rounded-3xl glass p-5" aria-labelledby="hub-nearby-title">
      {/* Ohne Symbol vor der Ueberschrift, wie jede Karte auf Uebersicht und Wetterseite (22.09.2026). */}
      <h2 id="hub-nearby-title" className="text-sm font-semibold text-ink">{title}</h2>

      {lat == null || lon == null ? (
        <button
          type="button"
          onClick={() => { void locate().then((p) => { if (p) setPlace(p); }); }}
          aria-busy={locating}
          disabled={locating}
          className="mt-3 inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium text-ink-soft transition glass hover:text-ink active:scale-95 disabled:opacity-70"
        >
          {locating ? <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden="true" /> : <LocateFixed className="size-4 shrink-0" aria-hidden="true" />}
          <span>{myLocationLabel(lang)}</span>
        </button>
      ) : items == null ? (
        // Placeholders keep the plain capped row: a "Mehr" button over grey skeletons would promise
        // content that is still loading.
        <div className="mt-3 flex flex-wrap gap-2 suggest-row">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-8 w-36 rounded-full" />
          ))}
        </div>
      ) : tiles ? (
        <AirportTileGrid tiles={tiles} />
      ) : (
        <SuggestRow className="mt-3 flex flex-wrap gap-2">
          {items.map((it) => (
            <Link
              key={`${it.slug}-${it.km}`}
              href={`${prefix}/${SEGMENT[kind]}/${it.slug}`}
              className="group chip-lead min-h-8"
            >
              <span className="flag-dot">
                <Flag code={it.countryCode} />
              </span>
              <span className="font-medium">{it.name}</span>
              <span className="tnum text-ink-dim">
                · {fmtNum(it.km, bcp, { maximumFractionDigits: 0 })} km
                {it.elevationM != null ? ` · ${fmtNum(it.elevationM, bcp, { maximumFractionDigits: 0 })} m` : ""}
              </span>
              {/* Der Live-Wert in seiner Bandfarbe — dieselben vier Stufen wie auf der
                  Strandseite und in der Weltreihe darueber. Das Bandwort steht nur fuer
                  Screenreader daneben: „24 °C" neben einem Ortsnamen ist sonst eine Zahl ohne
                  Gegenstand, und die Farbe allein traegt keine Bedeutung (SC 1.4.1). */}
              {it.value && (
                <span dir="ltr" className="tnum font-semibold" style={it.bandColor ? { color: it.bandColor } : undefined}>
                  {it.value}
                  {it.band && <span className="sr-only"> {it.band}</span>}
                </span>
              )}
              {/* Das Land steht nicht im Chip (die Flagge trägt es visuell), aber ein
                  Screenreader braucht es — sonst sind zwei gleichnamige Orte nicht
                  auseinanderzuhalten. */}
              <span className="sr-only">
                {localizedCountry(it.countryCode, lang, countryName(it.countryCode))}
              </span>
            </Link>
          ))}
        </SuggestRow>
      )}
    </section>
  );
}
