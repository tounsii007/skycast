/**
 * RATSCHE: Eine Drossel antwortet 429 — nie 503. Und Kartenkacheln haengen nicht am Seitenbudget.
 *
 * WARUM ES DIESE DATEI GIBT. Am 05.09.2026 bekam ein echter Besucher aus Tunesien beim Oeffnen
 * der Wetterkarte **380 Antworten mit 503** und 84 mit 504, bei 2.460 Anfragen in vierzehn
 * Minuten — 19 % Fehlerquote. Beides waren stille Fehler mit derselben Wurzel:
 *
 *  1. `limit_req_status 429;` stand nur an den beiden Content-Locations. Ueberall sonst — /api/,
 *     /api/v1/, /api/geocode, die Suche und vier weitere — galt nginx' Voreinstellung, und die
 *     ist **503**. Der Unterschied ist nicht kosmetisch: 503 traegt kein `Retry-After`, loest im
 *     Browser eine andere Wiederholungslogik aus, und in der Search Console erscheint eine
 *     Drosselung damit als Serverfehler. Sieben Locations waren betroffen.
 *
 *  2. Kartenkacheln hatten keine eigene Location und liefen deshalb in die `edge`-Zone (30 r/s).
 *     Eine Kartenansicht oeffnet 40 bis 60 Kacheln auf einmal; gemessene Spitze desselben
 *     Besuchers: 145 Anfragen in EINER Sekunde. Eine Kachel ist kein Seitenrender.
 *
 * Der erste Punkt ist der wichtigere, weil er eine KLASSE ist: jede kuenftige Location mit einer
 * Drossel erbt den Fehler, solange niemand daran denkt. Deshalb prueft dieser Test nicht die
 * sieben Stellen, sondern die Regel.
 */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const CONF = readFileSync(join(__dirname, "..", "..", "deploy", "nginx.conf"), "utf8");

/** Jede `location`-Klammer der Server-Ebene mit ihrem Rumpf (vier Leerzeichen Einrueckung). */
function locations(): Array<{ head: string; body: string }> {
  const out: Array<{ head: string; body: string }> = [];
  // [\s\S] statt des s-Flags: die tsconfig zielt auf ES2017, und das Flag gibt es erst ab ES2018.
  // vitest (esbuild) schluckt es klaglos, "tsc --noEmit" nicht — eingeschleppt in v1.25.42 und
  // erst aufgefallen, als ich fuer eine andere Aenderung die Typen durchlaufen liess.
  const re = /^ {4}location ([^\n{]*)\{([\s\S]*?)\n {4}\}/gm;
  for (const m of CONF.matchAll(re)) out.push({ head: m[1].trim(), body: m[2] });
  return out;
}

describe("eine Drossel antwortet 429, nicht 503", () => {
  it("jede Location mit einer Ratenbremse setzt auch ihren Status", () => {
    const offenders = locations()
      .filter((l) => l.body.includes("limit_req zone=") && !l.body.includes("limit_req_status"))
      .map((l) => l.head);
    expect(
      offenders,
      `diese Locations fallen auf nginx' Voreinstellung 503 zurueck: ${offenders.join(" · ")}`,
    ).toEqual([]);
  });

  it("und der Status ist ueberall 429 — eine Drosselung ist kein Serverfehler", () => {
    const wrong = [...CONF.matchAll(/limit_req_status\s+(\d+);/g)]
      .map((m) => m[1])
      .filter((code) => code !== "429");
    expect(wrong, `limit_req_status mit ${wrong.join(", ")} statt 429`).toEqual([]);
  });

  it("kein Auto-Reload-Loop und Retry-After an den Content-Locations", () => {
    // Live-Befund 28.12.2026: eine Zwischenseite lud nach zwei Sekunden neu und
    // traf damit dieselbe Drossel wieder. Eine 429-Antwort muss dem Client eine
    // ehrliche Wartezeit geben (Retry-After), statt ihn in einen Reload-Loop zu
    // schicken. Die Zwischenseite selbst stammt nicht aus dieser Datei — dieser
    // Guard stellt sicher, dass sie hier auch nicht entsteht.
    expect(CONF).not.toMatch(/http-equiv=["']?refresh["']?[^>]*content=["']?2\b/i);
    expect(CONF).not.toMatch(/setTimeout\([^)]*location\.reload[^)]*,\s*2000\)/);
    const retryAfter = CONF.match(/add_header Retry-After \$wv_retry_after always;/g) ?? [];
    expect(retryAfter.length).toBeGreaterThanOrEqual(2);
  });

  it("dasselbe fuer den Verbindungsdeckel, wo er gesetzt ist", () => {
    const wrong = [...CONF.matchAll(/limit_conn_status\s+(\d+);/g)]
      .map((m) => m[1])
      .filter((code) => code !== "429");
    expect(wrong, `limit_conn_status mit ${wrong.join(", ")} statt 429`).toEqual([]);
  });
});

describe("Kartenkacheln haengen nicht am Seitenbudget", () => {
  const tiles = () => {
    const l = locations().find((x) => x.head.includes("/api/tiles/"));
    expect(l, "es gibt keine eigene Location fuer /api/tiles/").toBeDefined();
    return l!;
  };

  it("sie haben eine eigene Location mit `^~`, damit keine Regex sie ueberholt", () => {
    expect(tiles().head).toMatch(/^\^~\s+\/api\/tiles\//);
  });

  it("sie laufen NICHT in der engen edge-Zone", () => {
    const body = tiles().body;
    expect(body, "/api/tiles/ steht wieder auf der 30-r/s-Zone").not.toContain("zone=edge");
    expect(body).toContain("limit_req zone=tiles");
  });

  it("die Kachelzone ist deutlich weiter als die Seitenzone — ein Buendel ist kein Strom", () => {
    const rate = (zone: string) =>
      Number(new RegExp(`limit_req_zone [^;]*zone=${zone}:[^;]*rate=(\\d+)r/s`).exec(CONF)?.[1] ?? 0);
    expect(rate("tiles"), "die Kachelzone fehlt oder ist nicht in r/s definiert").toBeGreaterThan(0);
    expect(
      rate("tiles"),
      "die Kachelzone muss die Seitenzone deutlich uebersteigen, sonst war die Trennung sinnlos",
    ).toBeGreaterThanOrEqual(4 * rate("edge"));
  });

  it("sie werden an der Kante gecacht und bei einem Ausfall des Fremddienstes ALT ausgeliefert", () => {
    // Das ist der Teil, der die 84 gemessenen 504er nimmt: antwortet der Radar- oder Kartendienst nicht, bekommt der
    // Besucher die gespeicherte Kachel statt eines grauen Lochs.
    const body = tiles().body;
    expect(body).toContain("proxy_cache tiles_cache");
    expect(body).toMatch(/proxy_cache_use_stale[^;]*http_504/);
    expect(body, "eigene Zone, damit Kacheln die Bauteile nicht verdraengen")
      .not.toContain("proxy_cache static_cache");
  });
});
