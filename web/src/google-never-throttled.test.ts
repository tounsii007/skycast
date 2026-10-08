/**
 * RATSCHE: Google wird an dieser Seite NIE gesperrt und NIE gedrosselt.
 *
 * Stehende Betreiberentscheidung vom 02.09.2026: "Google Bots und adsense bots von google sollten
 * nie eine Sperre bekommen. bitte immer die google bots bedienen."
 *
 * Das ist keine einzelne Zeile, sondern eine Eigenschaft, die aus mehreren unabhängigen Toren
 * zugleich folgen muss. Jedes davon reicht allein, um Google zu bremsen, und ein 429 ist dabei
 * die Variante, die niemand bemerkt — es ist keine Absage, es ist ein Bericht voller Fehler.
 * Diese Datei prüft alle Tore gemeinsam:
 *
 *   1. `map $http_user_agent $block_ua`   — der erzwungene 403
 *   2. `map $http_user_agent $heavy_bot`  — hält Google mit dem LEEREN Schlüssel aus `aibots`,
 *                                            `aiopen` und `applebot` heraus (nginx verrechnet eine
 *                                            Anfrage ohne Schlüssel gar nicht erst)
 *   3. `map $google_verified $perip_key`  — die beiden allgemeinen Bremsen `edge` und `wv_html`
 *   4. `map "$google_verified:$longbot"`  — der Dauer-Crawler-Deckel
 *   5. robots.txt, beide Fassungen        — die kooperative Hälfte
 *
 * WARUM DIE NETZLISTE UND NICHT DER USER-AGENT: am 21.08.2026 trugen 1.833 von 9.972
 * "Googlebot"-Anfragen eine gefälschte Kennung, 1.650 davon von einer einzigen Adresse. Eine
 * Ausnahme, die am User-Agent hängt, ist an jeden vergeben, der ihn abschreibt. Deshalb steht sie
 * für die per-IP-Zonen an `$google_verified` — Googles eigenen veröffentlichten Bereichen.
 */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import robots from "./app/robots";

const CONF = readFileSync(join(__dirname, "..", "..", "deploy", "nginx.conf"), "utf8");

/** Der Rumpf eines `map`/`geo`-Blocks, an seiner Signatur aufgesucht und über die Klammern gezählt. */
function block(signature: string): string {
  const at = CONF.indexOf(signature);
  expect(at, `${signature} fehlt in nginx.conf`).toBeGreaterThan(-1);
  const open = CONF.indexOf("{", at);
  let depth = 0;
  for (let i = open; i < CONF.length; i++) {
    if (CONF[i] === "{") depth++;
    else if (CONF[i] === "}" && --depth === 0) return CONF.slice(open + 1, i);
  }
  throw new Error(`${signature}: Klammer nicht geschlossen`);
}

