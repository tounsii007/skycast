import { canonicalPath, wouldRedirect } from "@/lib/seo/canonical-path";
import { canonicalCountryPath } from "@/lib/seo/country-canonical";
import { isRedirectedPath } from "@/lib/seo/slug-redirect-path";
import type { Entry } from "@/lib/seo/sitemap-render";

/**
 * ── THE OUTPUT GATE ───────────────────────────────────────────────────────────────────────────
 *
 * Everything a URL must pass to be written into a sitemap, in one place.
 *
 * The Ahrefs crawl of 31.08.2026 found 98 URLs the site advertises and then disowns: 42 that
 * answer `noindex`, 40 whose canonical names a different URL, 9 that returned 5xx and 7 that
 * returned 404. Not one of them was a broken page — every single one resolves — which is exactly
 * why they had all survived: nothing looked wrong. They earn "Alternative page with proper
 * canonical tag" / "Page with redirect" in Search Console and spend crawl budget on a hop.
 *
 * Fixing 98 URLs is not the job. The job is that a category generator must not be able to emit
 * one, which is why this is a gate the ROUTE runs over every category rather than a correction
 * inside any of them. A new vertical gets it for free.
 *
 * ── What the gate can decide, and what it cannot ──────────────────────────────────────────────
 *
 * STATIC (enforced here, on every entry):
 *   • The path the proxy would 301 — a renamed place slug, a country's non-canonical slug, or
 *     both at once. canonical-path.ts is the single predicate; the proxy issues the redirect the
 *     same function predicts, so the two cannot drift.
 *   • The country-alias case is REWRITTEN rather than dropped: /weather/turkey/x and
 *     /weather/turkiye/x are the same page, so the canonical form belongs in the file.
 *   • The rename case is DROPPED: the migration rewrote the row, so the new slug is already
 *     listed by the generator in its own right and rewriting would duplicate it.
 *
 * NOT STATIC (and honestly so):
 *   A page's own `noindex` is not always a function of the path. /climate-risk/<city> gates on
 *   `hasRiskData(brief)` — an upstream projection fetch — so a million-city like Moscow or Nairobi
 *   is noindex on the day the projection is unavailable and indexable the day after. The sitemap
 *   already mirrors every gate that IS pure (the population floors, the localized 500k floor, the
 *   micro-niche floor, coverage filters); predicting the rest would mean re-running the page.
 *   That half is measured instead of predicted — `node scripts/audit-sitemap-targets.mjs` fetches
 *   a sample of the live sitemap and reports every entry whose target is not a self-canonical 200.
 *   Its output is a bug report about the DATA, not a list to paste in here: suppressing Moscow
 *   because a fetch failed once would hide the actual defect and go stale the moment it healed.
 */

/** Rewrite what has a canonical twin, drop what has a replacement already in the file. */
export function sitemapReady(entries: Entry[]): Entry[] {
  const out: Entry[] = [];
  for (const e of entries) {
    // Renamed slug → the generator lists the new one separately; this row is a duplicate hop.
    if (isRedirectedPath(e.path)) continue;
    const path = canonicalCountryPath(e.path);
    // The belt-and-braces line: if any rule still moves the path after canonicalising, the entry
    // is one the proxy would redirect and it does not belong in a sitemap, whatever produced it.
    if (wouldRedirect(path)) continue;
    out.push(path === e.path ? e : { ...e, path });
  }
  return out;
}

/**
 * Entries the gate would REJECT, with the reason — for tests and for the offline audit.
 * Never called on the serving path; keeping it here is what stops the reasons from being
 * re-derived (differently) somewhere else.
 */
export function sitemapRejections(entries: Entry[]): Array<{ path: string; reason: string; canonical: string }> {
  const out: Array<{ path: string; reason: string; canonical: string }> = [];
  for (const e of entries) {
    if (isRedirectedPath(e.path)) {
      out.push({ path: e.path, reason: "renamed place slug — the new URL is listed separately", canonical: canonicalPath(e.path) });
      continue;
    }
    const path = canonicalCountryPath(e.path);
    if (wouldRedirect(path)) {
      out.push({ path: e.path, reason: "still redirects after canonicalising", canonical: canonicalPath(path) });
    } else if (path !== e.path) {
      out.push({ path: e.path, reason: "non-canonical country slug — rewritten, not dropped", canonical: path });
    }
  }
  return out;
}
