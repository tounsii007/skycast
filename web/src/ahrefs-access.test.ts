/**
 * RATCHET: Ahrefs may crawl this site, and no single edit may quietly take that back.
 *
 * Operator decision, 2026-08-30, in two steps: first the block was lifted (v1.24.6), then the
 * rate cap that replaced it was lifted too — "AhrefsBot nicht mehr sperren, an allen Stellen die
 * Sperrung beheben". This file pins the result, because a crawler block on this site is not one
 * switch but FIVE independent ones, and each of them alone is enough to keep the crawler out:
 *
 * NACHTRAG 03.09.2026: die ENTKAPPUNG wurde zurueckgenommen, die Entsperrung nicht. Ahrefs lief
 * vier Tage spaeter bei 44.389 Anfragen in 24 h gegen 4.138 von Googlebot und nahm 91,4 % der
 * Renderzeit beider Frontends. Es darf weiterhin die ganze Seite crawlen — nur nicht mehr
 * schneller als 10 r/min (`zone=ahrefs`). Was dieser Test seither festnagelt, ist beides:
 * NICHT gesperrt UND unter einem Deckel, der unter der gemessenen Last liegt. Ein Deckel
 * darueber waere keiner, und genau den empfiehlt der Kommentar bei $heavy_bot noch.
 *
 *   1. web/src/app/robots.ts            — the cooperative half the crawler reads
 *   2. nginx `location = /robots.txt`   — the copy that is actually SERVED (the edge answers it;
 *                                          the app route never reaches a crawler in production)
 *   3. nginx `map $http_user_agent $block_ua`  — the enforced 403
 *   4. nginx `geo $block_net`           — AS140577, the only thing that ever saw the Site Audit's
 *                                          renderer, which announces a bare `HeadlessChrome` UA
 *   5. nginx `map $http_user_agent $heavy_bot` — the throttle, which refuses with 429 instead of
 *                                          403 and is therefore the one nobody notices
 *
 * The history that makes this worth a test: an Ahrefs crawl on 2026-08-30 completed "successfully"
 * with 2 URLs fetched — both of them /robots.txt — 0 internal pages, and a health score of 100 %.
 * A green report about nothing. Whatever is asserted here is what makes that state impossible to
 * restore by accident.
 */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import robots from "./app/robots";

const NGINX = join(__dirname, "..", "..", "deploy", "nginx.conf");
const conf = (): string => readFileSync(NGINX, "utf8");

/** The two UA strings Ahrefs actually sends. Everything here is asserted against these. */
const UA = {
  bot: "Mozilla/5.0 (compatible; AhrefsBot/7.0; +http://ahrefs.com/robot/)",
  audit: "Mozilla/5.0 (compatible; AhrefsSiteAudit/6.1; +http://ahrefs.com/robot/site-audit)",
};

/** Body of an nginx `map`/`geo` block, by the variable it assigns. */
function block(name: string): string {
  const src = conf();
  const at = src.indexOf(name);
  expect(at, `no \`${name}\` in deploy/nginx.conf`).toBeGreaterThan(-1);
  const open = src.indexOf("{", at);
  const close = src.indexOf("\n  }", open);
  expect(close, `unterminated \`${name}\``).toBeGreaterThan(open);
  return src.slice(open + 1, close);
}

/**
 * `"~*regex" "value";` entries of a map, in SOURCE ORDER — the order nginx evaluates them in.
 *
 * The value may be UNQUOTED: $heavy_bot writes `"~*GPTBot" "gptbot";` while $block_ua writes
 * `"~*(GPTBot|…)" 1;`. Requiring quotes made this function return [] for $block_ua, which made
 * every "does not match Ahrefs" assertion below pass against a map it had never read. The
 * positive-control test above exists because that failure is invisible from the assertions.
 */