function entries(body: string): Array<{ pattern: string; value: string }> {
  return body
    .split("\n")
    .map((l) => l.trim().replace(/\s*#.*$/, ""))
    .filter((l) => l && !l.startsWith("#"))
    .map((l) => /^"(.+?)"\s+"?([^"';]*)"?;$/.exec(l))
    .filter((m): m is RegExpExecArray => m !== null)
    .map((m) => ({ pattern: m[1], value: m[2] }));
}

/** Was ein `map` für einen User-Agent liefert: der ERSTE passende Ausdruck gewinnt. */
function mapValue(body: string, ua: string): string {
  for (const e of entries(body)) {
    if (!e.pattern.startsWith("~*")) continue;
    if (new RegExp(e.pattern.slice(2), "i").test(ua)) return e.value;
  }
  const dflt = /^\s*default\s+"?(.*?)"?;/m.exec(body);
  return dflt ? dflt[1] : "";
}

// Die Agenten, die diese Seite tatsächlich besuchen, plus die Ads-Familie, um die es dem Betreiber
// ausdrücklich ging. `Mediapartners-Google` ist der AdSense-Crawler — ohne ihn liefert Google auf
// diesen Seiten keine passenden Anzeigen aus, ein Block dort kostet unmittelbar Geld.
const GOOGLE_AGENTS = [
  "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/W.X.Y.Z Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  "Googlebot-Image/1.0",
  "Googlebot-News",
  "Googlebot-Video/1.0",
  "Mozilla/5.0 (compatible; Google-InspectionTool/1.0)",
  "Mozilla/5.0 (compatible; GoogleOther)",
  "Mozilla/5.0 (compatible; Storebot-Google/1.0)",
  "AdsBot-Google (+http://www.google.com/adsbot.html)",
  "Mozilla/5.0 (Linux; Android 5.0; SM-G920A) AppleWebKit (KHTML, like Gecko) Chrome Mobile Safari (compatible; AdsBot-Google-Mobile; +http://www.google.com/mobile/adsbot.html)",
  "Mediapartners-Google",
  "Mozilla/5.0 (compatible; Mediapartners-Google/2.1; +http://www.google.com/bot.html)",
  "Google-Display-Ads-Bot",
  "Mozilla/5.0 (compatible; Google-Safety)",
  "APIs-Google (+https://developers.google.com/webmasters/APIs-Google.html)",
  "FeedFetcher-Google; (+http://www.google.com/feedfetcher.html)",
  "Mozilla/5.0 (compatible; Google-Extended)",
  "Google-CloudVertexBot",
];

describe("Google wird nie gesperrt", () => {
  it("keine einzige Google-Kennung steht in $block_ua", () => {
    const body = block("map $http_user_agent $block_ua");
    for (const ua of GOOGLE_AGENTS) {
      expect(mapValue(body, ua), `${ua} bekäme 403`).not.toBe("1");
    }
  });

  it("keine Google-Kennung gilt als Scanner", () => {
    const body = block("map $http_user_agent $scanner_ua");
    for (const ua of GOOGLE_AGENTS) {
      expect(mapValue(body, ua), `${ua} gälte als Scanner`).not.toBe("1");
    }
  });
});

describe("Google wird nie gedrosselt", () => {
  it("$heavy_bot gibt jeder Google-Kennung den leeren Schlüssel", () => {
    // Der leere Schlüssel ist der Kern: nginx verrechnet eine Anfrage, deren limit_req-Schlüssel
    // leer ist, überhaupt nicht. Damit sind `aibots` (2 r/s) und `aiopen` (30 r/min) in einem
    // Zug erledigt — `aiopen` leitet seinen Schlüssel aus $heavy_bot ab.
    const body = block("map $http_user_agent $heavy_bot");
    for (const ua of GOOGLE_AGENTS) {
      expect(mapValue(body, ua), `${ua} landete in einer Bot-Zone`).toBe("");
    }
  });

  it("$aiopen_key leitet sich aus $heavy_bot ab — sonst greift der leere Schlüssel oben nicht", () => {
    expect(CONF).toContain("map $heavy_bot $aiopen_key");
    expect(block("map $heavy_bot $aiopen_key")).toMatch(/default\s+""/);
  });

  it("keine Google-Kennung landet in der Applebot-Zone", () => {
    const body = block("map $http_user_agent $applebot_key");
    for (const ua of GOOGLE_AGENTS) {
      expect(mapValue(body, ua)).toBe("");
    }
  });

  it("die beiden allgemeinen per-IP-Bremsen keyen auf $perip_key, nicht auf die Adresse", () => {
    // `edge` und `wv_html` galten bis zum 02.09.2026 für JEDEN. Sie haben Google nie getroffen
    // (0,07 r/s gegen 30 bzw. 60), aber "hat noch nie gebunden" ist keine Zusicherung.
    expect(CONF).toMatch(/limit_req_zone \$perip_key zone=edge:/);
    expect(CONF).toMatch(/limit_req_zone \$perip_key zone=wv_html:/);
    expect(CONF).not.toMatch(/limit_req_zone \$binary_remote_addr zone=(edge|wv_html):/);
    const body = block("map $google_verified $perip_key");
    expect(body).toMatch(/^\s*1\s+"";/m); // verifiziertes Google -> leerer Schlüssel
  });

  it("der gemeinsame Verbindungs-Eimer prueft Googles VEROEFFENTLICHTE Bereiche, nicht nur die Handliste", () => {
    // `limit_conn globalconn` ist der letzte Deckel, der Google noch treffen konnte. Sein
    // Schluessel hing bis 03.09.2026 allein an `$rl_exempt` — einer handgepflegten Liste mit 17
    // Eintraegen, die 64 von Googles 1.085 veroeffentlichten Praefixen nicht abdeckt (34.x aus
    // common-crawlers und special-crawlers, darunter AdsBot). Folgenlos, solange Google von dort
    // nicht kam; gefaehrlich in dem Moment, in dem der Deckel von 40 auf 15 sank.
    // Seit dem 05.09.2026 hat der Schluessel eine DRITTE Quelle, $known_browser (das
    // Lastschutz-Cookie), und der Deckel darunter ist von 15 auf 8 gesunken. Damit wird die
    // Frage schaerfer, nicht lockerer: je mehr Quellen, desto mehr Kombinationen, in denen ein
    // Tippfehler Google versehentlich in den Eimer legt. Deshalb prueft dieser Test nicht mehr
    // einzelne Muster, sondern rechnet ALLE Kombinationen durch.
    // Seit dem 05.10.2026 ist $bingbot_net die VIERTE Quelle — 16 Kombinationen statt 8. Der
    // Anlass war gemessen: von 1.758 Anfragen aus Bings annoncierten Bereichen wurden waehrend
    // der Flut 14 mit 429 abgewiesen, Google 0 von 90. Bing hing allein an $rl_exempt, und das
    // sind fuenf /16er, waehrend Bing 28 Praefixe veroeffentlicht.
    const body = block('map "$google_verified$rl_exempt$known_browser$bingbot_net" $globalhtml_key');
    const dflt = /^\s*default\s+"?(.*?)"?;/m.exec(body);
    expect(dflt, "die Map braucht einen default").not.toBeNull();
    const explicit = new Map(entries(body).map((e) => [e.pattern, e.value]));
    const keyFor = (combo: string) => explicit.get(combo) ?? dflt![1];

    const AUS = "0".repeat(4); // keine einzige Ausnahme trifft
    for (const g of ["0", "1"]) {
      for (const r of ["0", "1"]) {
        for (const k of ["0", "1"]) {
          for (const b of ["0", "1"]) {
            const combo = `${g}${r}${k}${b}`;
            const value = keyFor(combo);
            if (combo === AUS) {
              expect(value, "keine Ausnahme getroffen -> gehoert in den gemeinsamen Eimer")
                .not.toBe("");
            } else {
              expect(value, `${combo}: ausgenommen, aber trotzdem im gemeinsamen Eimer`).toBe("");
            }
          }
        }
      }
    }
    // Und die Ausnahme muss an der NETZLISTE haengen, nicht am Cookie: ein verifizierter
    // Googlebot ist auch ohne wv_ok frei (1000, 1100).
    expect(keyFor("1000"), "verifiziertes Google ohne Cookie muss frei sein").toBe("");
    // Dasselbe fuer Bing, und das ist der Punkt der vierten Quelle: Bing aus einem
    // veroeffentlichten Bereich, der NICHT in $rl_exempt steht, und ohne Cookie.
    expect(keyFor("0001"), "verifiziertes Bing ohne Cookie muss frei sein").toBe("");
  });

  // 08.10.2026: der VERBINDUNGSDECKEL hat einen eigenen Schluessel bekommen, OHNE den Keks. Die
  // Rate behaelt den alten (der Test darueber prueft ihn weiter mit vier Quellen). Dieser Test
  // haelt beides fest: dass Google, Bing und der eigene Stack auch im neuen Schluessel frei sind,
  // UND dass der Keks dort KEINE Quelle mehr ist.
  //
  // Der Anlass war gemessen, nicht hergeleitet: 135,5 gleichzeitige Renders im Mittel (Maximum
  // 243) gegen `limit_conn … 8`. Im Zugriffslog, dieselbe Adresse mit 45 s Abstand:
  //     06:48:58  /weather/germany/berlin  429  rt=0.000   ut=-        <- abgewiesen, Keks gesetzt
  //     06:49:43  /weather/germany/berlin  499  rt=75.001  ut=75.001   <- mit Keks zugelassen, Client gibt auf
  it("der Verbindungsdeckel haengt NICHT am Keks, aber weiter an den Netzlisten", () => {
    const quelle = 'map "$google_verified$rl_exempt$bingbot_net" $globalconn_key';
    expect(
      CONF.indexOf(quelle),
      "der Verbindungsdeckel braucht einen eigenen Schluessel aus genau drei NETZ-Quellen",
    ).toBeGreaterThan(-1);

    // Der Keks darf in der Quellzeile dieses Schluessels nicht auftauchen. Genau diese eine
    // Quelle hat den Deckel wirkungslos gemacht.
    expect(quelle, "$known_browser gehoert nicht in den Verbindungsschluessel").not.toContain("known_browser");

    const body = block(quelle);
    const dflt = /^\s*default\s+"?(.*?)"?;/m.exec(body);
    expect(dflt, "die Map braucht einen default").not.toBeNull();
    const explicit = new Map(entries(body).map((e) => [e.pattern, e.value]));
    const keyFor = (combo: string) => explicit.get(combo) ?? dflt![1];

    // Alle acht Kombinationen: nur "keine Ausnahme" gehoert in den Eimer.
    for (const g of ["0", "1"]) {
      for (const r of ["0", "1"]) {
        for (const b of ["0", "1"]) {
          const combo = `${g}${r}${b}`;
          if (combo === "000") {
            expect(keyFor(combo), "keine Ausnahme getroffen -> gehoert in den Eimer").not.toBe("");
          } else {
            expect(keyFor(combo), `${combo}: ausgenommen, aber trotzdem im Eimer`).toBe("");
          }
        }
      }
    }
    expect(keyFor("100"), "verifiziertes Google muss frei sein").toBe("");
    expect(keyFor("001"), "verifiziertes Bing muss frei sein").toBe("");
    expect(keyFor("010"), "der eigene Stack muss frei sein").toBe("");
  });

  it("die Zone globalconn benutzt den neuen Schluessel, die Rate den alten", () => {
    // Die zwei Zonen trennen, was sie schuetzen: Rate = Anfragefrequenz, Deckel = Gleichzeitigkeit.
    // Ein gemeinsamer Schluessel hat sie bis zum 08.10.2026 vermischt.
    expect(CONF, "limit_conn_zone haengt noch am alten Schluessel").toMatch(
      /limit_conn_zone\s+\$globalconn_key\s+zone=globalconn:/,
    );
    expect(CONF, "die Ratenzone soll am alten Schluessel bleiben").toMatch(
      /limit_req_zone\s+\$globalhtml_key\s+zone=globalhtml:/,
    );
  });

  it("die Bing-Ausnahme liest die veroeffentlichte Liste, nicht die fuenf Handnetze", () => {
    // Der Fix vom 05.10.2026 darf keine ZWEITE Bing-Liste anlegen — sonst laufen sie
    // auseinander, und die Luecke kommt an anderer Stelle zurueck. $bingbot_net ist die eine
    // Liste; sie muss Bereiche enthalten, die in $rl_exempt NICHT vorkommen, sonst waere der
    // Schluessel um eine Quelle reicher, die nichts hinzufuegt.
    const bing = block("geo $bingbot_net");
    const exempt = block("geo $rl_exempt");
    const netze = (b: string) =>
      [...b.matchAll(/^\s*([0-9a-f.:]+\/\d+)\s+1;/gim)].map((m) => m[1]);
    const bingNetze = netze(bing);
    expect(bingNetze.length, "$bingbot_net muss Bings veroeffentlichte Praefixe tragen")
      .toBeGreaterThanOrEqual(20);
    // Die /16er aus $rl_exempt deckeln nur 13.66, 40.77, 52.167, 157.55, 207.46.
    const grobe = netze(exempt).map((n) => n.split("/")[0].split(".").slice(0, 2).join("."));
    const draussen = bingNetze.filter(
      (n) => !grobe.includes(n.split("/")[0].split(".").slice(0, 2).join(".")),
    );
    expect(
      draussen.length,
      "wenn jedes Bing-Netz schon in $rl_exempt steckte, waere die vierte Quelle sinnlos",
    ).toBeGreaterThan(5);
  });

  it("der Verbindungsdeckel steht UNTER der gemessenen Last, nicht darueber", () => {
    // Zweimal in Folge war der Deckel wirkungslos, weil er ueber der Last lag: 40 gegen eine
    // gemessene Gleichzeitigkeit von 35 (03.09.), dann 15 gegen 15,2 (Nacht zum 05.09., wo er
    // stundenlang exakt anlag). Ein Deckel ueber der Last ist keiner. Die Maschine hat 6 Kerne,
    // die beiden Frontends ziehen ~3,8 davon — mehr als 10 gleichzeitige Renderings kann sie
    // nicht ohne Warteschlange bedienen, und Googles p90 folgte dieser Kurve exakt.
    const caps = [...CONF.matchAll(/limit_conn\s+globalconn\s+(\d+);/g)].map((m) => Number(m[1]));
    expect(caps.length, "globalconn muss an beiden Content-Locations haengen").toBeGreaterThanOrEqual(2);
    for (const c of caps) {
      expect(c, `Deckel ${c} liegt ueber dem, was 6 Kerne ohne Warteschlange tragen`)
        .toBeLessThanOrEqual(10);
    }
  });

  it("statische Dateien haengen NICHT am Render-Deckel", () => {
    // Am 05.09.2026 gemessen: 4.694 Flaggen-Abrufe, 1.230 davon mit 429 abgewiesen, weil
    // /flags/*.svg keine eigene Location hatte und deshalb in `location /` mit allen
    // Render-Deckeln landete. Eine 6-KB-Datei darf nicht dasselbe Budget verbrauchen wie ein
    // vollstaendiger SSR-Render.
    const flags = /location\s+~\s+"\^\/flags\/[^"]+"\s*\{([\s\S]*?)\n {4}\}/.exec(CONF);
    expect(flags, "es gibt keine eigene Location fuer /flags/").not.toBeNull();
    for (const zone of ["globalconn", "cloudconn", "aibots", "aiopen", "ahrefs", "applebot", "longbot"]) {
      expect(flags![1], `/flags/ traegt noch den Render-Deckel ${zone}`).not.toContain(zone);
    }
    expect(flags![1], "/flags/ sollte an der Kante gecacht werden").toContain("proxy_cache static_cache");
  });

  it("der Dauer-Crawler-Deckel kann Google nicht markieren", () => {
    // Der Wächter markiert Google ohnehin nie, aber eine Zusicherung, die von einem Python-Skript
    // abhängt, ist schwächer als eine, die in der Konfiguration steht.
    const body = block('map "$google_verified:$longbot" $longbot_key');
    expect(body).toMatch(/"0:1"\s+\$binary_remote_addr;/);
    expect(body).toMatch(/default\s+""/);
  });

  it("$google_verified trägt die bekannten Bereiche auch ohne die erzeugte Liste", () => {
    // Die Liste aus deploy/google-ranges.sh liegt in runtime/ und kann fehlen. Fällt sie aus,
    // muss die Ausnahme auf die fest verdrahteten Bereiche zurückfallen statt ganz zu verschwinden.
    const body = block("geo $google_verified");
    expect(body).toContain("include /etc/nginx/runtime/google-nets*.map;");
    for (const net of ["66.249.64.0/19", "192.178.0.0/15", "2001:4860::/32"]) {
      expect(body, `${net} fehlt als Rückfallebene`).toContain(net);
    }
  });
});

describe("Google wird nie ausgesperrt — die kooperative Hälfte", () => {
  const NAMES = ["Googlebot", "AdsBot-Google", "Mediapartners-Google", "Google-Extended", "GoogleOther"];

  it("die ausgelieferte robots.txt nennt keinen Google-Agenten in einer Disallow-Gruppe", () => {
    const served = /return 200 '([\s\S]*?)';/.exec(CONF);
    expect(served, "robots.txt-Rumpf in nginx.conf nicht gefunden").not.toBeNull();
    const groups = served![1].split(/\n\s*\n/);
    for (const g of groups) {
      if (!/^Disallow: \/$/m.test(g)) continue;
      for (const n of NAMES) {
        expect(g, `${n} steht in einer Disallow-Gruppe der ausgelieferten robots.txt`)
          .not.toMatch(new RegExp(`^User-agent: ${n}\\s*$`, "im"));
      }
    }
  });

  it("web/src/app/robots.ts sperrt keinen Google-Agenten aus", () => {
    for (const rule of robots().rules as Array<{ userAgent?: string | string[]; disallow?: string | string[] }>) {
      const dis = [rule.disallow ?? []].flat();
      if (!dis.includes("/")) continue;
      const agents = [rule.userAgent ?? []].flat();
      for (const n of NAMES) {
        expect(agents, `${n} ist in robots.ts vollständig disallowed`).not.toContain(n);
      }
    }
  });
});
