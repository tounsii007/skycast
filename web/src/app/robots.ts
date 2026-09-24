import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// AI-training / LLM-scraper crawlers. They walk the ENTIRE 1M+ page tree (≈95% cache-miss → a full
// SSR render each) yet send ZERO referral traffic and no ranking value — they only harvest content
// for model training. They honor robots.txt, so a blanket Disallow makes them back off within days
// and frees a large share of the frontend/SSR load at NO cost in real visitors. The nginx aibots
// throttle stays as a backstop for any that ignore this. NOTE: `Applebot-Extended` is the
// AI-TRAINING agent and belongs here on its own merits, independently of what the SEARCH agent
// `Applebot` is doing in its own group below — that one has been allowed, throttled and blocked in
// turn, and none of those moves ever implied anything about this one.
//
// NO GOOGLE AGENT BELONGS IN THIS LIST — standing operator decision, 2026-08-21. `Google-Extended`
// was removed from it, and `Google-CloudVertexBot` is whitelisted in nginx's $heavy_bot rather than
// throttled. Every Google crawler may crawl, training agents included, which is a deliberate
// exception: every other vendor's training agent stays disallowed. The consequence was stated when
// the call was made — our pages may feed Gemini and Vertex AI training, and anything already
// ingested stays in those models whatever we do later.
//
// AM 02.09.2026 AUS DIESER LISTE ENTFERNT, auf Betreiberentscheidung: alle Agenten von OpenAI
// (GPTBot, ChatGPT-User, OAI-SearchBot), Anthropic (ClaudeBot, anthropic-ai, Claude-Web,
// Claude-SearchBot), Amazon (Amazonbot, Amzn-SearchBot) und Perplexity (PerplexityBot,
// Perplexity-User). Sie werden nicht mehr ausgesperrt, sondern begrenzt — 30 r/min je Anbieter in
// deploy/nginx.conf (`zone=aiopen`), darueber 429. Wer die Grenze reisst, bekommt eine Bremse
// statt einer Tuer.
//
// `Applebot-Extended` bleibt, und das ist kein Versehen: es ist Apples TRAINING-Agent, nicht der
// Suchcrawler `Applebot`, der am selben Tag wieder geoeffnet wurde. Die beiden haben nie
// zusammengehoert, und der Name legt genau das Gegenteil nahe.
const AI_CRAWLERS = [
  "CCBot",
  "Applebot-Extended",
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
  // Am 07.09.2026 WIEDER aufgenommen, auf Betreiberentscheidung nach der Crawler-Messung ueber
  // den 05.-07.09.: die Index-/Trainings-Agenten von OpenAI, Anthropic, Amazon, Perplexity und
  // Ahrefs, dazu YandexBot. In drei Tagen lieferten sie zusammen 158.920 Seiten aus, gegen 5.688
  // an Googlebot.
  //
  // NUR DIE INDEX-AGENTEN. Die SUCH-Agenten derselben Anbieter — OAI-SearchBot, ChatGPT-User,
  // Claude-SearchBot, Amzn-SearchBot, Perplexity-User — stehen bewusst NICHT hier: sie schicken
  // Besucher. Eine Zeile `Claude-Web` deckt `Claude-SearchBot` nicht mit ab, und genau darauf
  // beruht die Trennung; wer hier einen Anbieternamen kuerzt, kehrt die Entscheidung um.
  //
  // AhrefsSiteAudit fehlt aus demselben Grund und einem zweiten: diese Seite wird mit ihm
  // auditiert, und ein Crawler, der nicht darf, liefert einen leeren Bericht mit Health-Score
  // 100 % — ein gruener Bericht ueber nichts.
  "GPTBot",
  "ClaudeBot",
  "anthropic-ai",
  "Claude-Web",
  "Amazonbot",
  "AhrefsBot",
  // AM 22.09.2026 HINZUGEFUEGT, auf Betreiberentscheidung nach der Lastmessung vom 21.09.:
  //   Amzn-SearchBot — 24.023 ausgelieferte Seiten/Tag bei exakt 1.075 Anfragen je Stunde rund um
  //     die Uhr, 595 Minuten Renderzeit, davon 8.870 Abrufe auf /og/city. Das KEHRT die Ausnahme
  //     um, die direkt darueber steht ("die Such-Agenten schicken Besucher"): gemessene Besucher
  //     aus dieser Richtung gab es keine, gemessene Last 4 % des Tages.
  //   AionBot — 3.478 Seiten/Tag aus einem einzigen /24, kein Index, keine Kontaktadresse.
  // Beide befolgen robots.txt oder nicht; die Tuer daneben ist $block_ua in deploy/nginx.conf.
  "Amzn-SearchBot",
  "AionBot",
  // AM 19.09.2026 AUS DIESER LISTE ENTFERNT, auf Betreiberentscheidung: PerplexityBot (stand hier
  // seit dem 07.09.) und ExaSearchBot (seit dem 13.09.). Begruendung: beides sind SUCH- und
  // Antwort-Agenten, keine Trainingssammler — sie schicken Besucher, und damit gilt fuer sie
  // dieselbe Regel, nach der Claude-SearchBot, OAI-SearchBot, Amzn-SearchBot und Perplexity-User
  // die ganze Zeit offen geblieben sind.
  //
  // Die Messung, die zur Sperre gefuehrt hatte, bleibt richtig — ExaSearchBot holte am 13.09.
  // 20.407 Seiten, mehr als Bing an seinem Rekordtag. Deshalb ist die Freigabe keine offene Tuer,
  // sondern eine Bremse: beide haengen in deploy/nginx.conf an `zone=aiopen` mit 30 r/min
  // (`$aiopen_key`: "perplexity" bzw. neu "exa"). Wer hier eine Zeile wieder aufnimmt, muss die
  // Gegenstuecke dort mitnehmen — die Sperre hat immer ZWEI Haelften: diese Datei ist die, die
  // der Crawler LIEST, der 403 in nginx die, die durchgesetzt wird.
];

