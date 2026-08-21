import { ADSENSE_CLIENT_ID } from "@/lib/ads/adConfig";

// /ads.txt — the IAB "Authorized Digital Sellers" file (iabtechlab.com/ads-txt).
//
// AdSense will not pay out on inventory it cannot see itself authorized to sell: Google's
// crawler fetches https://weathervio.com/ads.txt, and a missing or mismatched file downgrades
// the property to unauthorized inventory, which most demand partners simply refuse to bid on.
//
// The id is derived from the SAME constant the loader and every <ins data-ad-client> use
// (lib/ads/adConfig), so this file can never drift from the tag on the page — the exact
// mismatch ads.txt exists to detect. The "ca-" prefix belongs to the tag syntax only; the
// ads.txt record takes the bare "pub-…" seller id, so it is stripped here.
//
// Served from the app rather than public/ so the derivation above holds at build time. Not
// proxied: src/proxy.ts's matcher excludes any path containing a dot, so no locale redirect
// ever touches /ads.txt (a 3xx there is read as "no ads.txt").
export const dynamic = "force-static";

/** ads.txt takes the bare seller id — "ca-pub-123" in the tag is "pub-123" here. */
const SELLER_ID = ADSENSE_CLIENT_ID.replace(/^ca-/, "");

// One DIRECT record: we sell our own inventory, through Google, with no reseller in between.
// f08c47fec0942fa0 is Google's certification-authority id, constant for every AdSense/AdX
// publisher — it is NOT account-specific and must be written exactly as-is.
const BODY = `# Authorized Digital Sellers for weathervio.com
# https://iabtechlab.com/ads-txt/
google.com, ${SELLER_ID}, DIRECT, f08c47fec0942fa0
`;

export function GET(): Response {
  return new Response(BODY, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=604800",
    },
  });
}
