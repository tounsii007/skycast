import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// AI-training / LLM-scraper crawlers. They walk the ENTIRE 1M+ page tree (≈95% cache-miss → a full
// SSR render each) yet send ZERO referral traffic and no ranking value — they only harvest content
// for model training. They honor robots.txt, so a blanket Disallow makes them back off within days
// and frees a large share of the frontend/SSR load at NO cost in real visitors. The nginx aibots
// throttle stays as a backstop for any that ignore this. NOTE: `Google-Extended` and
// `Applebot-Extended` are the AI-TRAINING agents — distinct from `Googlebot`/`Applebot` (search),
// which are deliberately NOT blocked here, so Google/Apple SEARCH indexing is unaffected.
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
  "Google-Extended",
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

/**
 * /robots.txt (App Router file convention).
 *  • Everyone (`*`): allow the marketing / app surface, keep crawlers out of the JSON API routes
 *    (no SEO value + upstream rate limits) and the query-driven /search utility.
 *  • AI-training crawlers (AI_CRAWLERS): fully disallowed — see the note above; big resource relief,
 *    no traffic loss. SEARCH engines (Googlebot/Bingbot/DuckDuckGo/Applebot) keep the `*` rule.
 *
 * Points to the sitemap INDEX (/sitemap.xml) for discovery of the 3-level sitemap hierarchy.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/search"],
      },
      {
        userAgent: AI_CRAWLERS,
        disallow: "/",
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    // NB: no `host:` — the Host directive is a non-standard Yandex extension that Googlebot IGNORES
    // (Search Console flags it: "rule ignored by Googlebot"). The canonical host is already asserted
    // via <link rel=canonical>/HTTPS redirects, so the line adds nothing but a warning. Dropped.
  };
}
