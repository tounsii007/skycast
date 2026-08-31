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
import { LocateFixed, Loader2, Mountain, Snowflake, Umbrella, type LucideIcon } from "lucide-react";
import { useLocation } from "@/lib/location-context";
import { useGeolocate } from "@/lib/use-geolocate";
import { myLocationLabel } from "@/lib/my-location-label";
import { coarsenCoord } from "@/lib/geo-relocalize";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { countryName } from "@/lib/seo/place-format";
import { localizedMountainName } from "@/lib/seo/mountains-l10n";
import { Flag } from "@/components/ui/Flag";
import { Skeleton } from "@/components/ui/Skeleton";
import { ACCENTS } from "@/lib/colors";
import { fmtNum } from "@/lib/units";
import { BCP47, SEO_LANGS, type PageLang } from "@/lib/seo/i18n-seo";

export type HubKind = "summit" | "beach" | "ski";

interface NearItem {
  slug: string;
  name: string;
  countryCode: string;
  km: number;
  elevationM?: number;
}

/** Wohin ein Treffer verlinkt — je Vertikale ein anderer Pfad. */
const SEGMENT: Record<HubKind, string> = {
  summit: "mountains",
  beach: "beach-weather",
  ski: "ski-weather",
};

/**
 * Das Symbol je Vertikale — hier nachgeschlagen, NICHT als Prop hereingereicht.
 *
 * Die aufrufenden Hub-Seiten sind Server-Components. Ein React-Component ist eine Funktion,
 * und Funktionen ueberqueren die Server/Client-Grenze nicht: `icon={MountainIcon}` liess den
 * Produktions-Build an genau dieser Stelle scheitern („Functions cannot be passed directly to
 * Client Components", Prerender von /mountains). Im Entwicklungsmodus faellt das nicht auf.
 * `kind` ist ohnehin schon der Unterscheider — das Symbol haengt daran.
 */
const ICON: Record<HubKind, LucideIcon> = {
  summit: Mountain,
  beach: Umbrella,
  ski: Snowflake,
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
  const Icon = ICON[kind];
  const { place, resolved, setPlace } = useLocation();
  const { locate, status } = useGeolocate();
  const bcp = BCP47[lang];
  const locating = status === "locating";

  const [items, setItems] = useState<NearItem[] | null>(null);
  const [failed, setFailed] = useState(false);

  const lat = resolved ? place?.latitude : undefined;
  const lon = resolved ? place?.longitude : undefined;

  useEffect(() => {
    if (lat == null || lon == null) return;
    const ctrl = new AbortController();
    setFailed(false);
    fetch(`/api/hubs/nearby?kind=${kind}&lat=${coarsenCoord(lat)}&lon=${coarsenCoord(lon)}&n=8`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j: { items?: NearItem[] }) => setItems(Array.isArray(j.items) ? j.items : []))
      .catch((err) => {
        if ((err as { name?: string })?.name === "AbortError") return;
        // Ein Fehlschlag darf den Hub nicht beschädigen: der Block verschwindet still,
        // das Verzeichnis darunter steht ohnehin.
        setFailed(true);
      });
    return () => ctrl.abort();
  }, [kind, lat, lon]);

  if (failed) return null;
  // Ein leeres Ergebnis heißt: in erreichbarer Nähe liegt nichts Kuratiertes (ein Ski-Hub
  // für jemanden in Tunesien). Dann ist das Verzeichnis die richtige Antwort — der Block
  // verschwindet, statt eine leere Überschrift stehen zu lassen.
  if (items != null && items.length === 0) return null;

  const label = (it: NearItem) =>
    kind === "summit" ? localizedMountainName(it.slug, it.name, lang) : localizedCity(it.name, lang);

  return (
    <section className="rounded-3xl glass p-5" aria-label={title}>
      <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
        <Icon className="size-4" style={{ color: ACCENTS.info }} aria-hidden="true" />
        {title}
      </h2>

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
        <div className="mt-3 flex flex-wrap gap-2">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-8 w-36 rounded-full" />
          ))}
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap gap-2">
          {items.map((it) => (
            <Link
              key={`${it.slug}-${it.km}`}
              href={`${prefix}/${SEGMENT[kind]}/${it.slug}`}
              className="group inset-surface flex min-h-8 items-center gap-2 rounded-full py-1.5 pe-3.5 ps-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-veil hover:text-ink hover:ring-1 hover:ring-brand/30"
            >
              <span className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-veil text-[13px] ring-1 ring-veil-strong transition group-hover:ring-brand/30">
                <Flag code={it.countryCode} />
              </span>
              <span className="font-medium">{label(it)}</span>
              <span className="tnum text-ink-dim">
                · {fmtNum(it.km, bcp, { maximumFractionDigits: 0 })} km
                {it.elevationM != null ? ` · ${fmtNum(it.elevationM, bcp, { maximumFractionDigits: 0 })} m` : ""}
              </span>
              {/* Das Land steht nicht im Chip (die Flagge trägt es visuell), aber ein
                  Screenreader braucht es — sonst sind zwei gleichnamige Orte nicht
                  auseinanderzuhalten. */}
              <span className="sr-only">
                {localizedCountry(it.countryCode, lang, countryName(it.countryCode))}
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
