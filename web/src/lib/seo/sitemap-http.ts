import "server-only";
import { createHash } from "node:crypto";
import { cacheGet, cacheSet } from "@/lib/server/kv-cache";

/**
 * Conditional-GET support for the sitemap tree.
 *
 * Measured live on 19.08.2026: not one sitemap response carried `ETag` or `Last-Modified`, so
 * Googlebot had no way to ask "has this changed?" — every re-read of all 328 files downloaded the
 * full body. Over the property's first ten days Google pulled 52.1 GB across 480k requests, 52% of
 * them refresh crawls, against a host whose crawl rate it had already cut from 103k to 28k
 * requests/day. A validator turns the unchanged majority of those into a few hundred bytes.
 *
 * The sitemap tree is the RIGHT place for this and the live HTML pages are not: a chunk changes
 * only when its underlying URL set or lastmod changes, while a forecast page genuinely differs
 * from one crawl to the next — a 304 there would trade index freshness (the product) for crawl
 * budget. See also deploy/nginx.conf: `location ^~ /sitemap` runs no sub_filter, so these headers
 * survive to nginx's not-modified filter and a cached 304 never reaches the app at all.
 *
 * The ETag is WEAK on purpose. nginx gzips these responses, and a strong ETag would be weakened
 * by nginx anyway (it rewrites `"x"` to `W/"x"` when it transforms the body); emitting `W/` from
 * the start keeps the value the client stored and the value we compare byte-identical.
 *
 * WHAT THIS APPARATUS ACTUALLY BUYS, measured 29.08.2026 — read this before "fixing" it. The
 * machinery is intact end to end: against the live edge, an `If-None-Match` carrying the served
 * ETag and an `If-Modified-Since` carrying the served `Last-Modified` each answer 304 from cache
 * without touching the app. Nobody who matters sends one. In the week to 29.08., 38 of 125.778
 * sitemap requests were answered 304 and every one went to a browser or to the audit UA;
 * Googlebot's 874 sitemap requests produced 678 × 200 and not one 304, and across the WHOLE site
 * Google UAs took two 304s in seven days — one a home-connection audit run wearing a Google UA,
 * the other AdsBot revalidating a font under /_next/static. Googlebot does not do conditional GET
 * here, so the validator saves nothing against the crawler it was built for. It stays, because it
 * is free and because browsers and future clients do use it — but the crawl-budget lever on this
 * route is `max-age` (see below), not the ETag.
 *
 * The 304 branch at the bottom of this file is likewise not what serves production 304s: with
 * `proxy_cache` on and `proxy_cache_revalidate` off, nginx clears the conditional headers before
 * going upstream and answers out of its own entry. The branch is what makes the semantics
 * testable, and it is what a direct-to-container request gets.
 */
/** Default edge lifetime for a chunk: a day, because a structural chunk's membership changes on
 *  deploy and its lastmod is an editorial epoch. */
const EDGE_TTL_S = 86400;