// Applebot — Apple's SEARCH crawler (Siri, Spotlight, Safari suggestions). WIEDER GEOEFFNET am
// 02.09.2026 auf Betreiberentscheidung, nach blockiert (08-31), 15r/m (08-30), 30r/m (08-27) und
// allowed-and-uncapped (08-26). Es hat damit in acht Tagen das siebte Regime.
//
// Was jetzt gilt: kein 403 mehr, keine Disallow-Gruppe hier, und als Grenze die unveraenderte
// `zone=applebot` mit 15 r/min in deploy/nginx.conf. Die Zone stand die ganze Zeit definiert und
// angewendet da und war nur untaetig, weil der 403 vor jedem limit_req feuert — mit dem Wegfall
// des 403 wird sie ohne weiteres Zutun scharf.
//
// It gets its own group rather than joining AI_CRAWLERS because it is not one: what stops here is
// a search listing, not a training corpus. In the 32 hours before the block it fetched 55.149
// distinct URLs.
//
// TWO HALVES, and they must move together. The enforced half is the 403 in deploy/nginx.conf's
// $block_ua; this is the half Apple READS, and it is the one that decides whether it comes back.
// On 2026-08-19 only the 403 was dropped while this still said Disallow — Apple stayed at ~6
// requests/day for a week and returned only when 08-26 re-opened this line. Expect the same
// asymmetry now: the block takes effect in days, a re-open is not instant.
//
// Deliberately NO crawlDelay — a non-standard directive Apple does not document as supported.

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
// AhrefsBot and AhrefsSiteAudit are the standing EXCEPTION, ALLOWED again by operator decision on
// 2026-08-30: this site is audited with that vendor's Site Audit, and a crawler that may not fetch
// the site produces an empty report. Measured that day, its crawl reached 2 URLs — both of them
// /robots.txt — and 0 internal pages, because this list is the half it reads and obeys.
//
// Re-opening took FOUR places at once, and each one alone leaves the crawler outside: this list,
// $block_ua (403) and the two AS140577 prefixes in $block_net — their renderer announces itself as
// bare `HeadlessChrome`, so the UA rule never saw it — plus the edge robots.txt, all three of those
// in deploy/nginx.conf.
//
// What the pair costs is on the record: 12,529 requests and 5,999 distinct pages on 2026-08-21,
// more pages in a day than Googlebot took (4,233), from 3,599 rotating OVH addresses. If that walk
// returns, the lever is the `ahrefs`/`ahrefs-audit` buckets in nginx's $heavy_bot map — a rate cap
// takes effect immediately, while a Disallow re-added here is read once a day and then obeyed for
// weeks after it is lifted again (measured on Applebot, 2026-08-19 to 08-26).
const BLOCKED_SEO_CRAWLERS = [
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
 *  • Applebot: seit 2026-09-02 wieder erlaubt — es faellt jetzt unter die "*"-Regel und hat keine
 *    eigene Gruppe mehr. Begrenzt wird es in nginx (`zone=applebot`, 15 r/min), nicht hier. Eine
 *    Disallow-Zeile hier wirkt laenger nach als jede Sperre in nginx: am 19.08. wurde nur der 403
 *    aufgehoben, diese Zeile blieb — und Apple kam eine Woche lang nicht wieder.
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
