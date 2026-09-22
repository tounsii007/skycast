import { SLUG_REDIRECTS } from "@/generated/slug-redirects";
import { DUPLICATE_PLACE_REDIRECTS } from "@/lib/seo/duplicate-place-redirects";

/**
 * Rewrite a path whose "<country>/<slug>" pair has been renamed, or null if none has.
 *
 * A renamed place is not one URL. It has its /weather page, the /hourly, /tomorrow, /weekend and
 * /14-days variants, ~18 vertical routes, and all of those again under 33 language prefixes.
 * Matching the one thing they share — the adjacent country/slug pair — covers every shape from a
 * single map entry instead of enumerating rules.
 *
 * The target may be TWO segments ("hesse/friedberg") where the destination is a shadowed twin
 * whose canonical page is region-qualified. Substituting the matched segment and rejoining
 * produces the three-level URL with no special case.
 *
 * Shared by the proxy (which issues the 301) and the sitemap (which must never advertise a URL
 * that 301s — those land in GSC as "Page with redirect"). Keeping one implementation is the point:
 * two copies of this scan would drift, and the drift would only show up as a crawl report weeks later.
 */
export function redirectedPath(pathname: string): string | null {
  if (SLUG_REDIRECTS.size === 0 && DUPLICATE_PLACE_REDIRECTS.size === 0) return null;
  const parts = pathname.split("/");
  // Start at 1: parts[0] is the empty string before the leading slash. Stop one short of the end
  // so parts[i + 1] always exists.
  for (let i = 1; i < parts.length - 1; i++) {
    const pair = `${parts[i]}/${parts[i + 1]}`;
    // Renamed slugs (generated) and hand-checked duplicate places — same shape, same 301.
    const to = SLUG_REDIRECTS.get(pair) ?? DUPLICATE_PLACE_REDIRECTS.get(pair);
    if (!to) continue;
    const next = parts.slice();
    next[i + 1] = to;
    return next.join("/");
  }
  return null;
}

/** Whether this path would be 301'd — the sitemap's test for "do not advertise this". */
export function isRedirectedPath(pathname: string): boolean {
  return redirectedPath(pathname) !== null;
}