function entries(body: string): Array<{ pattern: string; value: string }> {
  return body
    .split("\n")
    .map((l) => l.trim().replace(/\s*#.*$/, ""))
    .filter((l) => l && !l.startsWith("#"))
    .map((l) => /^"(.+?)"\s+"?([^"';]*)"?;$/.exec(l))
    .filter((m): m is RegExpExecArray => m !== null)
    .map((m) => ({ pattern: m[1], value: m[2] }));
}

/** What a `map $http_user_agent` yields for one UA: the FIRST matching regex wins. */
function mapValue(body: string, ua: string): string {
  for (const e of entries(body)) {
    if (!e.pattern.startsWith("~*")) continue;
    if (new RegExp(e.pattern.slice(2), "i").test(ua)) return e.value;
  }
  const dflt = /^\s*default\s+"?(.*?)"?;/m.exec(body);
  return dflt ? dflt[1] : "";
}

/**
 * Alle Agenten, die app/robots.ts mit `Disallow: /` belegt — ueber ALLE Gruppen hinweg.
 *
 * Gruppenweise zu lesen waere die Falle: die Datei hat inzwischen vier Disallow-Gruppen
 * (AI_CRAWLERS, BLOCKED_SEO_CRAWLERS, BLOCKED_FORMERLY_THROTTLED und was noch kommt), und ein
 * Test, der nur die erste prueft, ist gruen, waehrend der Agent in der dritten steht — oder
 * umgekehrt behauptet "nicht gesperrt", weil er in der Gruppe nachgesehen hat, in der er nie war.
 */
function blockedInAppRobots(): string[] {
  const rules = robots().rules;
  const list = Array.isArray(rules) ? rules : [rules];
  return list
    .filter((r) => (Array.isArray(r.disallow) ? r.disallow.includes("/") : r.disallow === "/"))
    .flatMap((r) => (Array.isArray(r.userAgent) ? r.userAgent : r.userAgent ? [r.userAgent] : []));
}

// POSITIVE CONTROLS. Every assertion below is of the form "this map does NOT match Ahrefs", and
// a parser that silently matched NOTHING would pass all of them — the maps would look wide open
// while the config had not changed at all. These two pin the parser to agents whose answers are
// known and are meant to stay that way, so a vacuous pass fails here first.
describe("the nginx map parser sees real entries (guard against a vacuous suite)", () => {
  // Der Kanarienvogel war bis zum 02.09.2026 GPTBot. Er taugt nicht mehr: OpenAI, Anthropic,
  // Amazon, Perplexity und Applebot wurden an dem Tag aus $block_ua herausgenommen und werden
  // seither begrenzt statt gesperrt. Bytespider steht an seiner Stelle — ein Agent, den niemand
  // aufzusperren vorhat, und damit ein Kontrollwert, der stabil bleibt.
  it("still reads Bytespider as blocked and a stranger bot as throttled", () => {
    const byte = "Mozilla/5.0 (Linux; Android 8.0) AppleWebKit/537.36 (compatible; Bytespider; spider-feedback@bytedance.com)";
    expect(mapValue(block("map $http_user_agent $block_ua"), byte), "parser matched nothing").toBe("1");
    expect(mapValue(block("map $http_user_agent $heavy_bot"), "Mozilla/5.0 (compatible; SomeStrangerBot/1.0)"))
      .toBe("generic");
  });

  // 07.09.2026: Die Aufsperrung vom 02.09. ist fuer die INDEX-Agenten zurueckgenommen, fuer die
  // SUCH-Agenten derselben Anbieter nicht. Dieser Test haelt genau diese Trennung fest, denn sie
  // haengt allein an der Schreibweise der Tokens in $block_ua: ein `~*Claude` statt `~*ClaudeBot`
  // kehrt sie still um, und im Log sieht man den Unterschied erst Tage spaeter.
  it("die Index-/Trainings-Agenten sind gesperrt", () => {
    const blockUa = block("map $http_user_agent $block_ua");
    const gesperrt = [
      "Mozilla/5.0 (compatible; GPTBot/1.2; +https://openai.com/gptbot)",
      "Mozilla/5.0 (compatible; ClaudeBot/1.0; +claudebot@anthropic.com)",
      "Mozilla/5.0 (compatible; anthropic-ai/1.0)",
      "Mozilla/5.0 (compatible; Claude-Web/1.0)",
      "Mozilla/5.0 (compatible; Amazonbot/0.1; +https://developer.amazon.com/support/amazonbot)",
      "Mozilla/5.0 (compatible; AhrefsBot/7.0; +http://ahrefs.com/robot/)",
      // PerplexityBot und ExaSearchBot standen hier bis zum 19.09.2026, waren dann bis zum
      // 07.10.2026 freigegeben und sind seither WIEDER gesperrt — zusammen mit allen anderen
      // vormals gedrosselten. Sie stehen jetzt im Test darunter, der auch die zwei robots.txt-
      // Kopien mitprueft; hier bleibt die Liste bei den Agenten, die seit dem 07.09. durchgehend
      // auf 403 stehen, damit der Unterschied zwischen "immer gesperrt" und "wieder gesperrt"
      // ablesbar bleibt.
    ];
    for (const ua of gesperrt) expect(mapValue(blockUa, ua), `${ua} muesste 403 bekommen`).toBe("1");
  });

  // 19.09.2026, Betreiberentscheidung: PerplexityBot und ExaSearchBot sind SUCH-/Antwort-Agenten
  // und wieder frei. Der Test stand hier vorher andersherum und hielt ihre Sperre fest — er bleibt
  // stehen, weil die Freigabe genauso ZWEI Haelften hat wie die Sperre: die Disallow-Zeile, die
  // der Crawler liest, und die 403 in $block_ua, die ihn auch dann aussperrt, wenn er sie nicht
  // liest. Faellt nur eine weg, laeuft er entweder ewig gegen eine 403 an oder er bleibt nach
  // einer entfernten 403 noch bis zu 24 Stunden (max-age=86400) weg.
  //
  // Und eine dritte Haelfte, die es bei der Sperre nicht gab: frei heisst nicht unbegrenzt. Beide
  // tragen einen Drossel-Schluessel, sonst faellt ExaSearchBot ueber den Auffang-Ausdruck
  // ("~*bot") in den geteilten `generic`-Eimer — mit 20.407 Seiten an einem Tag haette er ihn fuer
  // jeden anderen Crawler leergetrunken.
  // 07.10.2026, Betreiberentscheidung: "alle gedrosselten Bots sperren". Dieser Test stand hier
  // zweimal in der Gegenrichtung — bis zum 19.09. hielt er die SPERRE von PerplexityBot und
  // ExaSearchBot fest, danach ihre FREIGABE, jetzt wieder die Sperre. Er bleibt in jeder Richtung
  // derselbe Test, weil beide Richtungen dieselben drei Haelften haben: die Disallow-Zeile, die
  // der Crawler LIEST (zwei Kopien, Edge und App), und die 403, die auch gegen den wirkt, der sie
  // nicht liest.
  //
  // Die Grundlage, damit die Zahl nicht verlorengeht: im Fenster 04.-07.10.2026 gingen 43.933 der
  // 139.514 an Bots ausgelieferten Seiten an die GEDROSSELTEN, mit OAI-SearchBot (18.012) und
  // Claude-SearchBot (15.398) auf Platz 2 und 3 der gesamten Liste — vor Googlebot (5.618,
  // ASN-verifiziert). 30 r/min je Anbieter sind 43.200 Seiten am Tag; das ist keine Bremse.
  it("die vormals gedrosselten Agenten sind gesperrt — in beiden robots.txt-Kopien und im 403", () => {
    const src = conf();
    const at = src.indexOf("location = /robots.txt");
    const open = src.indexOf("return 200 '", at) + "return 200 '".length;
    const edge = src.slice(open, src.indexOf("';", open));
    const blockUa = block("map $http_user_agent $block_ua");

    const GESPERRT: Array<[string, string]> = [
      ["PerplexityBot", "Mozilla/5.0 (compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)"],
      ["ExaSearchBot", "Mozilla/5.0 (compatible; ExaSearchBot/1.0; +https://crawler.exa.ai/)"],
      ["OAI-SearchBot", "Mozilla/5.0 (compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot)"],
      ["ChatGPT-User", "Mozilla/5.0 (compatible; ChatGPT-User/1.0; +https://openai.com/bot)"],
      ["Claude-SearchBot", "Mozilla/5.0 (compatible; Claude-SearchBot/1.0; +claudebot@anthropic.com)"],
      ["Claude-User", "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Claude-User/1.0; +claude-user@anthropic.com)"],
      ["Applebot", "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15 (Applebot/0.1; +http://www.apple.com/go/applebot)"],
      ["AzureAI-SearchBot", "Mozilla/5.0 (compatible; AzureAI-SearchBot/1.0)"],
      ["Sogou", "Sogou web spider/4.0(+http://www.sogou.com/docs/help/webmasters.htm#07)"],
      ["YisouSpider", "Mozilla/5.0 (Linux; U; Android 9; zh-CN) YisouSpider/5.0 Mobile Safari/537.36"],
      ["Cotoyogi", "Mozilla/5.0 (compatible; Cotoyogi/4.0; +https://ds.rois.ac.jp/center8/crawler/)"],
      ["YouBot", "Mozilla/5.0 (compatible; YouBot/1.0; +http://www.you.com/youbot)"],
      ["YandexAccessibilityBot", "Mozilla/5.0 (compatible; YandexAccessibilityBot/3.0; +http://yandex.com/bots)"],
      ["Barkrowler", "Mozilla/5.0 (compatible; Barkrowler/0.9; +https://babbar.tech/crawler)"],
    ];
    for (const [token, ua] of GESPERRT) {
      expect(mapValue(blockUa, ua), `${token} muesste 403 bekommen`).toBe("1");
      expect(edge, `${token} fehlt in der ausgelieferten robots.txt`).toMatch(
        new RegExp(`^User-agent:\\s*${token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$`, "m"),
      );
      expect(blockedInAppRobots(), `${token} fehlt in app/robots.ts`).toContain(token);
    }
  });

  // DIE VIER AUSNAHMEN, und das ist der Teil dieses Tests, der am meisten wert ist: die Sperre vom
  // 07.10. war ausdruecklich "alle AUSSER diesen vier", und jede davon ist beim naechsten Edit mit
  // einem zu kurzen Token mitzusperren — `~*Ahrefs` nimmt den Site Audit mit, `~*Face` die
  // Link-Vorschau. Beides sieht im Log aus wie ein Werkzeug, das von selbst aufhoert.
  it("die vier Ausnahmen sind NICHT gesperrt — eigene Audits und die Link-Vorschau", () => {
    const src = conf();
    const open = src.indexOf("return 200 '", src.indexOf("location = /robots.txt")) + "return 200 '".length;
    const edge = src.slice(open, src.indexOf("';", open));
    const blockUa = block("map $http_user_agent $block_ua");

    const OFFEN: Array<[string, string, string]> = [
      // Mit diesen beiden wird DIESE Seite gemessen. Gesperrt liefern sie einen Bericht ueber
      // nichts — Ahrefs am 30.08.2026: 2 URLs, beide /robots.txt, Health-Score 100 %.
      ["AhrefsSiteAudit", "Mozilla/5.0 (compatible; AhrefsSiteAudit/6.1; +http://ahrefs.com/robot/site-audit)", "Audit dieser Seite"],
      ["SERanking", "Mozilla/5.0 (compatible; SERanking/1.0; +https://seranking.com/bot.html)", "Ranking-Messung dieser Seite"],
      // Die beiden grasen nichts ab, sie bauen die Vorschaukarte geteilter Links.
      ["facebookexternalhit", "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)", "Link-Vorschau"],
      ["Facebot", "Facebot/1.0", "Link-Vorschau"],
    ];
    for (const [token, ua, warum] of OFFEN) {
      expect(mapValue(blockUa, ua), `${token} ist gesperrt, darf aber nicht — ${warum}`).not.toBe("1");
      expect(edge, `${token} steht in der ausgelieferten robots.txt — ${warum}`).not.toMatch(
        new RegExp(`^User-agent:\\s*${token}\\s*$`, "m"),
      );
      expect(blockedInAppRobots(), `${token} steht in app/robots.ts — ${warum}`).not.toContain(token);
    }
  });

  // Perplexity-User ist bewusst NICHT mitgesperrt: er kam im Messfenster 04.-07.10.2026 nicht ein
  // einziges Mal vor und stand damit nicht zur Entscheidung. Der Test haelt fest, dass das Token
  // in $block_ua der PRODUKTNAME `PerplexityBot` ist und nicht `~*Perplexity` — sonst waere die
  // Geschwister-Trennung still weg, wie sie es bei Claude-SearchBot ueber die Kontaktadresse
  // schon einmal fast war.
  it("Perplexity-User bleibt offen, obwohl PerplexityBot gesperrt ist", () => {
    const blockUa = block("map $http_user_agent $block_ua");
    const ua = "Mozilla/5.0 (compatible; Perplexity-User/1.0; +https://perplexity.ai/perplexity-user)";
    expect(mapValue(blockUa, ua), "Perplexity-User mitgesperrt — das Token ist zu kurz").not.toBe("1");
    expect(mapValue(blockUa, "Mozilla/5.0 (compatible; PerplexityBot/1.0)"), "PerplexityBot nicht gesperrt").toBe("1");
  });

  it("Amzn-SearchBot ist seit 22.09.2026 gesperrt — die Ausnahme wurde gemessen widerlegt", () => {
    // Er stand bis hierher eine Zeile ueber diesem Test in der Liste der offenen SUCH-Agenten,
    // mit der Begruendung "sie schicken Besucher". Die Lastmessung vom 21.09.2026 hat die
    // Begruendung fuer diesen einen Agenten widerlegt: 24.023 ausgelieferte Seiten am Tag bei
    // exakt 1.075 Anfragen je Stunde rund um die Uhr (also kein Tagesgang, kein Nutzerverhalten),
    // 595 Minuten Backend-Renderzeit, 8.870 Abrufe auf /og/city — und keine messbaren Besucher.
    // Die anderen vier Such-Agenten bleiben offen; dieser Test ist die Grenze dazwischen.
    const ua = "Mozilla/5.0 (compatible; Amzn-SearchBot/0.1)";
    expect(mapValue(block("map $http_user_agent $block_ua"), ua), "Amzn-SearchBot nicht gesperrt").toBe("1");
    // Und die kooperative Haelfte gehoert dazu — sonst crawlt er weiter und sammelt nur 403.
    const src = conf();
    const open = src.indexOf("return 200 '", src.indexOf("location = /robots.txt")) + "return 200 '".length;
    const edge = src.slice(open, src.indexOf("';", open));
    expect(edge, "Amzn-SearchBot fehlt in der ausgelieferten robots.txt").toMatch(
      /^User-agent:\s*Amzn-SearchBot\s*$/m,
    );
  });

  it("die Alibaba-Bloecke der Mac-Chrome/145-Flotte stehen auf 403, nicht nur in der Drossel", () => {
    // 22.09.2026: 252.627 Anfragen von 20.307 IPs an einem Tag = 33 % der gesamten Backend-
    // Renderzeit, dazu 2.577 x 502 (die Ausfallminuten vom 21.09.) und 29.769 gefaelschte
    // /api/vitals. 86,9 % kamen aus AS45102 Alibaba SG, und zwar aus diesen zwei /20.
    //
    // WARUM 403 UND NICHT DROSSEL, als Test und nicht als Kommentar: 47.82.x lag bereits im
    // 6-r/m-Eimer von $cloud_crawler_net und sammelte 67.762 x 429 — trotzdem kamen 142.409
    // Antworten mit 200 durch. Wer diese Zeilen spaeter in die Drossel zurueckschiebt, weil sie
    // "dort besser passen", stellt genau den gemessenen Zustand wieder her.
    const net = block("geo $block_net");
    for (const cidr of ["43.119.96.0/20", "47.82.192.0/20"]) {
      expect(net, `${cidr} fehlt in $block_net`).toContain(cidr);
    }
    // Und die Auffanglinie fuer den Fall, dass die Flotte innerhalb von Alibaba SG umzieht:
    // 43.119.0.0/16 stand in KEINER Liste, das war das Leck, durch das sie ungebremst lief.
    expect(block("geo $cloud_crawler_net"), "43.119.0.0/16 fehlt in der Alibaba-Drossel")
      .toContain("43.119.0.0/16");
  });

  it("AionBot ist gesperrt — UA-Token UND das eine /24, aus dem er kommt", () => {
    // 3.762 Anfragen und 3.478 ausgelieferte Seiten am 21.09.2026, alles aus 161.153.113.0/24,
    // gleichmaessig ueber 24 Stunden, quer durch fremde Sprachpraefixe. Beide Haelften, weil der
    // Bot mit einem einzigen Netz auskommt: faellt das Token weg, haelt das Netz — und umgekehrt.
    const ua = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) "
      + "Chrome/126.0.0.0 Safari/537.36 (compatible; AionBot/1.0)";
    expect(mapValue(block("map $http_user_agent $block_ua"), ua), "AionBot nicht gesperrt").toBe("1");
    expect(block("geo $block_net"), "AionBots /24 fehlt in $block_net").toContain("161.153.113.0/24");
  });

  // Applebot: nicht gesperrt, und seine Grenze ist die eigene Zone, nicht $heavy_bot.
  it("YandexBot ist wieder frei — die Seite ist bei Yandex Webmaster angemeldet", () => {
    // Am 07.09.2026 fuer wenige Stunden gesperrt, dann zurueckgenommen: der Betreiber verbindet
    // die Seite mit Yandex Webmaster. Ein Suchindex, der nicht crawlen darf, fuellt dort nichts.
    const ua = "Mozilla/5.0 (compatible; YandexBot/3.0; +http://yandex.com/bots)";
    expect(mapValue(block("map $http_user_agent $block_ua"), ua), "YandexBot darf nicht gesperrt sein")
      .not.toBe("1");
    // Und seit 07.09.2026 auch nicht mehr gedrosselt: er stand bis dahin im geteilten
    // `seo-ai`-Eimer, gemessen 16x200 + 24x429 bei 40 parallelen Anfragen. Ein Einzelabruf
    // verriet davon nichts — genau deshalb prueft dieser Test den SCHLUESSEL und nicht den
    // Statuscode.
    expect(mapValue(block("map $http_user_agent $heavy_bot"), ua), "Yandex noch gedrosselt")
      .toBe("");
  });

  it("der Yandex-Eigentumsnachweis wird am Edge ausgeliefert", () => {
    // Ohne exact-match location beantwortet die App den Pfad mit einer noindex-Seite und 200 —
    // ein Soft-404, den Yandex als falsche Datei liest, nicht als fehlende.
    const src = conf();
    expect(src, "keine location fuer die Pruefdatei").toMatch(
      /location = \/yandex_65a74b0b65364c08\.html \{/,
    );
    expect(src, "der Pruefstring fehlt in der Antwort").toContain("Verification: 65a74b0b65364c08");
  });

  it("die Seznam-Eigentumsnachweise werden am Edge ausgeliefert", () => {
    // Seznam gibt bei jedem Aufruf einen neuen Token aus; beide ausgegebenen liegen bereit,
    // damit die Pruefung nicht davon abhaengt, welche Sitzung der Betreiber bestaetigt.
    const src = conf();
    for (const key of ["NlT4DKPwU9HqeR9TNptwf4dMBbotMvkt", "q0rtfTCk9Kk0Yr07WBNw9hoRvo3ihEpf"]) {
      expect(src, `keine location fuer ${key}`).toContain(`location = /seznam-wmt-${key}.txt`);
    }
  });

  it("SeznamBot ist weder gesperrt noch gedrosselt", () => {
    // Tschechiens eigener Suchindex, dieselbe Kategorie wie Bravebot und Qwantbot — seit dem
    // 07.09.2026 ist die Seite dort verifiziert und die Sitemap eingereicht.
    //
    // DER LEERE SCHLUESSEL IST DER PUNKT, nicht die fehlende Sperre. "SeznamBot" enthaelt "bot"
    // und faellt ohne eigene Zeile in den generischen 2-r/s-Eimer, den sich jeder fremde Crawler
    // teilt. Das sieht im Log wie Normalbetrieb aus, weil eine Drossel 429 antwortet und nicht
    // 403 — genau daran ist es bei Qwantbot und bei Applebot schon zweimal aufgefallen.
    const ua = "Mozilla/5.0 (compatible; SeznamBot/4.0; +http://napoveda.seznam.cz/en/seznambot-intro/)";
    expect(mapValue(block("map $http_user_agent $block_ua"), ua), "SeznamBot darf nicht gesperrt sein")
      .not.toBe("1");
    expect(mapValue(block("map $http_user_agent $heavy_bot"), ua), "SeznamBot im generischen Eimer")
      .toBe("");
  });

  // 07.10.2026 GEDREHT: Applebot ist gesperrt, nicht mehr gedeckelt. Der Test stand vorher
  // andersherum ("ist offen, aber auf 5 r/min gedeckelt") und hat dabei EINE Sache richtig
  // gehalten, die fuenf Kommentare in nginx.conf falsch behaupteten: die Zone stand auf 5 r/min,
  // nicht auf 15. Deshalb bleibt die Ratenpruefung unten stehen, obwohl die Zone jetzt untaetig
  // ist — sie ist der einzige Ort, an dem die echte Zahl gegen eine Behauptung gehalten wird, und
  // sie wird beim Aufsperren sofort wieder scharf.
  it("Applebot ist gesperrt — und seine Zone bleibt unter der Entscheidung vom 07.09.", () => {
    const blockUa = block("map $http_user_agent $block_ua");
    const apple = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/13.1.1 Safari/605.1.15 (Applebot/0.1; +http://www.apple.com/go/applebot)";
    // 223.770 Anfragen im Fenster 04.-07.10.2026 fuer 4.085 ausgelieferte Seiten: 90,9 % liefen
    // schon in die 429. Die Tuer ersetzt eine Bremse, die faktisch zu war.
    expect(mapValue(blockUa, apple), "Applebot nicht gesperrt").toBe("1");
    // Applebot-Extended, Apples TRAININGS-Agent, war und bleibt gesperrt — und zwar ueber seine
    // EIGENE Zeile oberhalb. Dass `~*Applebot` ihn jetzt ohnehin mittraeft, darf diese Zeile nicht
    // entbehrlich machen: beim naechsten Aufsperren des Suchcrawlers entscheidet sie allein.
    const extended = "Mozilla/5.0 (Applebot-Extended/0.1; +http://www.apple.com/go/applebot)";
    expect(mapValue(blockUa, extended), "Applebot-Extended nicht gesperrt").toBe("1");
    // Die Verdrahtung der Zone bleibt bestehen (sie ist nur untaetig, weil $block_ua vor jedem
    // limit_req feuert) — geloescht faellt Applebot beim Aufsperren in den generischen 2-r/s-Eimer.
    expect(mapValue(block("map $http_user_agent $applebot_key"), apple)).toBe("applebot");

    // DIE ZAHL IST DER PUNKT. 15 r/min liessen ihn am 05.-07.09. trotz 66 % Drosselung noch
    // 46.590 Seiten holen — mehr als Googlebot (5.688). Ein Deckel oberhalb des Appetits ist
    // keiner, deshalb prueft dieser Test die Rate und nicht die Verdrahtung.
    const zone = /limit_req_zone \$applebot_key zone=applebot:\d+m rate=(\d+)r\/(s|m);/.exec(conf());
    expect(zone, "zone=applebot fehlt").not.toBeNull();
    const proTag = zone![2] === "s" ? Number(zone![1]) * 86400 : Number(zone![1]) * 60 * 24;
    expect(proTag, `Deckel ${proTag}/Tag liegt ueber der Entscheidung vom 07.09.`).toBeLessThanOrEqual(7200);

    // Applebot-Extended ist Apples TRAINING-Agent und bleibt gesperrt — der Name traegt denselben
    // Wortstamm, die Entscheidung ist die entgegengesetzte.
    const ext = "Mozilla/5.0 (compatible; Applebot-Extended/0.1; +http://www.apple.com/go/applebot)";
    expect(mapValue(blockUa, ext), "Applebot-Extended bleibt gesperrt").toBe("1");
  });
});

describe("Ahrefs: die erzwungene Haelfte (nginx 403)", () => {
  it("AhrefsBot bekommt 403, AhrefsSiteAudit nicht", () => {
    const body = block("map $http_user_agent $block_ua");
    // Seit 07.09.2026 getrennt: der BACKLINK-Crawler kostet und bringt nichts (16.897 Seiten in
    // drei Tagen), das SITE AUDIT ist das Werkzeug, mit dem diese Seite geprueft wird. Ein 403 auf
    // den Audit-Agenten liefert einen Bericht ueber 2 URLs mit Health-Score 100 % — gruen ueber
    // nichts. Die zwei Tokens trennen das, und nur weil "AhrefsBot" nicht in "AhrefsSiteAudit"
    // steckt: ein `~*Ahrefs` an dieser Stelle wuerde beide sperren.
    expect(mapValue(body, UA.bot), "AhrefsBot muesste 403 bekommen").toBe("1");
    expect(mapValue(body, UA.audit), "AhrefsSiteAudit would get a 403").toBe("0");
  });

  it("$block_net carries neither of Ahrefs' own AS140577 prefixes", () => {
    // These are UNCOMMENTED-only assertions on purpose: the prefixes stay DOCUMENTED in a comment
    // so a future re-block knows where to put them back, and a comment must not fail this test.
    const live = block("geo $block_net")
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith("#"));
    expect(live.join("\n"), "the Site Audit renderer comes from these ranges as bare HeadlessChrome")
      .not.toMatch(/202\.8\.40\.0\/22|168\.100\.128\.0\/19/);
  });
});

describe("Ahrefs: die kooperative Haelfte (robots.txt, beide Kopien)", () => {
  const disallowedAgents = (body: string): Set<string> => {
    // Agents whose group ends in `Disallow: /`. Groups are separated by blank lines.
    const out = new Set<string>();
    for (const group of body.split(/\n\s*\n/)) {
      if (!/^Disallow:\s*\/\s*$/m.test(group)) continue;
      for (const m of group.matchAll(/^User-agent:\s*(.+?)\s*$/gim)) out.add(m[1]);
    }
    return out;
  };

  it("die AUSGELIEFERTE Kopie (nginx) sperrt nur den Backlink-Crawler aus", () => {
    const src = conf();
    const at = src.indexOf("location = /robots.txt");
    const open = src.indexOf("return 200 '", at) + "return 200 '".length;
    const body = src.slice(open, src.indexOf("';", open));
    const blocked = disallowedAgents(body);
    expect([...blocked].filter((a) => /ahrefs/i.test(a))).toEqual(["AhrefsBot"]);
  });

  it("die App-Route sagt dasselbe", () => {
    const rules = robots().rules;
    const list = Array.isArray(rules) ? rules : [rules];
    const blocked = list
      .filter((r) => (Array.isArray(r.disallow) ? r.disallow.includes("/") : r.disallow === "/"))
      .flatMap((r) => (Array.isArray(r.userAgent) ? r.userAgent : r.userAgent ? [r.userAgent] : []));
    expect(blocked.filter((a) => /ahrefs/i.test(a))).toEqual(["AhrefsBot"]);
  });
});

describe("Ahrefs: the throttle (the half that refuses with 429, not 403)", () => {
  const heavy = () => block("map $http_user_agent $heavy_bot");

  it("neither agent lands in einem GETEILTEN Eimer", () => {
    // Der leere Schluessel haelt beide aus `aibots` heraus — dem 2-r/s-Eimer, den sich zehn
    // fremde Crawler teilen. Ihre Grenze ist seit 03.09.2026 die EIGENE Zone `ahrefs`, nicht
    // dieser hier. Das ist der Unterschied zwischen "gedeckelt" und "verdraengt".
    expect(mapValue(heavy(), UA.bot), "AhrefsBot im geteilten aibots-Eimer").toBe("");
    expect(mapValue(heavy(), UA.audit), "AhrefsSiteAudit im geteilten aibots-Eimer").toBe("");
  });

  it("beide tragen den ahrefs-Schluessel und die Zone deckelt unter ihrem gemessenen Volumen", () => {
    // Am 30.08.2026 wurde Ahrefs entsperrt UND entkappt. Vier Tage spaeter, ueber 24 h gemessen:
    // 44.389 Anfragen (1.850/h) gegen 4.138 von Googlebot, und 91,4 % der gesamten Renderzeit.
    // Betreiberentscheidung 03.09.: deckeln, nicht sperren.
    const key = block("map $http_user_agent $ahrefs_key");
    expect(mapValue(key, UA.bot)).toBe("ahrefs");
    expect(mapValue(key, UA.audit)).toBe("ahrefs");

    // DIE ZAHL IST DER PUNKT, nicht die Existenz der Zone. Der Kommentar bei $heavy_bot empfiehlt
    // fuer diesen Fall den 2-r/s-Eimer `aibots` — das waeren 7.200 Anfragen/Stunde, also das
    // Zwei- bis Vierfache dessen, was gebremst werden soll. Eine Bremse ueber der Last ist keine.
    // Deshalb prueft dieser Test die Rate und nicht nur die Verdrahtung.
    const zone = /limit_req_zone \$ahrefs_key zone=ahrefs:\d+m rate=(\d+)r\/(s|m);/.exec(conf());
    expect(zone, "zone=ahrefs fehlt").not.toBeNull();
    const perHour = zone![2] === "s" ? Number(zone![1]) * 3600 : Number(zone![1]) * 60;
    expect(perHour, `Deckel ${perHour}/h liegt ueber der gemessenen Last`).toBeLessThan(1850);

    // Und sie muss an BEIDEN Content-Locations haengen, sonst deckelt sie die Haelfte der Seiten.
    expect((conf().match(/limit_req zone=ahrefs burst=\d+ nodelay;/g) ?? []).length).toBe(2);
  });

  it("both entries still EXIST — deleting them is not the same as emptying them", () => {
    // This is the trap the empty values exist to avoid, and it is why the assertion above is not
    // enough on its own: with the lines gone, "AhrefsBot" matches the catch-all on the bare
    // substring "bot" and lands in the shared 2 r/s `generic` bucket, while "AhrefsSiteAudit"
    // carries no bot token and escapes the map entirely. Two agents of one vendor in opposite
    // regimes, decided by spelling. (The test above would catch the first case and NOT the second.)
    const list = entries(heavy());
    const audit = list.findIndex((e) => e.pattern === "~*AhrefsSiteAudit");
    const bot = list.findIndex((e) => e.pattern === "~*AhrefsBot");
    expect(audit, "no ~*AhrefsSiteAudit entry").toBeGreaterThan(-1);
    expect(bot, "no ~*AhrefsBot entry").toBeGreaterThan(-1);

    // …and both must stay ABOVE the catch-all, since nginx takes the first matching regex.
    const catchAll = list.findIndex((e) => e.pattern.includes("crawler|spider"));
    expect(catchAll, "no catch-all entry").toBeGreaterThan(-1);
    expect(audit).toBeLessThan(catchAll);
    expect(bot).toBeLessThan(catchAll);
  });
});