/**
 * How long the EDGE may serve a chunk before re-asking the app.
 *
 * This header, not the route's `revalidate`, is what actually decides a chunk's staleness. The
 * route reads `req.headers` for the conditional-GET check above, which makes the handler
 * request-time in the legacy caching model — Route Handlers are not cached by default in the first
 * place (see node_modules/next/dist/docs/01-app/01-getting-started/15-route-handlers.md). Measured
 * twice on 2026-08-28: nginx served `region-hubs-0.xml` as an empty `<urlset>` and `news-0.xml`
 * with 401 URLs, while a request made INSIDE the frontend container answered the same two paths
 * with 2.039 URLs and 381 — the app renders fresh, and the day-long freeze people attribute to ISR
 * is `proxy_cache` in deploy/nginx.conf. A query string does not get around it either: the cache
 * key there is `$uri` alone.
 *
 * Two categories shorten the window, and both for the same reason: their membership is a live gate
 * rather than a deploy-time list, so a day-long cache in front of it reintroduces exactly the
 * "Submitted URL marked noindex" class the gates were built to end.
 *
 *   • `news` — `indexableNewsSlugs` advertises a topic exactly while it has a usable ranking,
 *     recomputed hourly. On 2026-08-28 the served chunk listed 401 URLs against a fresh render's
 *     381, and the 20 it had outlived were dust and harmattan topics whose events had passed.
 *   • `compare` — `sitemapComparePairs` now drops a pair when either city has no live brief, the
 *     same question CompareDetailView asks per page. Measured the same day, BEFORE that gate
 *     existed: 55 of 120 sampled compare URLs served `noindex`, ~46% of 10.283 URLs. Three chunks
 *     re-rendering hourly is cheap here — the pair corpus is memoised for the process and the
 *     availability probe carries its own 30-minute revalidate, so an hour's worth of crawling
 *     shares one upstream sweep.
 *
 * Everything else keeps the day. A structural chunk changes when we deploy, and shortening its
 * window would multiply full re-renders across the ~180 chunks and ~700k URLs behind it for no
 * freshness at all — the 2026-08-27 pool exhaustion (a 4.000-row bulk query starved of a JDBC
 * connection until it 500'd, ten chunks then serving an empty `<urlset>` with a 200) is what that
 * costs when it goes wrong.
 *
 * NONE OF THIS TOOK EFFECT UNTIL 29.08.2026. `location ^~ /sitemap` carried
 * `proxy_ignore_headers Cache-Control Expires;` — nine lines under a comment asserting the
 * opposite — so nginx never read this header at all and every chunk ran on the flat
 * `proxy_cache_valid 200 24h`. Measured that day at 20:16 UTC: the edge's entry for
 * /sitemaps/news-0.xml had been written at 23:21 the night before, 21 hours of a list recomputed
 * hourly. The ignore is gone; this function is load-bearing now, and 4 of ~314 chunks re-render
 * hourly where all 314 previously re-rendered daily.
 *
 * What the hour does NOT buy: a faster round trip. `<lastmod>` is daily at its finest (lastmod.ts
 * stamps a date, not a timestamp), so it cannot ask Google back sooner than tomorrow. The hour is
 * about what Google gets WHEN it comes — a membership list at most an hour behind the gate that
 * produced it, instead of one that has outlived twenty of its own entries.
 */
const LIVE_GATED = new Set(["news", "compare"]);
export const edgeTtlForCategory = (category: string): number => (LIVE_GATED.has(category) ? 3600 : EDGE_TTL_S);

