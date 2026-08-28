import { describe, it, expect } from "vitest";
import { edgeTtlForCategory, sitemapResponse } from "@/lib/seo/sitemap-http";

const BODY = `<?xml version="1.0" encoding="UTF-8"?><urlset><url><loc>https://weathervio.com/</loc></url></urlset>`;
const LASTMOD = "2026-08-19T00:00:00.000Z";

const req = (headers: Record<string, string> = {}) =>
  new Request("https://weathervio.com/sitemaps/core-0.xml", { headers });

describe("sitemapResponse — conditional GET for the sitemap tree", () => {
  it("serves 200 with a weak ETag and a Last-Modified", async () => {
    const res = sitemapResponse(BODY, LASTMOD, req());
    expect(res.status).toBe(200);
    expect(res.headers.get("etag")).toMatch(/^W\/"[A-Za-z0-9_-]+"$/);
    expect(res.headers.get("last-modified")).toBe(new Date(LASTMOD).toUTCString());
    expect(await res.text()).toBe(BODY);
  });

  it("answers 304 with no body when the client already has this version", async () => {
    const etag = sitemapResponse(BODY, LASTMOD, req()).headers.get("etag")!;
    const res = sitemapResponse(BODY, LASTMOD, req({ "if-none-match": etag }));
    expect(res.status).toBe(304);
    expect(await res.text()).toBe("");
    // The validators have to survive the 304 or the next request re-downloads everything again.
    expect(res.headers.get("etag")).toBe(etag);
    expect(res.headers.get("cache-control")).toContain("s-maxage=86400");
  });

  it("matches whether the client echoes the weak prefix or strips it, and inside a list", async () => {
    const etag = sitemapResponse(BODY, LASTMOD, req()).headers.get("etag")!;
    const strong = etag.replace(/^W\//, "");
    for (const header of [strong, `"nope", ${etag}`, ` ${etag} `]) {
      expect(sitemapResponse(BODY, LASTMOD, req({ "if-none-match": header })).status).toBe(304);
    }
  });

  it("serves 200 again as soon as the body changes", () => {
    const etag = sitemapResponse(BODY, LASTMOD, req()).headers.get("etag")!;
    const changed = sitemapResponse(BODY.replace("</urlset>", "<url><loc>x</loc></url></urlset>"), LASTMOD, req({ "if-none-match": etag }));
    expect(changed.status).toBe(200);
    expect(changed.headers.get("etag")).not.toBe(etag);
  });

  it("caches at the edge for a day by default", () => {
    const cc = sitemapResponse(BODY, LASTMOD, req()).headers.get("cache-control")!;
    expect(cc).toContain("s-maxage=86400");
    expect(cc).toContain("stale-while-revalidate=604800");
  });

  it("lets a chunk shorten its own edge window, and drags stale-while-revalidate along", () => {
    // The news chunk asks for an hour because its membership is a live gate, not a deploy-time
    // list: on 2026-08-28 the SERVED chunk advertised 401 URLs against a fresh render's 381, and
    // the 20 it had outlived were all serving `noindex`. A stale-while-revalidate left at a week
    // would have kept handing out that retired list long after the s-maxage lapsed, which is the
    // whole failure this parameter exists to prevent.
    const cc = sitemapResponse(BODY, LASTMOD, req(), 3600).headers.get("cache-control")!;
    expect(cc).toContain("s-maxage=3600");
    expect(cc).toContain("stale-while-revalidate=25200");
    expect(cc).not.toContain("604800");
  });

  it("gives only the news category a shorter edge window", () => {
    // news is the one chunk whose MEMBERSHIP is a live gate (indexableNewsSlugs), so a day-long
    // edge cache in front of an hour-long truth is what put 20 retired, noindexed topics back into
    // the served file on 2026-08-28. Everything else keeps the day: shortening it there would
    // multiply full re-renders across ~180 chunks and ~700k URLs for no freshness.
    for (const cat of ["news", "compare"]) expect(edgeTtlForCategory(cat), cat).toBe(3600);
    for (const cat of ["cities", "variants", "events", "core", "uv-index", "compare-picks"]) {
      expect(edgeTtlForCategory(cat), cat).toBe(86400);
    }
  });

  it("keys the ETag on the body, not on the lastmod", () => {
    // The chunk's lastmod is a per-CATEGORY constant; if it drove the validator, a chunk whose URL
    // set changed inside the same epoch would keep answering 304 and never be re-read.
    const a = sitemapResponse(BODY, LASTMOD, req()).headers.get("etag");
    const b = sitemapResponse(BODY, "2026-01-01T00:00:00.000Z", req()).headers.get("etag");
    expect(a).toBe(b);
  });
});
