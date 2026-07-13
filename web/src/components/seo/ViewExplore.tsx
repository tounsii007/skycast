// SSR crawlable "explore" footer for the interactive app-view pages (/hourly, /map,
// /severe, …). Those pages lead with a client, geolocation-gated board that renders
// only skeletons in SSR — ViewIntro/ViewFaq already add crawlable copy; this adds the
// missing INTERNAL-LINK backbone: a popular-city deep-link grid (into the always-valid
// /weather canonical tree) plus a few view-relevant cross-links to sibling views/hubs.
// Server component (pulls the server-only place dataset) — the app-view pages are
// server components, so it renders straight into the SSR HTML at zero client cost.
// English is the canonical, indexable surface for app-views (they self-canonicalise to
// the un-prefixed /<view>), so the copy here is intentionally English.
import Link from "next/link";
import { topWorldCities, cityPath, countryName } from "@/lib/seo/locations";

type Related = { href: string; label: string };

// Per-view sibling/hub cross-links — the view-specific flavour that keeps each
// explore block distinct rather than boilerplate. All targets are indexable.
const RELATED: Record<string, Related[]> = {
  hourly: [
    { href: "/outlook", label: "16-day outlook" },
    { href: "/longrange", label: "Long-range forecast" },
    { href: "/map", label: "Live radar map" },
    { href: "/severe", label: "Severe weather" },
  ],
  longrange: [
    { href: "/outlook", label: "16-day outlook" },
    { href: "/hourly", label: "Hourly forecast" },
    { href: "/climate", label: "Climate averages" },
    { href: "/map", label: "Live radar map" },
  ],
  outlook: [
    { href: "/hourly", label: "Hourly forecast" },
    { href: "/longrange", label: "Long-range forecast" },
    { href: "/countries", label: "Weather by country" },
    { href: "/map", label: "Live radar map" },
  ],
  map: [
    { href: "/severe", label: "Severe weather" },
    { href: "/hourly", label: "Hourly forecast" },
    { href: "/outlook", label: "16-day outlook" },
    { href: "/aviation", label: "Aviation weather" },
  ],
  severe: [
    { href: "/map", label: "Live radar map" },
    { href: "/aviation", label: "Aviation weather" },
    { href: "/outlook", label: "16-day outlook" },
    { href: "/hourly", label: "Hourly forecast" },
  ],
  aviation: [
    { href: "/map", label: "Live radar map" },
    { href: "/severe", label: "Severe weather" },
    { href: "/outlook", label: "16-day outlook" },
    { href: "/hourly", label: "Hourly forecast" },
  ],
  climate: [
    { href: "/best-time-to-visit", label: "Best time to visit" },
    { href: "/history", label: "Weather history" },
    { href: "/countries", label: "Weather by country" },
    { href: "/outlook", label: "16-day outlook" },
  ],
  history: [
    { href: "/climate", label: "Climate averages" },
    { href: "/outlook", label: "16-day outlook" },
    { href: "/longrange", label: "Long-range forecast" },
    { href: "/hourly", label: "Hourly forecast" },
  ],
  travel: [
    { href: "/beach", label: "Beach weather" },
    { href: "/ski", label: "Ski conditions" },
    { href: "/best-time-to-visit", label: "Best time to visit" },
    { href: "/compare", label: "Compare cities" },
  ],
  copilot: [
    { href: "/hourly", label: "Hourly forecast" },
    { href: "/map", label: "Live radar map" },
    { href: "/outlook", label: "16-day outlook" },
    { href: "/travel", label: "Travel weather" },
  ],
};

/** Deep-link target for a popular city under this view. Only /hourly has a per-city
 *  leaf variant; every other view links to the always-valid /weather canonical page. */
function cityTarget(view: string, path: string): string {
  return view === "hourly" ? `${path}/hourly` : path;
}

export function ViewExplore({ view }: { view: string }) {
  const cities = topWorldCities(24);
  const related = RELATED[view] ?? [];
  return (
    <section aria-labelledby={`explore-${view}`} className="mt-6 grid gap-4">
      <nav aria-label="Popular cities" className="grid gap-2">
        <h2 id={`explore-${view}`} className="text-sm font-semibold text-ink">
          Popular cities
        </h2>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-3 lg:grid-cols-4">
          {cities.map((c) => (
            <li key={`${c.countryCode}/${c.name}/${c.lat}`}>
              <Link
                href={cityTarget(view, cityPath(c))}
                className="group flex items-baseline justify-between gap-2 rounded-lg px-1 py-0.5 text-sm transition hover:bg-veil"
              >
                <span className="truncate font-medium text-ink group-hover:underline">{c.name}</span>
                <span className="shrink-0 text-xs text-muted">{countryName(c.countryCode)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {related.length > 0 && (
        <nav aria-label="Related views" className="flex flex-wrap gap-2">
          {related.map((r) => (
            <Link
              key={r.href}
              href={r.href}
              className="rounded-full glass px-3 py-1 text-xs font-medium text-ink transition hover:bg-veil"
            >
              {r.label}
            </Link>
          ))}
        </nav>
      )}
    </section>
  );
}
