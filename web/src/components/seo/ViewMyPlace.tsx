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
import Link from "next/link";
import { LocateFixed, Loader2, MapPin, ArrowRight } from "lucide-react";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { useGeolocate } from "@/lib/use-geolocate";
import { myLocationLabel } from "@/lib/my-location-label";
import { viewTheme } from "@/lib/seo/view-theme";
import { tint } from "@/lib/colors";

export function ViewMyPlace({
  view,
  segment,
  label,
  lang,
  shape = "country-city",
}: {
  /** View key — only used to pick the signature accent colour (viewTheme). */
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
  const { locate, status } = useGeolocate();
  const t = viewTheme(view);
  const locating = status === "locating";
  const here = myLocationLabel(code);

  // seoPath is the canonical /weather/<country>/<city> path of the nearest named place in the
  // store, filled in by the location context's /api/place enrichment. One segment swap turns it
  // into this view's per-city URL — the same mapping viewCityTarget applies server-side. For the
  // bare-slug routes only the LAST segment carries over (seoPath is region-qualified for a
  // shadowed same-name twin, so it is not always the second segment).
  const target =
    resolved && place.seoPath
      ? shape === "city"
        ? `/${segment}/${place.seoPath.split("/").filter(Boolean).pop()}`
        : place.seoPath.replace("/weather/", `/${segment}/`)
      : null;
  const prefix = lang === "en" ? "" : `/${lang}`;

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      {target ? (
        <Link
          href={`${prefix}${target}`}
          className="inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium transition hover:-translate-y-0.5"
          style={{ background: tint(t.from, 16), color: t.accent }}
        >
          <MapPin className="size-4 shrink-0" aria-hidden="true" />
          <span>
            {label} · {place.name}
          </span>
          <ArrowRight className="size-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
        </Link>
      ) : (
        <button
          type="button"
          onClick={() => { void locate().then((p) => { if (p) setPlace(p); }); }}
          aria-label={here}
          aria-busy={locating}
          disabled={locating}
          className="inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium text-ink-soft transition glass hover:text-ink active:scale-95 disabled:opacity-70"
        >
          {locating ? <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden="true" /> : <LocateFixed className="size-4 shrink-0" aria-hidden="true" />}
          <span>{here}</span>
        </button>
      )}
    </div>
  );
}
