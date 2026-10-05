import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * ── Ein Zeitlimit unter der echten Dauer ist kein Schutz ──────────────────────────────────────
 *
 * Am 05.10.2026 lag `proxy_read_timeout` an den Content-Locations auf dem http-weiten Wert von
 * 30 s, und die Kaltrenderzeit darueber. Das hat nicht gebremst, sondern VERDOPPELT: der erste
 * Versuch wurde bei 30 s abgeschnitten, nginx gab 504 und renderte dieselbe Seite auf der anderen
 * Replica noch einmal. Eine Logzeile desselben Tages:
 *
 *   status=200 rt=36.872 ut=30.002, 6.870 us=504, 200 uaddr=172.20.0.5:3000, 172.20.0.3:3000
 *
 * Direkt am Container gemessen, ohne Proxy und ohne Deckel, bei 169 % CPU unter der verteilten
 * Flut: 20.163 / 22.314 / 26.590 / 75.836 ms. In zwei Minuten standen 375 x 504 und 201 x 499
 * gegen 857 x 200.
 *
 * Dieselbe Form hatte am Morgen desselben Tages der Favicon-Stampede: `proxy_cache_lock_timeout`
 * stand auf dem Vorgabewert 5 s, der kalte Container brauchte 6-15 s, und jeder Wartende lief in
 * sein Limit und ging DANN selbst zum Upstream. Zwei Stellen, ein Fehler — darum prueft diese
 * Datei die REGEL und nicht nur die eine Zahl.
 *
 * Was hier gepinnt wird:
 *   1. Beide Content-Locations setzen ein Leselimit UEBER der gemessenen Kaltrenderzeit.
 *   2. Die Summe beider Versuche ist begrenzt, damit ein totes Paar nicht zweimal das Limit haelt.
 *   3. `timeout` bleibt in `proxy_next_upstream` — das Netz fuer eine festsitzende Replica.
 *   4. Der http-weite Vorgabewert bleibt NIEDRIG: er gilt fuer api- und Hilfs-Locations, die
 *      keine Seite rendern, und dort ist ein langes Limit schaedlich.
 *   5. Die Cache-Sperre haelt laenger als ein kalter Render dauert (der Favicon-Befund).
 */
const CONF = readFileSync(resolve(__dirname, "../../deploy/nginx.conf"), "utf8");

/** Sekundenwert einer Direktive, alle Vorkommen. */
function secs(name: string): number[] {
  return [...CONF.matchAll(new RegExp(`^\\s*${name}\\s+(\\d+)(s|m)?;`, "gm"))].map((m) =>
    m[2] === "m" ? Number(m[1]) * 60 : Number(m[1]),
  );
}

/** Die gemessene Obergrenze vom 05.10.2026 — die Zahl, gegen die sich alles richtet. */
const KALTRENDER_MAX_MS = 75_836;

describe("Kaltrender-Zeitlimits", () => {
  it("die Content-Locations warten laenger, als ein kalter Render gemessen braucht", () => {
    // Zwei Content-Locations (/ und der zweite Block), beide muessen es tragen.
    const read = secs("proxy_read_timeout");
    const anContent = read.filter((v) => v >= 61); // 60 s ist die Sitemap-Location
    expect(
      anContent.length,
      "beide Content-Locations brauchen ein eigenes, hoeheres Leselimit",
    ).toBeGreaterThanOrEqual(2);
    for (const v of anContent) {
      expect(
        v * 1000,
        `${v}s liegt unter der gemessenen Kaltrenderzeit von ${KALTRENDER_MAX_MS} ms — ` +
          "dann wird abgeschnitten und doppelt gerendert, statt einmal zu warten",
      ).toBeGreaterThanOrEqual(KALTRENDER_MAX_MS * 0.95);
    }
  });

  it("die Summe beider Versuche ist begrenzt", () => {
    const total = secs("proxy_next_upstream_timeout");
    expect(total.length, "ohne diese Grenze haelt ein totes Paar zweimal das Leselimit")
      .toBeGreaterThanOrEqual(2);
    const read = Math.max(...secs("proxy_read_timeout"));
    for (const t of total) {
      // Sinnvoll nur zwischen "ein Versuch" und "zwei volle Versuche".
      expect(t, "die Grenze muss mindestens einen vollen Versuch zulassen").toBeGreaterThanOrEqual(read);
      expect(t, "die Grenze darf nicht zwei volle Versuche zulassen").toBeLessThan(read * 2);
    }
  });

  it("das Netz fuer eine festsitzende Replica bleibt haengen", () => {
    // `timeout` herauszunehmen haette aus "langsam, aber 200" ein "schnell 504" gemacht.
    const next = [...CONF.matchAll(/^\s*proxy_next_upstream\s+([^;]+);/gm)].map((m) => m[1]);
    expect(next.length).toBeGreaterThanOrEqual(3);
    for (const n of next) {
      expect(n, "proxy_next_upstream ohne `error` liesse eine abgewiesene Verbindung liegen")
        .toContain("error");
      expect(n, "proxy_next_upstream ohne `timeout` faengt die festsitzende Replica nicht")
        .toContain("timeout");
    }
    const tries = [...CONF.matchAll(/^\s*proxy_next_upstream_tries\s+(\d+);/gm)].map((m) => Number(m[1]));
    expect(tries.length).toBeGreaterThanOrEqual(3);
    for (const t of tries) {
      expect(t, "mehr als ein Zweitversuch vervielfacht Last statt sie zu retten").toBe(2);
    }
  });

  it("der http-weite Vorgabewert bleibt niedrig", () => {
    // Er gilt fuer die Locations, die KEINE Seite rendern (api, Hilfspfade). Ein langes Limit
    // dort haelt Verbindungen fuer Antworten, die in Millisekunden kommen muessten.
    const m = /^\s*proxy_read_timeout\s+(\d+)s;/m.exec(CONF);
    expect(m, "der http-weite Wert fehlt").not.toBeNull();
    expect(
      Number(m![1]),
      "der erste (= http-weite) proxy_read_timeout darf nicht mit angehoben werden",
    ).toBeLessThanOrEqual(30);
  });

  it("die Cache-Sperre haelt laenger als ein kalter Render dauert", () => {
    // Der Favicon-Befund vom Morgen des 05.10.: lock_timeout 5 s gegen 6-15 s Renderzeit liess
    // jeden Wartenden selbst zum Upstream gehen — ein Stampede, der den Cache nie fuellt.
    const lock = secs("proxy_cache_lock_timeout");
    expect(lock.length, "wo `proxy_cache_lock on` steht, braucht es ein passendes lock_timeout")
      .toBeGreaterThanOrEqual(1);
    for (const v of lock) {
      expect(v, `${v}s ist zu kurz: unter dem Limit geht jeder Wartende selbst zum Upstream`)
        .toBeGreaterThanOrEqual(30);
    }
  });
});
