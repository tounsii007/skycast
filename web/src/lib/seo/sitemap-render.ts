import "server-only";
import { SITE_URL } from "@/lib/site";
import { sitemapHreflang } from "@/lib/seo/sitemap-source";

/**
 * Pure sitemap-chunk RENDERING, split out of app/sitemaps/[file]/route.ts so the
 * byte-size invariant (a full chunk must stay well under Google's 50 MB / 50 000-URL
 * per-file ceiling) is unit-testable WITHOUT a running server or the place backend:
 * a test can build a synthetic list of the heaviest possible URLs (a global-coverage
 * vertical carrying the full ~34-language hreflang cluster), render it here, and assert
 * the resulting XML size. That is the only way to prove the CHUNK size is safe locally —
 * the real DB-backed chunks can't be rendered on a machine without Postgres.
 */

export interface Entry {
  path: string;
  priority: number;
}

// Google rejects any single sitemap file over 50 MB (uncompressed) or 50 000 URLs. We
// warn at 90% of each ceiling so an inflating chunk is caught in the logs LONG before
// rejection. The byte limit is the binding one for hreflang-heavy chunks: a global-coverage
// vertical carries ~34 <xhtml:link> alternates on every URL (~4 KB/URL), so a full chunk of
// CHUNK=4000 runs ~16 MB / 32% of the ceiling (was ~32 MB / 63% at CHUNK=8000). If this ever
// fires, lower CHUNK again (see sitemap-source) or the localizable-city cap (topCityPaths).
export const SITEMAP_WARN_BYTES = 45 * 1024 * 1024; // 45 MB (90% of the 50 MB ceiling)
export const SITEMAP_WARN_URLS = 45_000; // 90% of the 50 000-URL ceiling

export function warnIfNearLimit(file: string, body: string, urls: number): void {
  const bytes = Buffer.byteLength(body, "utf8");
  if (bytes > SITEMAP_WARN_BYTES || urls > SITEMAP_WARN_URLS) {
    console.warn(
      `[sitemap] ${file} approaching Google's per-file limit: ` +
        `${(bytes / 1048576).toFixed(1)} MB / ${urls} URLs ` +
        `(ceiling 50 MB / 50000) — lower CHUNK or the localizable-city cap.`,
    );
  }
}

export function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export async function urlset(entries: Entry[], lastmod: string, changefreq: string): Promise<string> {
  // sitemapHreflang is async. It used to be called WITHOUT await, so `hl` was a Promise —
  // always truthy, and Object.entries(promise) is [] — which meant every chunk shipped with
  // zero <xhtml:link> alternates while looking like it emitted them. The xmlns is declared
  // below and the tests assert the cluster, so nothing pointed at the gap.
  const clusters = await Promise.all(entries.map((e) => sitemapHreflang(e.path, SITE_URL)));
  const rows = entries
    .map((e, i) => {
      const hl = clusters[i];
      const alts = hl
        ? Object.entries(hl)
            .map(([lang, href]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${esc(href)}"/>`)
            .join("")
        : "";
      // The ROOT entry's path is "/", which would make its <loc> `${SITE_URL}/` — and that is the
      // one URL in the file that was NOT in its own hreflang cluster. sitemap-source deliberately
      // builds the homepage cluster from the EMPTY path (`pathHreflang("", siteUrl)`, with the
      // reason written at that line), so its x-default and en alternates read `${SITE_URL}` without
      // the slash, as does the page's own <link rel="canonical">. Two against one, live:
      //   <loc>https://weathervio.com/</loc>  …  hreflang="en" href="https://weathervio.com"
      // A reciprocal cluster must list every version INCLUDING itself, so the <loc> has to match.
      // Only the root is affected: every other path already starts with "/" and carries it.
      const loc = SITE_URL + (e.path === "/" ? "" : e.path);
      return (
        `<url><loc>${esc(loc)}</loc><lastmod>${lastmod}</lastmod>` +
        `<changefreq>${changefreq}</changefreq><priority>${e.priority}</priority>${alts}</url>`
      );
    })
    .join("\n");
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    // Browser-only pretty-print: crawlers ignore this PI and read the raw XML; browsers render
    // /sitemap.xsl so a human opening the file sees a styled table, not Chrome's raw-source fallback.
    `<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
    `${rows}\n</urlset>\n`
  );
}
