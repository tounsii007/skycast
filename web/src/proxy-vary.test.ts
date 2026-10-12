import { describe, it, expect } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "./proxy";

/**
 * ── `Vary: Accept-Language` gehoert auf GENAU EINEN Zweig ──────────────────────────────────
 *
 * Der Proxy entscheidet fuer `/` und die App-Ansichten aus `Accept-Language`, ob er 200 oder 307
 * antwortet. Ohne die Zusage darf ein gemeinsamer Zwischenspeicher die englische 200 an einen
 * deutschen Besucher weiterreichen und verschluckt damit die Umleitung. Gemessen am 12.10.2026
 * nannte `Vary` nur `Accept-Encoding` und die RSC-Felder
 * (web/docs/pagespeed-plan-2026-10-12.md, B10).
 *
 * UND DIE GEGENRICHTUNG IST DER EIGENTLICHE GRUND FUER DIESEN WAECHTER. Die ~131.735 Ortsseiten
 * tragen ihre Sprache im PFAD und haengen gar nicht von der Verhandlung ab. Ein `Vary` auf denen
 * waere nicht bloss ueberfluessig, sondern schaedlich: nginx beachtet ein `Vary` vom Upstream und
 * schluesselt den Eintrag dann nach dem ROHEN Headerwert — und davon gibt es pro Browser einen
 * eigenen ("de-DE,de;q=0.9,en-US;q=0.8,en;q=0.7" und tausend Abwandlungen). Das haette
 * ausgerechnet die Zone zerschlagen, die P0-1 gerade von 256m auf 12g vergroessert hat.
 *
 * Deshalb traegt `deploy/nginx.conf` `Vary` in `proxy_ignore_headers` der beiden
 * `wv_content`-Bloecke. Die beiden Aenderungen gehoeren zusammen und duerfen nie einzeln
 * ausgerollt werden.
 *
 * WAS DIESER TEST NICHT ZEIGT: ob der Header am Ende wirklich beim Client ankommt. Er prueft die
 * Antwort, die `proxy()` zurueckgibt — nicht, was Next daraus zusammensetzt. Die Gegenprobe nach
 * dem Ausrollen ist eine Zeile:
 *   curl -sI -H 'Accept-Language: de-DE,de' https://weathervio.com/ | grep -i '^vary'
 */
const req = (path: string, acceptLanguage: string): NextRequest =>
  new NextRequest(`https://weathervio.com${path}`, { headers: { "accept-language": acceptLanguage } });

/** Alle Vary-Werte der Antwort, zu einer kleingeschriebenen Liste zerlegt. */
const varyOf = (path: string, acceptLanguage: string): string[] =>
  (proxy(req(path, acceptLanguage)).headers.get("vary") ?? "")
    .split(",")
    .map((v) => v.trim().toLowerCase())
    .filter(Boolean);

describe("Vary: Accept-Language auf dem sprachabhaengigen Zweig", () => {
  // NUR die Wurzel. Die erste Fassung dieses Tests pruefte auch /climate und lag damit falsch:
  // 22 der 23 APP_VIEWS stehen auch in SEO_NATIVE und werden vorher mit 200 beantwortet, also
  // erreichen sie den Sprachzweig gar nicht. In der Produktion gegengeprueft antworten sie `de`
  // wie `en` mit byte-gleichen Ruempfen (siehe LANG_SENSITIVE_VIEWS in proxy.ts).
  it("/ nennt es bei einer nicht-englischen Sprache (307)", () => {
    const res = proxy(req("/", "de-DE,de;q=0.9"));
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("https://weathervio.com/de");
    expect(varyOf("/", "de-DE,de;q=0.9")).toContain("accept-language");
  });

  it("/ nennt es AUCH bei Englisch (200) — sonst waere die 200 die faelschlich geteilte", () => {
    expect(varyOf("/", "en-US,en;q=0.9")).toContain("accept-language");
  });
});

describe("und NICHT auf den Seiten, die ihre Sprache im Pfad tragen", () => {
  for (const path of [
    "/weather/germany/berlin",
    "/weather/germany/berlin/tomorrow",
    "/de/weather/germany/berlin",
    "/ja/weather/china/shanghai",
    "/pollen/italy/bologna",
    // Und die Hub-Ansichten, die frueher faelschlich als sprachabhaengig galten — sie
    // antworten in beiden Sprachen byte-gleich und duerfen den Kantencache nicht zersplittern.
    "/climate",
    "/weather-map",
    "/weather-cities",
    "/travel-weather",
    "/hourly-weather",
  ]) {
    it(`${path} traegt kein Vary: Accept-Language`, () => {
      expect(varyOf(path, "de-DE,de;q=0.9")).not.toContain("accept-language");
    });
  }
});

describe("das Cookie steht bewusst NICHT in Vary", () => {
  // `pick()` liest das Cookie zuerst, die Antwort haengt also auch davon ab. `Vary: Cookie` macht
  // eine Antwort aber faktisch unteilbar — jeder Besucher traegt andere Kekse. Dieselbe
  // Unterscheidung trifft die Kante praeziser: `$wv_cookie_foreign` in deploy/nginx.conf teilt in
  // ZWEI Eimer statt in tausende. Das ist eine bewusste Unvollstaendigkeit; dieser Test haelt sie
  // fest, damit sie nicht versehentlich "repariert" wird.
  it("/ nennt Cookie nicht", () => {
    expect(varyOf("/", "de-DE,de;q=0.9")).not.toContain("cookie");
  });
});
