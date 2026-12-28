"use client";

// ── „In deiner Naehe" fuer die Vertikalen-Hubs: die naechsten Orte MIT dem Wert dieser Ansicht ──
//
// Vorlage ist HubNearby (/mountains: „Gipfel in der Naehe" mit echten Entfernungen). Der
// Unterschied: dort sind die Ziele ein kuratierter Datensatz, hier sind es Staedte aus dem
// Ortsspeicher — und jede Zeile traegt zusaetzlich die Kennzahl des Hubs, weil das Verzeichnis
// darunter sie seit dem 02.10.2026 auch traegt und ein Block OHNE Wert daneben wie ein Rueckschritt
// aussaehe.
//
// Bewusst ein CLIENT: das Ergebnis haengt am Besucher, nicht an der URL. Als SSR-Inhalt waere es
// entweder fuer alle gleich (also falsch) oder es machte aus einer zwischengespeicherten Hub-Seite
// eine Seite je Koordinate. Dieselbe Begruendung wie bei ViewMyPlace und HubNearby. Die crawlbare
// Haelfte ist ViewHubBoard darunter — und DIE steht im ausgelieferten HTML.
//
// Ohne bekannten Standort erscheint der „Mein Standort"-Knopf; schlaegt der Abruf fehl oder liegt
// nichts in der Naehe, verschwindet der Block und das Verzeichnis beliebter Staedte darunter traegt
// die Seite allein — genau der Rueckfall, den der Auftrag verlangt.
import { useEffect, useState } from "react";
import Link from "next/link";
import { LocateFixed, Loader2 } from "lucide-react";
import { useLocation } from "@/lib/location-context";
import { useGeolocate } from "@/lib/use-geolocate";
import { myLocationLabel } from "@/lib/my-location-label";
import { coarsenCoord } from "@/lib/geo-relocalize";
import { Flag } from "@/components/ui/Flag";
import { Skeleton } from "@/components/ui/Skeleton";
import { fmtNum } from "@/lib/units";
import { BCP47, SEO_LANGS, type PageLang } from "@/lib/seo/i18n-seo";
import { SuggestRow } from "@/components/ui/SuggestRow";

/** Eine Zeile, wie die Route sie liefert — fertig uebersetzt und fertig formatiert. */
export interface NearbyCityItem {
  href: string;
  name: string;
  country: string;
  countryCode: string;
  km: number;
  /** Die Kennzahl des Hubs, fertig formatiert MIT Einheit. Fehlt, wenn keine vorliegt. */
  value?: string | null;
  band?: string | null;
}

export function HubNearbyCities({
  view,
  lang: langProp,
  title,
  /** Was in der Wertespalte steht — fuer das sr-only-Wort an jeder Zeile. */
  valueLabel,
}: {
  view: string;
  lang: string;
  title: string;
  valueLabel: string;
}) {
  const lang: PageLang = (SEO_LANGS as readonly string[]).includes(langProp) ? (langProp as PageLang) : "en";
  const { place, resolved, setPlace } = useLocation();
  const { locate, status } = useGeolocate();
  const bcp = BCP47[lang];
  const locating = status === "locating";

  const heading = valueLabel ? `${title} · ${valueLabel}` : title;

  const [items, setItems] = useState<NearbyCityItem[] | null>(null);
  const [failed, setFailed] = useState(false);

  const lat = resolved ? place?.latitude : undefined;
  const lon = resolved ? place?.longitude : undefined;

  useEffect(() => {
    if (lat == null || lon == null) return;
    const ctrl = new AbortController();
    fetch(
      `/api/hubs/nearby?kind=city&view=${encodeURIComponent(view)}&lat=${coarsenCoord(lat)}&lon=${coarsenCoord(lon)}&n=5&lang=${lang}`,
      { signal: ctrl.signal },
    )
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j: { items?: NearbyCityItem[] }) => {
        // Ein frueherer Fehlschlag wird erst mit der naechsten Antwort zurueckgenommen, nicht
        // synchron im Effekt (react-hooks/set-state-in-effect).
        setFailed(false);
        setItems(Array.isArray(j.items) ? j.items : []);
      })
      .catch((err) => {
        // Den ABBRUCH am Signal erkennen, nicht am Fehlernamen. Ein abgebrochener fetch meldet
        // sich je nach Umgebung als DOMException "AbortError" ODER als TypeError ("Failed to
        // fetch") — und React laeuft im Entwicklungsmodus jeden Effekt zweimal, bricht den ersten
        // also planmaessig ab. Am 02.10.2026 gemessen: der erste Lauf landete als TypeError im
        // `catch`, setzte `failed`, und der Block verschwand, obwohl der zweite Lauf 200 antwortete.
        if (ctrl.signal.aborted) return;
        void err;
        setFailed(true);
      });
    return () => ctrl.abort();
  }, [view, lat, lon, lang]);

  if (failed) return null;
  if (items != null && items.length === 0) return null;

  return (
    // Die Ueberschrift nennt die GROESSE mit: „Frankfurt · 78 km · 4 · Maessig" ist ohne sie nicht
    // zu lesen — die 4 ist ein UV-Index, aber nichts auf dem Schirm sagt das. Bei einer
    // Temperatur traegt das Gradzeichen die Auskunft, beim UV-Index und beim Gefahrenwert traegt
    // sie niemand. Dieselbe Loesung wie im Werteblock darunter (ViewHubBoard), damit beide
    // Bloecke einer Seite dieselbe Zahl gleich benennen.
    <section className="mt-3 rounded-3xl glass p-5" aria-labelledby="hub-nearby-cities-heading">
      <h2 id="hub-nearby-cities-heading" className="text-sm font-semibold text-ink">{heading}</h2>
      {lat == null || lon == null ? (
        <button
          type="button"
          onClick={() => {
            void locate().then((p) => {
              if (p) setPlace(p);
            });
          }}
          aria-busy={locating}
          disabled={locating}
          className="mt-3 inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium text-ink-soft transition glass hover:text-ink active:scale-95 disabled:opacity-70"
        >
          {locating ? <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden="true" /> : <LocateFixed className="size-4 shrink-0" aria-hidden="true" />}
          <span>{myLocationLabel(lang)}</span>
        </button>
      ) : items == null ? (
        <div className="mt-3 flex flex-wrap gap-2 suggest-row">
          {[0, 1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-8 w-36 rounded-full" />
          ))}
        </div>
      ) : (
        <SuggestRow className="mt-3 flex flex-wrap gap-2">
          {items.map((it) => (
            <Link key={it.href} href={it.href} className="group chip-lead min-h-8">
              <span className="flag-dot">
                <Flag code={it.countryCode} />
              </span>
              <span className="font-medium">{it.name}</span>
              <span className="tnum text-ink-dim">· {fmtNum(it.km, bcp, { maximumFractionDigits: 0 })} km</span>
              {it.value && (
                <span className="tnum font-semibold text-ink">
                  · {it.value}
                  <span className="sr-only"> {valueLabel}</span>
                </span>
              )}
              {it.band && <span className="text-ink-soft">· {it.band}</span>}
              <span className="sr-only">{it.country}</span>
            </Link>
          ))}
        </SuggestRow>
      )}
    </section>
  );
}
