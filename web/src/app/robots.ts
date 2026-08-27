import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// AI-training / LLM-scraper crawlers. They walk the ENTIRE 1M+ page tree (≈95% cache-miss → a full
// SSR render each) yet send ZERO referral traffic and no ranking value — they only harvest content
// for model training. They honor robots.txt, so a blanket Disallow makes them back off within days
// and frees a large share of the frontend/SSR load at NO cost in real visitors. The nginx aibots
// throttle stays as a backstop for any that ignore this. NOTE: `Applebot-Extended` is the
// AI-TRAINING agent — distinct from `Applebot` (search), which is ALLOWED and rate-limited instead;
// see the Applebot note below. Allowing the search agent never implies allowing this one.
//
// NO GOOGLE AGENT BELONGS IN THIS LIST — standing operator decision, 2026-08-21. `Google-Extended`
// was removed from it, and `Google-CloudVertexBot` is whitelisted in nginx's $heavy_bot rather than
// throttled. Every Google crawler may crawl, training agents included, which is a deliberate
// exception: every other vendor's training agent stays disallowed. The consequence was stated when
// the call was made — our pages may feed Gemini and Vertex AI training, and anything already
// ingested stays in those models whatever we do later.
const AI_CRAWLERS = [
  "GPTBot",
  "ChatGPT-User",
  "OAI-SearchBot",
  "ClaudeBot",
  "anthropic-ai",
  "Claude-Web",
  "Claude-SearchBot",
  "Amazonbot",
  "Amzn-SearchBot",
  "CCBot",
  "Applebot-Extended",
  "PerplexityBot",
  "Perplexity-User",
  "Bytespider",
  "meta-externalagent",
  "Meta-ExternalAgent",
  "meta-webindexer",
  "FacebookBot",
  "Diffbot",
  "cohere-ai",
  "cohere-training-data-crawler",
  "Omgilibot",
  "Omgili",
  "ImagesiftBot",
  "Timpibot",
  "VelenPublicWebCrawler",
  "Scrapy",
  "ShapBot",
  "DataForSeoBot",
  "AI2Bot",
  "Kangaroo Bot",
  "PanguBot",
  "Webzio-Extended",
];

// Applebot — Apple's SEARCH crawler (Siri, Spotlight, Safari suggestions), ALLOWED again by
// operator decision on 2026-08-26. It had been disallowed outright because it was the heaviest load
// source on the server by a wide margin: 44,060 requests in a single day, 3.5× Googlebot's volume.
//
// Its $block_ua 403 was dropped on 2026-08-19, but the Disallow here was the half that still bound,
// because it is the half Apple READS: it obeyed and fell to ~6 requests/day, so lifting the 403
// alone changed nothing for a week.
//
// Deliberately NO crawlDelay — a non-standard directive Apple does not document as supported. The
// enforced cap is deploy/nginx.conf's `applebot` limit_req zone, re-applied at both content
// locations on 2026-08-27 at 30r/m: the uncapped regime (67,506 requests and 5.7 GB in 14 hours,
// 79% of all bot traffic) doubled Googlebot's mean HTML response time from 0.46–0.61 s to 1.16 s
// while the box swapped. Allow stays Allow — a throttle, not a return to the 2026-08-16 block.
//
// A named user-agent group REPLACES the "*" group for that agent, so this rule has to restate the
// /api/ and /search? disallows. Applebot-Extended is a DIFFERENT agent (AI training) and stays in
// AI_CRAWLERS above — allowing search never implied allowing training.

// The paths every ALLOWED crawler is kept out of. Shared so the "*" group and the named Applebot
// group cannot drift apart — a named group replaces "*" entirely, so whatever is missing here is
// silently permitted for that agent.
//
// /search carries robots: { index:false } — but a URL blocked here is never FETCHED, so that noindex
// could not be read, and a blocked-but-linked URL is exactly the state Google indexes URL-only.
// Blocking and noindexing the same URL are alternatives, not partners. What actually needed blocking
// was the QUERY space (/search?q=…, one URL per term), not the page itself — so the bare path is
// crawlable and its noindex is finally honoured. "?" is a literal in robots.txt (only * and $ are
// special), and the /*/search? form covers the localized twins, which the old "/search" prefix never
// matched in the first place.
const SHARED_DISALLOW = ["/api/", "/search?", "/*/search?"];

// Backlink / SEO-index crawlers. A third category again, because the trade differs from both lists
// above: these are not training data collectors and not search engines — they walk the whole tree to
// resell a link graph to SEO tools, so they cost exactly what an AI crawler costs and return exactly
// what one returns, which is nothing.
//
// AhrefsBot earned its place with measurement: 12,529 requests and 5,999 distinct pages on
// 2026-08-21, more pages in a day than Googlebot took (4,233), from 3,599 rotating OVH addresses.
// AhrefsSiteAudit is the same operator's on-demand auditor and is listed so it cannot serve as a
// side door. Enforced in deploy/nginx.conf via $block_ua (403) plus $block_net for AS140577, whose
// renderer announces itself as bare `HeadlessChrome`; this entry is the cooperative half.
const BLOCKED_SEO_CRAWLERS = [
  "AhrefsBot",
  "AhrefsSiteAudit",
  "SemrushBot",
  "MJ12bot",
  "DotBot",
  // serpstatbot describes itself in its own UA as an "advanced backlink tracking bot", which puts
  // it in this category by its operator's own description rather than by our inference. Only 4
  // requests on 2026-08-23, but a backlink crawler that has found the site walks all of it sooner
  // or later, and the whole point of this list is that the walk buys us nothing.
  "serpstatbot",
];

/**
 * /robots.txt (App Router file convention).
 *  • Everyone (`*`): allow the marketing / app surface, keep crawlers out of the JSON API routes
 *    (no SEO value + upstream rate limits) and the query-driven /search utility.
 *  • AI-training crawlers (AI_CRAWLERS): fully disallowed — see the note above; big resource relief,
 *    no traffic loss. The remaining SEARCH engines (Googlebot/Bingbot/DuckDuckGo) keep the `*` rule.
 *  • Applebot: allowed and uncapped — see the note above it. Its own group exists only because a
 *    named group replaces "*", so the shared disallows have to be restated for it.
 *  • BLOCKED_SEO_CRAWLERS: backlink-index crawlers, disallowed for the same reason as AI_CRAWLERS —
 *    full-tree walks that send no visitors — see the note on that list.
 *
 * Points to the sitemap INDEX (/sitemap.xml) for discovery of the 3-level sitemap hierarchy.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: SHARED_DISALLOW,
      },
      {
        userAgent: AI_CRAWLERS,
        disallow: "/",
      },
      {
        // Named group — so it must repeat SHARED_DISALLOW; Apple reads THIS group and ignores "*".
        // No crawlDelay: uncapped by operator decision, see the note above.
        userAgent: "Applebot",
        allow: "/",
        disallow: SHARED_DISALLOW,
      },
      {
        userAgent: BLOCKED_SEO_CRAWLERS,
        disallow: "/",
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    // NB: no `host:` — the Host directive is a non-standard Yandex extension that Googlebot IGNORES
    // (Search Console flags it: "rule ignored by Googlebot"). The canonical host is already asserted
    // via <link rel=canonical>/HTTPS redirects, so the line adds nothing but a warning. Dropped.
  };
}
