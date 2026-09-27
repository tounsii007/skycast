/**
 * DAS NIEDERSCHLAGSMODUL (§29) — eine Kartenvorschau, die nur erscheint, wenn es etwas zu
 * sehen gibt.
 *
 * "Bei Niederschlag/Unwetter kann ein Radar-Modul staerker hervorgehoben werden … Aber NICHT
 * bei jedem sonnigen Tag ein riesiges Radar-Modul im oberen Bereich zeigen."
 *
 * Die Entscheidung DARUEBER faellt nicht hier, sondern in `lib/weather/precip-context` —
 * einmal, rein, testbar und fuer beide Flaechen dieselbe. Dieses Bauteil rendert nur.
 *
 * KEIN MAPLIBRE. Die Karte ist eine Handvoll Rasterkacheln als `<img>`, ueber den eigenen
 * Kachelproxy geholt (`/api/tiles/arcgis/…`, derselbe Weg wie die Flaggen und die Radarbilder).
 * MapLibre waere hier ein Kartenmodul mit WebGL-Kontext, Web-Worker und ~200 kB Skript fuer
 * eine Flaeche, die niemand bewegt — direkt neben dem LCP-Element. Wer die Karte wirklich
 * bewegen will, tippt sie an und bekommt die richtige.
 *
 * EHRLICH UEBER DAS, WAS ES ZEIGT. Es heisst nicht "Radar", denn die Vorschau traegt kein
 * Radarbild: die Radarkacheln brauchen einen gueltigen Zeitstempel je Anbieter, den nur die
 * Radar-Ansicht selbst kennt. Sie zeigt den ORT und fuehrt zur Karte; die Niederschlagszahl
 * daneben kommt aus der Vorhersage und ist echt. Ein Kartenausschnitt mit der Beschriftung
 * "Radar", auf dem kein Radar liegt, waere genau die Art Versprechen, die §52 meint.
 */
import type { ReactNode } from "react";

/** Kachelgroesse der Rasterquelle. */
const TILE = 256;
/** Zoomstufe: weit genug fuer die Wetterlage einer Region, nah genug, dass man den Ort erkennt. */
const Z = 8;

/** Bruchteilige Kachelkoordinaten (slippy map) fuer einen Punkt. */
function tileXY(lat: number, lon: number, z: number): { x: number; y: number } {
  const n = 2 ** z;
  const x = ((lon + 180) / 360) * n;
  const latRad = (lat * Math.PI) / 180;
  const y = ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;
  return { x, y };
}

interface Props {
  /** "Niederschlag in deiner Region" — fertig lokalisiert. */
  label: string;
  /** Eine Zeile darunter: "80 % in den nächsten 3 Stunden" o. ae. Fertig lokalisiert. */
  detail?: string;
  /** Der Ortsname, unten in die Karte gesetzt. */
  place: string;
  lat: number;
  lon: number;
  /** Ziel des Antippens — die echte Kartenansicht. */
  href: string;
  /** "Karte öffnen" — die zugaengliche Beschriftung des Links. */
  linkLabel: string;
  /** Helles oder dunkles Kartenbild. Der Hero entscheidet das nach Tageszeit. */
  scheme?: "light" | "dark";
  children?: ReactNode;
}

export function WeatherRadarPreview({ label, detail, place, lat, lon, href, linkLabel, scheme = "dark", children }: Props) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;

  const { x, y } = tileXY(lat, lon, Z);
  const tx = Math.floor(x);
  const ty = Math.floor(y);
  // Esri statt CARTO (v1.35.27): CARTO verlangt einen API-Schluessel und liefert ohne ihn
  // jede Kachel mit dem Aufdruck "API KEY REQUIRED" — mit Status 200, also lautlos. Erst am
  // 21.09.2026 an Can Tho gesehen, am 27.09. immer noch live. Der Schluessel war nie der
  // richtige Hebel: Esri traegt die Satelliten- und Strassenkarte schon und braucht keinen.
  const service = scheme === "light" ? "graylight" : "graydark";

  // Ein 3x3-Raster um die Kachel des Ortes, so verschoben, dass der Ort in der Mitte der
  // sichtbaren Flaeche liegt. Ohne die Verschiebung saesse er irgendwo am Rand — die
  // Kachelgrenzen liegen ja nicht dort, wo die Stadt liegt.
  const offX = (x - tx + 1) * TILE;
  const offY = (y - ty + 1) * TILE;

  return (
    <section className="overflow-hidden rounded-3xl glass" aria-label={label}>
      <div className="flex items-center justify-between gap-3 p-5 pb-3">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-ink">{label}</h2>
          {detail && <p className="mt-0.5 text-xs text-ink-soft">{detail}</p>}
        </div>
        {/* §25: "Minimum Touch Target: ca. 44px." Als blosse Textzeile war dieser Link
            39 x 16 px — mit dem Daumen auf einem Telefon nicht sicher zu treffen. Die
            Trefferflaeche waechst ueber Polsterung, der negative Rand haelt die Kopfzeile
            dabei auf ihrer Hoehe, und sichtbar aendert sich nichts. */}
          <a href={href} className="-mx-2 -my-3 inline-flex min-h-11 shrink-0 items-center px-2 text-xs font-medium text-brand transition hover:underline">
          {linkLabel}
        </a>
      </div>

      {/* Feste Hoehe = reservierter Platz: die Kacheln kommen einzeln an, und ohne sie
          wuechse der Kasten mit jeder (§37). */}
      <a href={href} aria-label={`${label} — ${place}`} className="relative block h-[160px] overflow-hidden sm:h-[200px]">
        <div
          aria-hidden
          className="absolute left-1/2 top-1/2"
          style={{ transform: `translate(${-offX}px, ${-offY}px)`, width: TILE * 3, height: TILE * 3 }}
        >
          {[-1, 0, 1].map((dy) =>
            [-1, 0, 1].map((dx) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={`${dx},${dy}`}
                // ACHTUNG Reihenfolge: Esri adressiert z/y/x, CARTO adressierte z/x/y.
                src={`/api/tiles/arcgis/${service}/${Z}/${ty + dy}/${tx + dx}`}
                alt=""
                width={TILE}
                height={TILE}
                loading="lazy"
                decoding="async"
                className="absolute"
                style={{ left: (dx + 1) * TILE, top: (dy + 1) * TILE }}
              />
            )),
          )}
        </div>

        {/* Der Ort. Ein Punkt mit Ring, mittig — genau dort liegt er nach der Verschiebung. */}
        <span aria-hidden className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <span className="block size-3 rounded-full bg-brand ring-4 ring-brand/25" />
        </span>

        {/* Verlauf nach unten, damit der Ortsname auf jedem Kartenausschnitt lesbar ist —
            dieselbe Regel wie im Hero: Text liegt nie ungeschuetzt auf einem Bild. */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16"
          style={{ background: "linear-gradient(to bottom, transparent, rgba(5,15,35,0.82))" }}
        />
        <span className="absolute bottom-3 start-4 text-sm font-semibold text-white">{place}</span>
        {/* Kartennachweis — der Anbieter verlangt ihn, auch auf einem Ausschnitt. Er nannte
            bis v1.35.33 noch CARTO, obwohl die Kacheln seit v1.35.27 von Esri kommen: eine
            falsche Quellenangabe, die beim Anbieterwechsel stehen blieb. Gefunden hat sie
            der Test, nicht das Auge. Auf dem Schutzverlauf, also in beiden Schemata lesbar. */}
        <span className="absolute bottom-3 end-4 text-[10px] leading-tight text-white/75">© Esri · © OpenStreetMap</span>
      </a>

      {children}
    </section>
  );
}
