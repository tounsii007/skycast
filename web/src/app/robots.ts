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

// Applebot — Apple's SEARCH crawler (Siri, Spotlight, Safari suggestions). Es hatte zwischen dem
// 19.08. und dem 02.09.2026 sieben Regime: allowed-and-uncapped (08-26), 30r/m (08-27), 15r/m
// (08-30), blockiert (08-31), wieder geoeffnet (09-02), 5r/m (09-07).
//
// SEIT DEM 07.10.2026 GESPERRT, und es steht nicht mehr in einer eigenen Gruppe, sondern in
// BLOCKED_FORMERLY_THROTTLED weiter unten — zusammen mit allen anderen, die bis dahin gedrosselt
// waren. Die Zahl, die es dorthin bringt: 223.770 Anfragen im Fenster 04.-07.10. fuer 4.085
// ausgelieferte Seiten, also 90,9 % schon in der 429 seiner eigenen `zone=applebot`. Die Tuer
// ersetzt eine Bremse, die faktisch zu war.
//
// Der Kommentar hier behauptete bis dahin "keine Disallow-Gruppe hier" und "zone=applebot mit
// 15 r/min" — beides war falsch: die Zone stand seit dem 07.09.2026 auf 5 r/min, geaendert in
// einem Commit ueber etwas anderes (6f64e39b), und fuenf Kommentare in nginx.conf sagten weiter
// 15. Deshalb nennt dieser Block keine Rate mehr: die Rate steht in deploy/nginx.conf, und eine
// Kopie davon in einem Kommentar veraltet still.
//
// TWO HALVES, and they must move together. The enforced half is the 403 in deploy/nginx.conf's
// $block_ua; this is the half Apple READS, and it is the one that decides whether it comes back.
// On 2026-08-19 only the 403 was dropped while this still said Disallow — Apple stayed at ~6
// requests/day for a week and returned only when 08-26 re-opened this line. Die Asymmetrie gilt
// jetzt in die andere Richtung: die Sperre wirkt in Tagen, eine Freigabe nicht sofort.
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
// Alle Agenten, die bis zum 07.10.2026 GEDROSSELT statt gesperrt waren. Betreiberentscheidung an
// diesem Tag, nach der Messung ueber den 04.-07.10.: bedient wurden in dem Fenster 139.514 Seiten
// an erklaerte Bots, 43.933 davon gingen an die gedrosselten — mit OAI-SearchBot (18.012) und
// Claude-SearchBot (15.398) auf Platz 2 und 3 der GESAMTEN Liste, vor Googlebot (5.618). Die
// Drossel hat das nicht verhindert, weil 30 r/min je Anbieter 43.200 Seiten am Tag sind.
//
// DAS KEHRT DIE TRENNLINIE UM, die direkt darueber viermal bestaetigt steht ("die SUCH-Agenten
// stehen bewusst NICHT hier: sie schicken Besucher", 02.09., 07.09., 13.09., 19.09.). Diese
// Begruendung ist nicht widerlegt, sie ist ueberstimmt — wer die Liste spaeter liest, soll den
// Widerspruch sehen und nicht fuer ein Versehen halten.
//
// VIER AUSNAHMEN, ausdruecklich, und keine davon aus Nachlaessigkeit:
//   AhrefsSiteAudit + SERanking    — mit diesen beiden wird DIESE Seite auditiert und ihr Ranking
//                                    gemessen. Ein Crawler, der nicht darf, liefert einen leeren
//                                    Bericht mit Health-Score 100 %: ein gruener Bericht ueber
//                                    nichts. Genau so ist Ahrefs am 30.08.2026 gelaufen.
//   facebookexternalhit + Facebot  — die grasen keine Inhalte ab, sie bauen die LINK-VORSCHAU,
//                                    wenn jemand eine weathervio-URL teilt. Eine Sperre macht die
//                                    Vorschau leer und kostet geteilte Links, nicht Rechenzeit.
// Keiner der vier steht hier, und `ahrefs-access.test.ts` nagelt das fest.
//
// Perplexity-User fehlt ABSICHTLICH: er kam im ganzen Messfenster nicht ein einziges Mal vor und
// stand darum nicht zur Entscheidung. `PerplexityBot` deckt ihn nicht mit ab — in nginx auch
// nicht, dort ist das Token bewusst der Produktname und nicht `~*Perplexity`.
//
// Applebot steht hier, und das ist die siebte Regimewechsel fuer diesen Agenten. Die Zahl, die
// ihn hierher bringt: 223.770 Anfragen fuer 4.085 ausgelieferte Seiten, also 90,9 % schon in der
// 429 seiner eigenen Zone. Die Tuer ersetzt eine Bremse, die faktisch zu war. Die Gruppe unten
// fuer ihn allein ist damit leer und entfaellt — eine Disallow-Zeile wirkt laenger nach als jeder
// 403 (gemessen 19.-26.08.2026: eine Woche), also ist DAS die Haelfte, die zaehlt.
const BLOCKED_FORMERLY_THROTTLED = [
  "Applebot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "ExaSearchBot",
  "AzureAI-SearchBot",
  "Reflectionbot",
  "SBIntuitions-SearchBot",
  "SEOJuice-SearchBot",
  "OwnSearchBot",
  "AgentTrustBot",
  "agentcensus-crawler",
  "TaskMemoryBot",
  "LeadGennyBot",
  "AwarioSmartBot",
  "Brightbot",
  // Fremde Suchindizes und Forschungscrawler. Cotoyogi ist der Crawler des japanischen ROIS; er
  // traegt kein Bot-Token im Namen und hing bisher nur deshalb in einem Eimer, weil in seiner
  // Kennung die Projekt-URL ".../crawler/" steht — Zufall, keine Entscheidung.
  "Sogou",
  "YisouSpider",
  "360Spider",
  "Cotoyogi",
  // Der lange Schwanz: je einzeln unter 60 Anfragen im Messfenster, zusammen ohne eine
  // ausgelieferte Seite, die jemand vermisst. YandexAccessibilityBot gehoert NICHT zu Yandex'
  // Suchflotte — YandexBot, YandexImages und der Render-Bot bleiben Suchmaschine und bleiben frei.
  "YouBot",
  "WellKnownBot",
  "ApcosysBot",
  "KeenableBot",
  "WhyNoIPv6Bot",
  "KronaxisContactBot",
  "bl.uk_lddc_bot",
  "YandexAccessibilityBot",
  "CertSignalBot",
  "ListSignalBot",
  "seofuxx-crawler",
  "MailsiftBot",
  "CompanyMapBot",
  "VivianCrawler",
  "hostio-bot",
  "BacklinksExtendedBot",
  "TelegramBot",
  "MunchmatcherBot",
  "FobizzBot",
  "AASA-Bot",
  "ContactXBot",
  "abuse-crawler",
  "NexaCurrentBot",
  "FundigBot",
  "QlyzeBot",
  "Web-Crawler",
  "discord-freebies-bot",
  "PlumbSearch",
  "HUNT-Bot",
  "Barkrowler",
];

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
 *  • BLOCKED_FORMERLY_THROTTLED: seit 2026-10-07 gesperrt — alle Agenten, die vorher gedrosselt
 *    statt gesperrt waren, Applebot und die KI-Such-Agenten eingeschlossen. AUSGENOMMEN bleiben
 *    AhrefsSiteAudit, SERanking (eigene Audits) und facebookexternalhit/Facebot (Link-Vorschau);
 *    sie fallen weiter unter die "*"-Regel. Eine Disallow-Zeile hier wirkt laenger nach als jede
 *    Sperre in nginx: am 19.08. wurde nur der 403 aufgehoben, die Zeile blieb — und Apple kam
 *    eine Woche lang nicht wieder.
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
      {
        userAgent: BLOCKED_FORMERLY_THROTTLED,
        disallow: "/",
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    // NB: no `host:` — the Host directive is a non-standard Yandex extension that Googlebot IGNORES
    // (Search Console flags it: "rule ignored by Googlebot"). The canonical host is already asserted
    // via <link rel=canonical>/HTTPS redirects, so the line adds nothing but a warning. Dropped.
  };
}