/**
 * ── Der Einbruch ist derselbe Selbstbefund wie die Null ───────────────────────────────────
 *
 * Die Route weist einen Chunk ab, der zu NULL Eintraegen aufloest (503, Begruendung dort). Dieser
 * Deckel sitzt aber auf einer Klippe, und das Versagen, gegen das er geschrieben wurde, ist
 * verhaeltnismaessig: ein live-gegatetes Gatter, dessen Datenquelle wegbricht, laesst nicht
 * zuverlaessig null Themen uebrig, sondern die paar, bei denen die Pruefung noch durchkam.
 *
 * Gemessen am 05.10.2026, nach dem vierstuendigen Ausfall: `news-0.xml` bot GENAU EINE URL an
 * (`/weather-news/heatwave-australia`), gegen 382 am 30.08. Die Null haette 503 bekommen; die Eins
 * ging als 200 durch — und ist die schlechtere Antwort, denn sie ist eine ausdrueckliche Zusage
 * ("diese Datei haelt genau diese eine Adresse"), und die eine Seite trug selbst `noindex`. Genau
 * die Fehlerklasse "Submitted URL marked noindex", gegen die das Gatter gebaut wurde.
 *
 * Also merkt sich jeder live-gegatete Chunk seinen letzten GUTEN Umfang und weist eine Antwort ab,
 * die darunter einbricht. 503 + no-store, nicht die alte Liste: die alte Liste wieder auszuliefern
 * hiesse Themen zu bewerben, deren Seiten jetzt `noindex` tragen — dasselbe Uebel von der anderen
 * Seite. "Komm wieder" ist die einzige Antwort, die nichts Falsches behauptet.
 *
 * ZWEI Dinge halten das davon ab, sich selbst festzuziehen:
 *
 *   • Der Merker verfaellt nach 48 Stunden. Schrumpft eine Familie wirklich dauerhaft, laeuft die
 *     Zahl aus (es wird ja nicht mehr ausgeliefert, also auch nicht erneuert) und der kleinere
 *     Umfang wird wieder bedient. Das Fenster ueberdauert einen Ausfall vom 05.10. (vier Stunden)
 *     um ein Vielfaches und kostet im Dauerfall zwei Tage 503 — gegen eine Sitemap, die Google
 *     erzaehlt, hier stehe nur noch eine Adresse, ist das der bessere Handel.
 *   • Ein Cache-Fehler faellt NICHT in die Abweisung. `cacheGet` beantwortet Fehlschlag und
 *     Fehltreffer beide mit `null` (kv-cache, fail-open), und daraus "eingebrochen" zu folgern
 *     wuerde die Sitemap bei einem Redis-Schluckauf abschalten. Ohne Merker wird ausgeliefert.
 *
 * WAS ER NICHT FAENGT, damit niemand mehr Schutz unterstellt, als da ist:
 *
 *   • Den ERSTEN Umfang nach einem Neustart. Der Merker entsteht beim Ausliefern, also lernt ein
 *     frischer Prozess die Zahl, die er zuerst sieht — auch eine schlechte. Am 05.10.2026 war das
 *     live zu sehen: dieselbe Datei lieferte binnen einer halben Stunde 1, dann 504, dann 60
 *     Themen, waehrend die Rangberechnungen zurueckkamen. Der Waechter schuetzt also gegen den
 *     NAECHSTEN Einbruch, nicht gegen den, in dem er eingebaut wurde.
 *   • Den langsamen Verfall. Die Schranke steht am ZULETZT ausgelieferten Umfang, nicht an einem
 *     Hoechststand, also laeuft eine Folge wie 382 -> 300 -> 200 -> 130 -> 80 ohne eine einzige
 *     Abweisung durch. Das ist Absicht: ein Hoechststand, der nur beim Ausliefern erneuert wird,
 *     zieht sich an einer echt geschrumpften Familie dauerhaft zu. Gefangen werden soll der
 *     Zusammenbruch in Stunden, und der ist die Form, die hier zweimal gemessen wurde.
 */
const LIVE_GATED_COUNT_TTL_S = 48 * 3600;

/** Unter diesem Bruchteil des letzten guten Umfangs gilt eine Antwort als eingebrochen. Die Haelfte
 *  ist bewusst grosszuegig: gefangen werden soll der Zusammenbruch (382 -> 1), nicht das Atmen
 *  eines Gatters, das Themen kommen und gehen sieht. */
const COLLAPSE_FRACTION = 2;

const liveGatedCountKey = (category: string, chunk: number) => `sitemap-count:${category}-${chunk}`;

/**
 * Ist `count` ein Einbruch gegen den letzten guten Umfang dieses Chunks? Gibt dann DIESE Zahl
 * zurueck (fuer die Begruendung in der Antwort), sonst null — und schreibt im Normalfall den
 * Umfang als neuen Merker fort.
 *
 * Nur fuer die live-gegateten Familien: bei allen anderen ist die Mitgliedschaft eine Liste aus
 * dem Deploy, und ein Einbruch dort ist eine Aenderung am Repo, kein Betriebszustand.
 */
