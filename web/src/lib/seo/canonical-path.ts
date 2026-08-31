import { redirectedPath } from "@/lib/seo/slug-redirect-path";
import { canonicalCountryPath } from "@/lib/seo/country-canonical";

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
 * Applying both to a fixed point gives one hop and one predicate. The loop is bounded: each rule
 * either changes the path or does not, and neither can re-introduce what the other removed (one
 * rewrites the country segment, the other a <country>/<place> pair), so two passes are the
 * theoretical maximum — the bound is there to make that a fact rather than an argument.
 */
export function canonicalPath(path: string): string {
  let current = path;
  for (let i = 0; i < 4; i++) {
    const renamed = redirectedPath(current) ?? current;
    const next = canonicalCountryPath(renamed);
    if (next === current) return current;
    current = next;
  }
  return current;
}

/** Whether the proxy would 301 this path — the sitemap's "do not advertise this" test. */
export function wouldRedirect(path: string): boolean {
  return canonicalPath(path) !== path;
}
