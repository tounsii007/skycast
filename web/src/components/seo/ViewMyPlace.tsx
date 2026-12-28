"use client";

// ── "This view, for where I am" — the missing entry point on the specialist view hubs ──────────
//
// /heat-stress, /fire-weather, /soaring-weather and their siblings are static SEO hubs: server
// components that render a hero, an FAQ, an intro and a grid of 24 popular WORLD cities. They read
// neither the location context nor geolocation, so the header's search box and "My location"
// button — which only write into the location context — changed nothing on them. A visitor could
// pick their own town in the header and the page would still say "Heat stress worldwide", with no
// link anywhere to their own city's page even though that page exists and renders full data. This
// card is that link.
//
// It is a CLIENT component on purpose. The target is per-visitor, and below the hubs' population
// gates it is a noindex page — so it must never become an SSR crawl path. Before the location
// resolves (and in the server HTML) it renders the "My location" button instead, at the same chip
// height, so there is no layout shift when the link takes its place.
//
// No new translations: `label` is the view's own already-localized breadcrumb term, passed down by
// the server component that renders the hub, and the button label comes from the shared
// MY_LOCATION_LABEL table the header button uses.
import { LocateFixed, Loader2 } from "lucide-react";
import { useLocation } from "@/lib/location-context";
import { useForecastDataOptional } from "@/lib/forecast-context";
import { useLocale } from "@/lib/i18n";
import { useGeolocate } from "@/lib/use-geolocate";
import { myLocationLabel } from "@/lib/my-location-label";
import { localizedCity, usePlaceNames } from "@/lib/place-i18n-client";
import { tint } from "@/lib/colors";
import { NAV_TONES, viewIconFor } from "@/components/shell/nav-items";
import { NavIcon } from "@/components/shell/NavIcon";
import { WeatherExample } from "@/components/weather/WeatherExample";
import { PlaceCtaCard, PLACE_CTA_SURFACE } from "./PlaceCtaCard";

export function ViewMyPlace({
  view,
  segment,
  label,
  lang,
  shape = "country-city",
}: {
  /** View key — picks the tone, the same as the view's menu and header tile (viewIconFor). */
  view: string;
  /** URL segment of the per-city route, e.g. "heat-stress" for /heat-stress/<country>/<city>. */
  segment: string;
  /** The view's localized name (its "<view>.breadcrumb" string), resolved server-side. */
  label: string;
  /** Page language — prefixes the target so a localized hub links on to the localized twin. */
  lang: string;
  /**
   * URL shape of the per-city route. Most verticals mirror the canonical
   * /<segment>/<country>/<city>; climate-risk and best-time-to-visit take the bare city slug
   * (/climate-risk/marburg-an-der-lahn), so they'd 404 on the country-qualified form.
   */
  shape?: "country-city" | "city";
}) {
  const { place, resolved, setPlace } = useLocation();
  const { code } = useLocale();
  // Die Ortsnamen kommen aus der nach Sprache geschnittenen Scheibe (siehe place-i18n-client):
  // dieser Haken zeichnet neu, sobald sie liegt. Ohne ihn bliebe der lateinische Name stehen.
  usePlaceNames();
  const { locate, status } = useGeolocate();
  const tone = viewIconFor(view)?.tone ?? "brand";
  const accent = NAV_TONES[tone];
  const locating = status === "locating";
  const here = myLocationLabel(code);

  // seoPath is the canonical /weather/<country>/<city> path of the nearest named place in the
  // store, filled in by the location context's /api/place enrichment. One segment swap turns it
  // into this view's per-city URL — the same mapping viewCityTarget applies server-side. For the
  // bare-slug routes only the LAST segment carries over (seoPath is region-qualified for a
  // shadowed same-name twin, so it is not always the second segment).
  // No seoPath → no link: a slug guessed from the name could land on a same-name twin elsewhere.
  const target =
    resolved && place.seoPath
      ? shape === "city"
        ? `/${segment}/${place.seoPath.split("/").filter(Boolean).pop()}`
        : place.seoPath.replace("/weather/", `/${segment}/`)
      : null;
  const prefix = lang === "en" ? "" : `/${lang}`;
  // The UV hub showed a link and no number — "UV-Index weltweit", then an FAQ (live, 12.09.2026).
  // The visitor's current UV is already in the app-wide forecast context, so the card can carry it.
  const forecast = useForecastDataOptional()?.forecast;
  const uvNow = view === "uv" && !forecast?.example && forecast?.current?.uvIndex != null ? Math.round(forecast.current.uvIndex) : null;

  return (
    <div className="mt-3 space-y-3">
      {target ? (
        <PlaceCtaCard href={`${prefix}${target}`} tone={tone} eyebrow={here}>
          {/* localizedCity, nicht place.name roh: die Ueberschrift derselben Seite bildet
              genau diesen Ausdruck (components/shell/PageHeading), und auf /ar oder /ja
              stand daneben sonst der lateinische Name. Ein Ort, zwei Schreibweisen auf
              einem Bildschirm — dieselbe Klasse Fehler wie der Ortsname im Hub-Satz. */}
          {label} · {localizedCity(place.name, code, place.countryCode)}
          {uvNow != null && (
            <span className="ms-2 inline-flex items-baseline gap-1 rounded-full px-2 py-0.5 text-xs tnum" style={{ background: tint(accent, 14), color: accent }}>
              UV {uvNow}
            </span>
          )}
        </PlaceCtaCard>
      ) : (
        // Same footprint as the card, so nothing jumps when the link replaces it.
        <button
          type="button"
          onClick={() => { void locate().then((p) => { if (p) setPlace(p); }); }}
          aria-label={here}
          aria-busy={locating}
          disabled={locating}
          className={`${PLACE_CTA_SURFACE} text-sm font-semibold text-ink-soft hover:text-ink disabled:opacity-70`}
        >
          <NavIcon icon={locating ? Loader2 : LocateFixed} tone={tone} size="lg" iconClassName={locating ? "animate-spin" : undefined} />
          <span>{here}</span>
        </button>
      )}
      {resolved && forecast?.example && <WeatherExample place={place} />}
    </div>
  );
}
