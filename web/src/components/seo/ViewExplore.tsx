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
import { cityPath, countryName } from "@/lib/seo/place-format";
import { topWorldCities } from "@/lib/db/seo";
import { VIEW_RELATED, viewCityTarget } from "@/lib/seo/internal-links";
import { discoveryCitiesFor } from "@/lib/seo/discovery-links";

export async function ViewExplore({ view }: { view: string }) {
  // Deterministic, view-specific slice of a larger pool so different app-views surface
  // different (stable, cacheable) cities instead of the same 24 everywhere.
  const cities = discoveryCitiesFor(view, await topWorldCities(72), 24);
  const related = VIEW_RELATED[view] ?? [];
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
                href={viewCityTarget(view, cityPath(c))}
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
