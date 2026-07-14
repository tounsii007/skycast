// Build-time flags. SKIP_DETAIL_PRERENDER lets a RAM/network-constrained builder
// skip static prerender of the data-heavy dynamic detail routes (weather/beach/ski/
// country/… [slug] pages) whose SSG "page data" step fetches Open-Meteo / MET Norway /
// government alert feeds and would otherwise stall the build on an offline builder.
// With it set (docker build --build-arg SKIP_DETAIL_PRERENDER=1) those routes emit no
// static params, so they render ON DEMAND at runtime (dynamicParams defaults to true) —
// where Postgres and the upstreams are reachable. Unset (production default) → full SSG.
export const SKIP_DETAIL_PRERENDER = process.env.SKIP_DETAIL_PRERENDER === "1";
