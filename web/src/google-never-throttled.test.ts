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

  // 08.10.2026, zwei Schritte am selben Tag. ERST bekam der Verbindungsdeckel einen eigenen
  // Schluessel OHNE den Keks, weil ein Deckel, von dem sich jeder Client ab seiner zweiten
  // Anfrage befreien kann, keiner ist: gemessen 135,5 gleichzeitige Renders im Mittel (Maximum
  // 243) gegen `limit_conn ... 8`. Im Zugriffslog, dieselbe Adresse mit 45 s Abstand:
  //     06:48:58  /weather/germany/berlin  429  rt=0.000   ut=-        <- abgewiesen, Keks gesetzt
  //     06:49:43  /weather/germany/berlin  499  rt=75.001  ut=75.001   <- mit Keks zugelassen, gibt auf
  //
  // DANN wurde aus dem einen Eimer ein PAAR, weil der eine Mensch und Flut nicht unterscheiden
  // konnte. Der Keks ist dabei von der AUSNAHME zur EINTEILUNG geworden, und das ist der
  // Unterschied, den dieser Test festhalten muss: beide Gruppen haben eine harte Obergrenze,
  // nur verschiedene. Faengt die Flut an, Kekse zu halten, landet sie in einem Eimer und nicht
  // in der Freiheit.
  it("die zwei Verbindungs-Eimer teilen genau EIN, und die Netzlisten sehen keinen davon", () => {
    const QUELLE = '"$google_verified$rl_exempt$bingbot_net$known_browser"';
    const sigFirst = "map " + QUELLE + " $connkey_first";
    const sigKnown = "map " + QUELLE + " $connkey_known";
    expect(CONF.indexOf(sigFirst), "der Erstkontakt-Eimer fehlt").toBeGreaterThan(-1);
    expect(CONF.indexOf(sigKnown), "der Wiederkehrer-Eimer fehlt").toBeGreaterThan(-1);

    const leser = (sig: string) => {
      const body = block(sig);
      const dflt = /^\s*default\s+"?(.*?)"?;/m.exec(body);
      expect(dflt, sig + ": die Map braucht einen default").not.toBeNull();
      const explicit = new Map(entries(body).map((e) => [e.pattern, e.value]));
      return (combo: string) => explicit.get(combo) ?? dflt![1];
    };
    const first = leser(sigFirst);
    const known = leser(sigKnown);

    // Alle 16 Kombinationen aus $google_verified, $rl_exempt, $bingbot_net, $known_browser.
    for (const g of ["0", "1"]) {
      for (const r of ["0", "1"]) {
        for (const b of ["0", "1"]) {
          for (const k of ["0", "1"]) {
            const combo = g + r + b + k;
            const ausgenommen = g === "1" || r === "1" || b === "1";
            const inFirst = first(combo) !== "";
            const inKnown = known(combo) !== "";
            if (ausgenommen) {
              // Google, Bing, eigener Stack: in KEINEM Eimer, egal ob mit oder ohne Keks.
              expect(inFirst, combo + ": netzverifiziert, trotzdem im Erstkontakt-Eimer").toBe(false);
              expect(inKnown, combo + ": netzverifiziert, trotzdem im Wiederkehrer-Eimer").toBe(false);
            } else {
              // Jeder andere faellt in GENAU EINEN Eimer — nie in beide, nie in keinen.
              expect(
                inFirst !== inKnown,
                combo + ": muss in genau einem Eimer liegen (first=" + inFirst + ", known=" + inKnown + ")",
              ).toBe(true);
              // Und zwar nach dem Keks, nicht nach etwas anderem.
              expect(inKnown, combo + ": der Keks entscheidet, welcher Eimer").toBe(k === "1");
            }
          }
        }
      }
    }
    // Die drei Netzausnahmen namentlich, auch MIT Keks (das ist die Kombination, die ein
    // Tippfehler in der Map am leichtesten verliert).
    for (const combo of ["1000", "1001", "0100", "0101", "0010", "0011"]) {
      expect(first(combo), combo + ": Netzausnahme muss im Erstkontakt-Eimer leer sein").toBe("");
      expect(known(combo), combo + ": Netzausnahme muss im Wiederkehrer-Eimer leer sein").toBe("");
    }
  });

  it("beide Verbindungszonen haengen an den neuen Schluesseln, die Rate am alten", () => {
    // Die Zonen trennen, was sie schuetzen: Rate = Anfragefrequenz, Deckel = Gleichzeitigkeit.
    // Ein gemeinsamer Schluessel hat sie bis zum 08.10.2026 vermischt.
    expect(CONF, "die Erstkontakt-Zone fehlt").toMatch(
      /limit_conn_zone\s+\$connkey_first\s+zone=connfirst:/,
    );
    expect(CONF, "die Wiederkehrer-Zone fehlt").toMatch(
      /limit_conn_zone\s+\$connkey_known\s+zone=connknown:/,
    );
    expect(CONF, "die Ratenzone soll am alten Schluessel bleiben").toMatch(
      /limit_req_zone\s+\$globalhtml_key\s+zone=globalhtml:/,
    );
    // Seit v1.39.56 hat der eigene Stack eine DRITTE Zone. Sie ist eine Leitplanke, nicht ein
    // Deckel im Normalbetrieb (gemessen: der Warmer fuhr 1,53 gleichzeitige Renders) — aber sie
    // schliesst die Luecke, dass unser eigener Stack der einzige Client OHNE jeden
    // Verbindungsdeckel war, weil $rl_exempt=1 BEIDE Besucher-Schluessel leert.
    expect(CONF, "die Zone fuer den eigenen Stack fehlt").toMatch(
      /limit_conn_zone\s+\$connkey_stack\s+zone=connstack:/,
    );
    // Der alte Ein-Eimer-Name darf nicht als DIREKTIVE zurueckkommen (in Kommentaren steht er
    // weiter, als Geschichte).
    expect(CONF, "globalconn ist abgeloest und darf nicht mehr angewendet werden").not.toMatch(
      /^\s*limit_conn\s+globalconn\s/m,
    );
    expect(CONF, "die Zone globalconn darf nicht mehr definiert sein").not.toMatch(
      /^\s*limit_conn_zone\s+\$\w+\s+zone=globalconn:/m,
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
    // Zweimal in Folge war der Deckel wirkungslos, weil er UEBER der Last lag: 40 gegen eine
    // gemessene Gleichzeitigkeit von 35 (03.09.), dann 15 gegen 15,2 (Nacht zum 05.09.).
    //
    // Seit dem 08.10.2026 ist die Begruendung eine andere und eine schaerfere, und sie ist
    // gemessen: der Durchsatz ist KAPAZITAETSGEBUNDEN, nicht deckelgebunden. Ein groesserer
    // Deckel liefert keine Seite mehr, er macht nur jede einzelne langsamer. Dieselbe Last,
    // dieselbe Stunde, nur die Summe der beiden Eimer veraendert:
    //
    //   Summe  Seiten/min  Mittel   p50    p90    p99     max   unter 2 s
    //      40         291   4,01 s  3,00   9,54  14,01   29,64     38,5 %
    //      12         305   1,51 s  1,23   3,17   5,79    7,99     70,5 %
    //      11         285   1,73 s  1,27   3,70   7,63   75,27     68,8 %
    //
    // Der Durchsatz ist ueber den ganzen Bereich praktisch gleich; der SCHWANZ haengt an der
    // Summe. Deshalb deckelt dieser Test die SUMME und nicht die Einzelwerte: zwei Eimer von je
    // 8 waeren je einzeln harmlos und gemeinsam genau der 16er-Stau, den die Tabelle widerlegt.
    const lies = (zone: string) =>
      [...CONF.matchAll(new RegExp("limit_conn\\s+" + zone + "\\s+(\\d+);", "g"))].map((m) => Number(m[1]));
    const first = lies("connfirst");
    const known = lies("connknown");
    expect(first.length, "connfirst muss an beiden Content-Locations haengen").toBeGreaterThanOrEqual(2);
    expect(known.length, "connknown muss an beiden Content-Locations haengen").toBeGreaterThanOrEqual(2);
    // Beide Locations muessen DIESELBEN Werte tragen, sonst entscheidet der Seitentyp.
    expect(new Set(first).size, "connfirst ist an den Locations verschieden gross").toBe(1);
    expect(new Set(known).size, "connknown ist an den Locations verschieden gross").toBe(1);
    const stack = lies("connstack");
    expect(stack.length, "connstack muss an beiden Content-Locations haengen").toBeGreaterThanOrEqual(2);
    expect(new Set(stack).size, "connstack ist an den Locations verschieden gross").toBe(1);
    const summe = first[0] + known[0];
    expect(summe, "Summe " + summe + " liegt im Stau-Bereich der Messung oben").toBeLessThanOrEqual(16);
    // Die GESAMTSUMME ueber alle drei Eimer ist das, was die Flotte im schlimmsten Fall sieht.
    // Der eigene Stack darf das Besucherbudget nicht nennenswert aufblaehen.
    const gesamt = summe + stack[0];
    expect(gesamt, "Gesamtsumme " + gesamt + " ueber alle drei Eimer").toBeLessThanOrEqual(20);
    expect(stack[0], "der eigene Stack braucht keinen grossen Eimer — gemessen 1,53 gleichzeitig")
      .toBeLessThanOrEqual(4);
    // Und eine Untergrenze: ein Deckel unter der echten Besuchernachfrage (gemessen 0,44
    // Seiten/s, siehe /wv-admit.css in nginx.conf) wuerde Menschen abweisen.
    expect(known[0], "der Wiederkehrer-Eimer darf nicht unter die Besuchernachfrage fallen")
      .toBeGreaterThanOrEqual(4);
  });

  it("der Eimer des eigenen Stacks enthaelt KEINE Suchmaschine und kein Betreibernetz", () => {
    // DIE GEFAEHRLICHE VERWECHSLUNG. `geo $own_stack` sieht `geo $rl_exempt` zum Verwechseln
    // aehnlich, und $rl_exempt traegt neben den Docker-Netzen auch Googles und Bings Bereiche und
    // den Betreiberanschluss. Geriete eines davon in $own_stack, bekaeme eine SUCHMASCHINE einen
    // Verbindungsdeckel — genau das, was diese Datei seit dem 02.09.2026 verhindert, und es waere
    // als Nebenwirkung einer Warmer-Begrenzung niemandem aufgefallen.
    const netze = (b: string) =>
      [...b.matchAll(/^\s*([0-9a-f.:]+\/\d+)\s+([01]);/gim)].map((m) => ({ netz: m[1], wert: m[2] }));
    const own = netze(block("geo $own_stack"));
    expect(own.length, "$own_stack ist leer").toBeGreaterThanOrEqual(4);

    // Genau die zwei Docker-Netze tragen die Eins, und beide Gateways sind davon ausgenommen.
    const eins = own.filter((e) => e.wert === "1").map((e) => e.netz).sort();
    expect(eins, "nur die zwei eigenen Netze gehoeren in den Eimer").toEqual(
      ["172.20.0.0/16", "fd4a:7e2b:1c3d::/64"].sort(),
    );
    const null_ = own.filter((e) => e.wert === "0").map((e) => e.netz);
    expect(null_, "das IPv4-Gateway muss von der Einteilung ausgenommen sein").toContain("172.20.0.1/32");
    expect(null_, "das IPv6-Gateway muss von der Einteilung ausgenommen sein").toContain("fd4a:7e2b:1c3d::1/128");

    // Und die Gegenprobe gegen die Verwechslung: kein Netz aus $own_stack darf eine der
    // Suchmaschinen- oder Betreiber-Praefixe sein, die NUR in $rl_exempt stehen duerfen.
    const exempt = netze(block("geo $rl_exempt")).filter((e) => e.wert === "1").map((e) => e.netz);
    const fremde = exempt.filter((n) => !n.startsWith("172.20.") && !n.startsWith("fd4a:"));
    expect(fremde.length, "$rl_exempt sollte Suchmaschinennetze tragen — sonst prueft dieser Test nichts")
      .toBeGreaterThan(3);
    for (const n of fremde) {
      expect(own.map((e) => e.netz), `${n} gehoert NICHT in $own_stack`).not.toContain(n);
    }

    // Der Schluessel darf ausserdem NUR an $own_stack haengen: eine zweite Quelle waere eine
    // zweite Wahrheit.
    const m = block("map $own_stack $connkey_stack");
    expect(m, "$connkey_stack muss fuer den eigenen Stack einen Wert liefern").toMatch(/"1"\s+"?\w+"?;/);
    expect(m, "alles andere muss den leeren Schluessel bekommen").toMatch(/default\s+"";/);
  });

  it("der Zulassungs-Keks wird NUR an Beiwerk-Locations gesetzt, nie auf einer HTML-Antwort", () => {
    // DAS WAR DIE WURZEL DES 08.10.2026, und sie hat zwei Entwuerfe desselben Tages entwertet.
    // Beide Content-Locations setzten `wv_ok` auf JEDER erfolgreichen HTML-Antwort, mit
    // Max-Age=2592000 — dreissig Tagen. Damit bedeutete $known_browser nicht "Browser", sondern
    // "hat irgendwann in den letzten vier Wochen eine Seite bekommen", und das trifft die halbe
    // Flut: 96,9 % der ausgelieferten Seiten gehen an Mehrfach-Adressen.
    //
    // Gegenprobe im Betrieb: ein Client, der nur HTML liest, bekam 0 von 8 Seiten und keinen
    // Keks; ein Client, der bei der Abweisung das Stylesheet holte, bekam jede Seite in 2 s.
    const stellen = [...CONF.matchAll(/Set-Cookie\s+"wv_ok=/g)].map((m) => m.index!);
    expect(stellen.length, "der Keks muss gesetzt werden, sonst teilt nichts ein")
      .toBeGreaterThanOrEqual(1);

    // Zu jeder Setzstelle die unmittelbar davor geoeffnete Location.
    const koepfe = [...CONF.matchAll(/^\s*location\s+([^{]+?)\s*\{/gm)].map((m) => ({
      at: m.index!,
      pfad: m[1].trim(),
    }));
    const BEIWERK = ["/_next/static/", "= /wv-admit.css"];
    for (const at of stellen) {
      const kopf = [...koepfe].reverse().find((k) => k.at < at);
      expect(kopf, "Setzstelle ohne umgebende Location").not.toBeUndefined();
      expect(
        BEIWERK.includes(kopf!.pfad),
        "wv_ok wird in `location " + kopf!.pfad + "` gesetzt — das ist keine Beiwerk-Location",
      ).toBe(true);
    }

    // Die dreissig Tage duerfen nicht zurueckkommen: ein langlebiger Stempel macht aus der
    // Einteilung wieder eine Dauerkarte.
    expect(CONF, "Max-Age=2592000 am Zulassungs-Keks war genau der Fehler").not.toMatch(
      /Set-Cookie\s+"wv_ok=[^"]*Max-Age=2592000/,
    );

    // Und die Zulassungsseite muss auf das Beiwerk verweisen, sonst kann niemand den Keks
    // erwerben, der ihn braucht.
    const admit = /location\s+@wv_admit\s*\{([\s\S]*?)\n {4}\}/.exec(CONF);
    expect(admit, "@wv_admit fehlt").not.toBeNull();
    expect(admit![1], "@wv_admit setzt den Keks wieder selbst").not.toMatch(/Set-Cookie\s+"wv_ok=/);
    expect(admit![1], "@wv_admit verweist nicht auf /wv-admit.css").toContain("/wv-admit.css");
  });

  it("statische Dateien haengen NICHT am Render-Deckel", () => {
    // Am 05.09.2026 gemessen: 4.694 Flaggen-Abrufe, 1.230 davon mit 429 abgewiesen, weil
    // /flags/*.svg keine eigene Location hatte und deshalb in `location /` mit allen
    // Render-Deckeln landete. Eine 6-KB-Datei darf nicht dasselbe Budget verbrauchen wie ein
    // vollstaendiger SSR-Render.
    const flags = /location\s+~\s+"\^\/flags\/[^"]+"\s*\{([\s\S]*?)\n {4}\}/.exec(CONF);
    expect(flags, "es gibt keine eigene Location fuer /flags/").not.toBeNull();
    for (const zone of ["connfirst", "connknown", "connstack", "cloudconn", "aibots", "aiopen", "ahrefs", "applebot", "longbot"]) {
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
