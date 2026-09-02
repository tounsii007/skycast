import { redirectedPath } from "@/lib/seo/slug-redirect-path";
import { canonicalCountryPath } from "@/lib/seo/country-canonical";
import { AIRPORT_ALIAS } from "@/lib/seo/airport-alias";

/** An airport page that moved to its IATA key: /airport-weather/kord → /airport-weather/ord.
 *
 *  This rule lives HERE rather than in the page component, where it started, because a redirect
 *  thrown inside the route cannot become an HTTP redirect at all: app/(en)/loading.tsx puts a
 *  Suspense boundary around every page in the group, the shell is flushed before the page function
 *  runs, and Next falls back to a client-side hop. Measured on /de/airport-weather/lfoz — HTTP 200,
 *  the target's <title>, zero <h1>, 1,770 characters of bare navigation. A soft 404 on all 96 alias
 *  URLs, which is worse than the 404 the alias was added to prevent.
 *
 *  Putting it in canonicalPath fixes both halves at once: the proxy answers a real 301, and
 *  wouldRedirect() stops the sitemap advertising the old address. */
function airportAliasPath(path: string): string {
  const m = /^\/airport-weather\/([A-Za-z0-9]{3,4})$/.exec(path);
  if (!m) return path;
  const target = AIRPORT_ALIAS[m[1].toLowerCase()];
  return target ? `/airport-weather/${target}` : path;
}

/**
 * The ONE canonical form of an un-prefixed path, and therefore the one answer to "would the proxy
 * redirect this?".
 *
 * Two independent rules move a path: a renamed place slug (generated/slug-redirects) and a
 * country's non-canonical slug (country-canonical). Both are pure functions of the path, and both
 * were applied in their own place — the proxy ran them one after another, the sitemap ran one of
 * them and filtered on the other. Two consequences, both of them real:
 *
 *   • A renamed place under an aliased country 301'd TWICE. /weather/turkey/<old-slug> went to
 *     /weather/turkey/<new-slug> and only then to /weather/turkiye/<new-slug> — a redirect chain
 *     the site built itself, on a URL its own sitemap could advertise.
 *   • "Does this redirect?" had no single answer, so the sitemap's guard could only ever cover
 *     the rules someone remembered to wire into it.
 *
 * Applying them to a fixed point gives one hop and one predicate. The loop is bounded: each rule
 * either changes the path or does not, and none can re-introduce what another removed — they
 * rewrite disjoint things (the country segment, a <country>/<place> pair, an /airport-weather/
 * key), so two passes are the theoretical maximum. The bound is there to make that a fact rather
 * than an argument.
 */
export function canonicalPath(path: string): string {
  let current = path;
  for (let i = 0; i < 4; i++) {
    const renamed = redirectedPath(current) ?? current;
    const next = airportAliasPath(canonicalCountryPath(renamed));
    if (next === current) return current;
    current = next;
  }
  return current;
}

/** Whether the proxy would 301 this path — the sitemap's "do not advertise this" test. */
export function wouldRedirect(path: string): boolean {
  return canonicalPath(path) !== path;
}