export async function liveGatedCollapse(category: string, chunk: number, count: number): Promise<number | null> {
  if (!LIVE_GATED.has(category)) return null;
  const key = liveGatedCountKey(category, chunk);
  const lastGood = await cacheGet<number>(key);
  if (typeof lastGood === "number" && lastGood > 0 && count * COLLAPSE_FRACTION < lastGood) return lastGood;
  await cacheSet(key, count, LIVE_GATED_COUNT_TTL_S);
  return null;
}

/**
 * @param sMaxAgeS how long the EDGE may serve this body without re-asking. Shorten it for a chunk
 *   whose MEMBERSHIP is recomputed faster than a day — see the news case in the route. The ISR
 *   window alone cannot express that: it is route-segment config and therefore one value for all
 *   314 chunks, and nginx would in any case not ask the app again until this header lets it.
 *   `stale-while-revalidate` follows it rather than staying at a week, or the edge would keep
 *   serving the very list this parameter exists to retire. Since 29.08.2026 it sets the CLIENT
 *   window too (`max-age`), so it is now one number describing one truth: how long any cache in
 *   front of this route may hand out these bytes.
 */
export function sitemapResponse(body: string, lastmodIso: string, req: Request, sMaxAgeS = EDGE_TTL_S): Response {
  const etag = `W/"${createHash("sha1").update(body).digest("base64url")}"`;
  const headers: Record<string, string> = {
    "Content-Type": "application/xml; charset=utf-8",
    // `max-age` carries the SAME number as `s-maxage`, and it is not cosmetic — it was `max-age=0`
    // until 29.08.2026, for two reasons that both point the other way.
    //
    // 1. SAFETY. deploy/nginx.conf no longer ignores this header, so nginx now parses it. Its
    //    parser (ngx_http_upstream_process_cache_control) treats a ZERO age as "not cacheable" and
    //    only ever reads ONE of the two directives — and `s-maxage=` does not contain the
    //    substring `max-age=` (no hyphen), so which one it finds first is a property of that
    //    function, not of this string. With both numbers equal the question stops existing. With
    //    `max-age=0` still here, one wrong assumption about that precedence would have taken the
    //    sitemap edge cache out entirely and put all ~314 chunks back on the DB-heavy render for
    //    every crawler hit — the 2026-08-27 pool exhaustion, on purpose.
    // 2. TRUTH, and the only crawl-budget lever this route has left. `s-maxage` addresses SHARED
    //    caches; Googlebot is an end client and reads `max-age`. Telling it "stale on arrival"
    //    about a body our own edge will hand back byte-identical for the next hour or day is a
    //    claim we cannot honour: a client that took us at our word and revalidated would get that
    //    same aged body back. It also costs real transfer — of Googlebot's 874 sitemap requests in
    //    the week to 29.08., the 678 that answered 200 were 678 full bodies and not one was
    //    conditional (see the header comment).
    //
    // The risk this accepts is that Google may sit on a copy for up to the window after an
    // emergency sitemap fix. That risk already existed and is unchanged: the edge freezes the
    // bytes for exactly the same window regardless of what Google's own cache does.
    "Cache-Control": `public, max-age=${sMaxAgeS}, s-maxage=${sMaxAgeS}, stale-while-revalidate=${sMaxAgeS * 7}`,
    ETag: etag,
    "Last-Modified": new Date(lastmodIso).toUTCString(),
  };

  // If-None-Match may carry a list, and a client is allowed to echo the value with or without the
  // weak prefix. Compare on the opaque part so a well-behaved crawler is never made to re-download
  // a body it already has because of a `W/` mismatch.
  const opaque = (v: string) => v.trim().replace(/^W\//, "");
  const inm = req.headers.get("if-none-match");
  if (inm && inm.split(",").some((v) => opaque(v) === opaque(etag))) {
    // 304 carries the validators and the caching policy, and nothing else — a body here would
    // defeat the entire point.
    return new Response(null, { status: 304, headers });
  }
  return new Response(body, { headers });
}
