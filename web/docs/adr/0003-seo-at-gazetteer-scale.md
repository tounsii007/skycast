# 0003 — SEO at gazetteer scale: population-gated static pages + chunked sitemaps

- Status: accepted (backfilled)
- Date: 2026-07-02 (decision embodied in `src/lib/seo/`, `src/app/sitemaps/`)

## Context

The product strategy is organic reach through per-place weather pages — the
GeoNames gazetteer holds 1.33M places (`src/lib/seo/world-places.ts`), the
Postgres store ~5M. Rendering all of them statically is impossible (build time,
memory), indexing all of them is harmful (thin-content/doorway penalties), and
naive sitemap generation would need the whole dataset in memory.

## Decision

- **Population-gated generation and indexing:** top cities (pop ≥ 500, capped
  250k) are statically generated; primary city pages index down to pop ≥ 1;
  secondary variants (air-quality, pollen, history, FAQ…) are `noindex` below
  pop 500. Zero-pop placeholder rows never index.
- **Chunked sitemaps over keyset pagination:** `/sitemap-index.xml` fans out to
  25k-URL chunks streamed from Postgres by id-keyset (O(limit) at any depth,
  never a full table load). Last-modified is pinned to UTC start-of-day so the
  index doesn't churn within a day.
- **One canonical URL per place** with hreflang alternates for all 32 SEO
  languages carried on the single English sitemap entry; region-qualified
  duplicate slugs are shadowed, not doubly indexed.

## Consequences

- The build stays bounded (with `--max-old-space-size=6144` for the ~170-chunk
  sitemap pass) while the URL space can grow toward 5M without a rewrite.
- Index quality is protected by thresholds rather than manual curation; the
  thresholds are code (`seoRobots`) and can be tuned in one place.
- Every new page type must decide its population gate explicitly — that's a
  feature, not friction.
- Postgres becomes a build/runtime dependency for sitemaps, search and
  reverse-geocode. **Superseded by [0007](0007-java-sole-data-tier.md):** the
  Next.js tier no longer opens a Postgres connection at all — every place/SEO read
  now runs through the Java `api`, which owns Postgres. The "boots without the DB
  fallback" property is replaced by "the Java `api` is a mandatory, always-present
  backend container"; on a backend outage the SEO surface degrades (empty/not-found)
  instead of falling back to a local DB.
