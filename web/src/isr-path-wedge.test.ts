import { describe, it, expect } from "vitest";
import { createRequire } from "node:module";

/**
 * ── Was an einer Route „pro Replica und pro Pfad" dran ist, und was nicht (08.10.2026) ────────
 *
 * ANLASS. Eine Momentaufnahme aus der Produktion sah so aus: frontend-6 antwortete 95 s GAR NICHT
 * auf /best-time-to-visit/london, lieferte /weather/germany/berlin im selben Moment aber in 84 ms,
 * und frontend-5 lieferte dieselbe URL in 1.295 ms. Der Event-Loop war frei, es hing genau ein
 * Schluessel. Durch nginx: `rt=75.270 ut=75.000, 0.269 us=504, 200`.
 *
 * WIE ES AUSGEGANGEN IST: **ZWEI Defekte mit EINER Signatur**, beide auf denselben zwei Routen,
 * und genau deshalb sah monatelang alles nach demselben aus. Beide sind inzwischen auf dem VPS
 * gemessen worden, von einer Sitzung mit Produktionszugriff.
 *
 *   A) **Der Pfad-Wedge — der Mechanismus unten, und er ist belegt.** Auslösung:
 *      **94 MiB des Redis-Prozesses liegen im Swap** (Host 230 MiB frei, `mem_fragmentation_ratio
 *      0,73`). Ein ISR-`get` auf eine ausgelagerte Seite stockt, `cache-handler.cjs` hatte **kein
 *      `commandTimeout`**, und Nexts Batcher haelt daraufhin jeden weiteren Aufruf auf DIESEM Pfad
 *      fest. Jeder Schritt gemessen: [[redis-liegt-teils-im-swap]]. Der Slowlog beweist dagegen
 *      nichts — er verzeichnet nur AUSGEFUEHRTE Befehle (Spitze 67,9 ms), ein Befehl ohne Antwort
 *      erscheint dort per Konstruktion nicht.
 *
 *   B) **Kein Gesamtbudget je Seite.** `rt` liegt EXAKT auf `proxy_read_timeout 75s`, der Render
 *      wurde also nie fertig: `getClimateBriefDirect` hat kein Budget, waehrend sein proxied
 *      Zwilling `climateBriefSignal` benutzt, und /weather-compare zahlt es fuer zwei Staedte.
 *      Ausgeloest vom MOMENT, nicht vom Pfad — ist das ERA5-Archiv gedrosselt, laufen die
 *      Klimaabrufe in ihre Wiederholungen. [[klimaschwere-ansichten-ohne-gesamtbudget]].
 *
 * WAS AN DER URSPRUENGLICHEN LESART FALSCH WAR, und das ist die eigentliche Lehre: nicht der
 * Mechanismus, sondern die beiden Schluesse, die eine Momentaufnahme nicht traegt.
 *   • „Sitzt DAUERHAFT fest" — nein: dieselben (Replica, Pfad)-Paare antworten ohne Neustart
 *     wieder in 69-1.919 ms. Der Wedge loest sich auf, sobald der eine Aufruf endet.
 *   • „DIESE Replica ist krank" — ein REIHENFOLGE-Artefakt: der ISR-Cache ist ueber Redis GETEILT,
 *     also ist die zweite befragte Replica schnell, ohne den Pfad je gerendert zu haben.
 *     Reihenfolge der Sonde umkehren, bevor man eine Replica krank nennt.
 *
 * WAS DIESE DATEI FESTHAELT: vier Eigenschaften des ausgelieferten Next-Codes, die die naechste
 * „pro Replica und pro Pfad"-Untersuchung abkuerzen.
 *
 *   1. Nexts ISR-`ResponseCache` liegt auf der Route-Modul-Instanz (`route-module.js:620`,
 *      memoisiert) — EINE pro Prozess — und sein `getBatcher` fasst nach dem PFAD zusammen
 *      (`response-cache/index.js:78`). Drei gleichzeitige Anfragen auf einen Pfad = EIN Render,
 *      und alle drei zahlen dessen Dauer. Das ist der VERSTAERKER: ein Render ohne Budget trifft
 *      nicht eine Anfrage, sondern jede gleichzeitige auf demselben Pfad.
 *   2. Das Erste in diesem Batcher ist `await incrementalCache.get(key)` (`index.js:190`) — unser
 *      `cache-handler.cjs`. Jede unbegrenzte Wartestelle dort haette dieselbe Signatur. Der Client
 *      dort hatte als EINZIGER im Projekt kein `commandTimeout` (der eigene Client der Anwendung,
 *      `kv-cache.ts`, setzt 2000 ms seit immer); das ist jetzt zu, auch wenn es nicht der gemessene
 *      Fall war.
 *   3. Nexts Fetch-Cache-Sperre kann GRUNDSAETZLICH nichts ueber Anfragen hinweg ansammeln: die
 *      `IncrementalCache` samt ihrer `locks`-Map wird PRO ANFRAGE gebaut (`next-server.js:591`,
 *      „incremental-cache is request specific"). Das erledigt diesen Kandidaten ein fuer alle Mal.
 *   4. Und der Grund, warum keine erklaerte Frist gegriffen hat: ein `AbortSignal` erreicht die
 *      Cache-Arbeit nicht, die Nexts Ersatz-`fetch` VOR der Anfrage verrichtet. Das gilt auch fuer
 *      jedes kuenftige Budget — es muss ein Timer gegen die Arbeit sein, kein Signal.
 *
 * Vor einer „Zustand sammelt sich an"-Theorie also erst die LEBENSDAUER des Behaelters nachsehen
 * (Punkt 3), und vor einer „diese Replica ist krank"-Theorie die Reihenfolge der Sonde umkehren.
 */

const require_ = createRequire(import.meta.url);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;

const nextPkg = (p: string) => require_.resolve(`next/dist/${p}`);
const ResponseCache = require_(nextPkg("server/response-cache")).default as Any;
const nextServerSrc = require_("node:fs").readFileSync(nextPkg("server/next-server.js"), "utf8") as string;
const routeModuleSrc = require_("node:fs").readFileSync(nextPkg("server/route-modules/route-module.js"), "utf8") as string;
const responseCacheSrc = require_("node:fs").readFileSync(nextPkg("server/response-cache/index.js"), "utf8") as string;
const patchFetchSrc = require_("node:fs").readFileSync(nextPkg("server/lib/patch-fetch.js"), "utf8") as string;

/** Wie weit eine Zusage kommt, bevor `ms` um sind. */
function settledWithin<T>(p: Promise<T>, ms: number): Promise<"settled" | "PENDING"> {
  return Promise.race([
    p.then(() => "settled" as const, () => "settled" as const),
    new Promise<"PENDING">((r) => setTimeout(() => r("PENDING"), ms)),
  ]);
}

const PAGE_ENTRY = {
  value: { kind: "APP_PAGE", html: { toUnchunkedString: async () => "<p>x</p>" }, rscData: Buffer.from("x"), segmentData: new Map(), headers: {}, status: 200 },
  cacheControl: { revalidate: 60, expire: 120 },
};

function cacheCtx(incrementalCache: Any) {
  return { incrementalCache, routeKind: "APP_PAGE", isRoutePPREnabled: false, isFallback: false };
}

describe("Kandidat 1 — Nexts Fetch-Cache-Sperre kann nichts ueber Anfragen hinweg ansammeln", () => {
  it("baut die IncrementalCache samt locks-Map PRO ANFRAGE", () => {
    // Die Konstruktionsstelle sagt es selbst, und sie liegt in getIncrementalCache (pro Anfrage
    // aufgerufen), nicht im Konstruktor des Servers.
    expect(nextServerSrc).toContain("incremental-cache is request specific");
    expect(nextServerSrc).toMatch(/async getIncrementalCache\(\{ requestHeaders \}\) \{[\s\S]{0,2000}?return new _incrementalcache\.IncrementalCache\(/);
    // ... und die Map haengt am Objekt, nicht am Modul.
    const incSrc = require_("node:fs").readFileSync(nextPkg("server/lib/incremental-cache/index.js"), "utf8") as string;
    expect(incSrc).toContain("this.locks = new Map()");
  });

  it("gibt die Sperre im finally zurueck, also auch bei einem Fehler", () => {
    const batcherSrc = require_("node:fs").readFileSync(nextPkg("lib/batcher.js"), "utf8") as string;
    expect(batcherSrc).toMatch(/finally\s*\{\s*this\.pending\.delete\(cacheKey\);/);
  });
});

describe("Kandidat 2 — die ISR-Sperre je Pfad, gegen den ausgelieferten Next-Code", () => {
  it("liegt pro PROZESS (auf der Route-Modul-Instanz) und fasst nach dem PFAD zusammen", () => {
    expect(routeModuleSrc).toMatch(/getResponseCache\(req\) \{\s*if \(!this\.responseCache\)/);
    expect(responseCacheSrc).toMatch(/cacheKeyFn: \(\{ key, isOnDemandRevalidate \}\)=>`\$\{key\}-\$\{isOnDemandRevalidate \? '1' : '0'\}`/);
  });

  it("liest den Cache INNERHALB des Batchers — eine haengende get() haelt den ganzen Pfad", () => {
    // `previousIncrementalCacheEntry = await context.incrementalCache.get(key, …)` steht in
    // handleGet, und handleGet IST die Funktion, die der Batcher unter dem Pfad fuehrt.
    expect(responseCacheSrc).toMatch(/async handleGet\(key, responseGenerator, context, resolve\) \{[\s\S]{0,900}?await context\.incrementalCache\.get\(key, \{/);
  });

  it("haelt alle gleichzeitigen Anfragen EINES Pfades hinter einem Render, andere Pfade nicht", async () => {
    const rc = new ResponseCache(false);
    const cold = { get: async () => null, set: async () => {}, lock: async () => () => {} };
    let generated = 0;
    const stalls = async () => { generated++; await new Promise(() => {}); };
    const answers = async () => { generated++; return PAGE_ENTRY; };

    const london = [1, 2, 3].map(() => rc.get("/best-time-to-visit/london", stalls, cacheCtx(cold)));
    const tromso = rc.get("/best-time-to-visit/tromso", answers, cacheCtx(cold));

    const got = await Promise.all([...london.map((p) => settledWithin(p, 300)), settledWithin(tromso, 300)]);
    expect(got).toEqual(["PENDING", "PENDING", "PENDING", "settled"]);
    // DREI Anfragen auf /london, aber nur EIN Render — das ist die Verstaerkung: wer auch immer
    // zuerst da war, bestimmt die Antwortzeit aller anderen auf genau diesem Pfad.
    expect(generated).toBe(2);
    london.forEach((p) => void p.catch(() => {}));
  });
});

describe("Kandidat 1, zweiter Teil — das Signal des Aufrufers deckt die Cache-Arbeit nicht", () => {
  it("stellt die Anfrage mit unserem Signal ERST nach lock() und get()", () => {
    const lines = patchFetchSrc.split("\n");
    const lineOf = (re: RegExp) => lines.findIndex((l) => re.test(l)) + 1;
    const lock = lineOf(/handleUnlock = await incrementalCache\.lock\(cacheKey\)/);
    const read = lineOf(/await incrementalCache\.get\(cacheKey/);
    // Die einzige Stelle, an der das echte fetch laeuft, liegt in doOriginalFetch …
    const origin = lineOf(/return originFetch\(input, clonedInit\)/);
    // … und doOriginalFetch wird erst NACH den beiden Wartestellen aufgerufen.
    const calls = lines.flatMap((l, i) => (/doOriginalFetch\((false|true), cacheReasonOverride\)/.test(l) ? [i + 1] : []));
    expect(lock).toBeGreaterThan(0);
    expect(read).toBeGreaterThan(lock);
    expect(origin).toBeGreaterThan(0);
    expect(Math.min(...calls)).toBeGreaterThan(read);
    // Daraus folgt: ein `AbortSignal.timeout(ms)`, das in ein `fetch` mit `next: { revalidate }`
    // gereicht wird, deckelt die NETZZEIT und nicht den Aufruf. Siehe src/lib/server/deadline.ts.
  });
});

describe("GEGENPROBE — der ISR-cacheHandler endet, auch wenn Redis stumm bleibt", () => {
  type Handler = { get(k: string): Promise<unknown>; set(k: string, d: unknown, c?: unknown): Promise<void> };
  const mod = require_("../cache-handler.cjs") as { new (o?: unknown): Handler; __test: { setRedis(c: unknown): void; memClear(): void } };

  /** Socket offen, Server antwortet nicht mehr — der Fall, den `connectTimeout` nicht abdeckt. */
  const mute = () => ({
    getBuffer: () => new Promise<never>(() => {}),
    set: () => new Promise<never>(() => {}),
    pipeline: () => ({ sadd() {}, expire() {}, del() {}, exec: () => new Promise<never>(() => {}) }),
    smembers: () => new Promise<never>(() => {}),
    on() {},
  });

  it("der Client auf dem ISR-Pfad setzt ein commandTimeout — wie der der Anwendung", () => {
    const src = require_("node:fs").readFileSync(new URL("../cache-handler.cjs", import.meta.url), "utf8") as string;
    const opts = src.match(/new Redis\(REDIS_URL, \{[\s\S]*?\n\s*\}\)/)?.[0] ?? "";
    expect(opts).toMatch(/commandTimeout:/);
  });

  it("get() und set() loesen auf, statt den Pfad festzuhalten", async () => {
    mod.__test.memClear();
    mod.__test.setRedis(mute());
    const h = new mod({});
    // Die Frist steht auf ISR_CACHE_OP_TIMEOUT_MS (Standard 2000 ms); 3000 ms geben ihr Luft.
    await expect(settledWithin(h.get("/best-time-to-visit/london"), 3000)).resolves.toBe("settled");
    // Fehltreffer, nicht Fehler: Next liest das laut Doku als "nicht im Cache" und rendert neu.
    expect(await h.get("/best-time-to-visit/london")).toBeNull();
    // Und der Schreibvorgang endet ebenfalls. Eine abgelaufene Frist zaehlt dabei wie ein
    // fehlgeschlagener Redis-Schreibvorgang, also legt der Handler die Kopie in die
    // Speicher-Rueckfallebene — dieselbe Zeile, die ihn seit 21.09.2026 NUR als Rueckfall schreibt.
    await expect(settledWithin(h.set("/best-time-to-visit/tokyo", { kind: "APP_PAGE" }, {}), 3000)).resolves.toBe("settled");
    expect(await h.get("/best-time-to-visit/tokyo")).toMatchObject({ value: { kind: "APP_PAGE" } });
    mod.__test.setRedis(null);
  }, 15_000);

  it("und damit haelt eine stumme Redis den Pfad im Batcher nicht mehr fest", async () => {
    mod.__test.memClear();
    mod.__test.setRedis(mute());
    const handler = new mod({});
    const rc = new ResponseCache(false);
    // Genau die Verkettung aus der Produktion: Nexts Batcher ruft unseren Handler als erstes.
    const incremental = {
      get: (k: string) => handler.get(k),
      set: (k: string, v: unknown) => handler.set(k, v, {}),
      lock: async () => () => {},
    };
    const requests = [1, 2, 3].map(() => rc.get("/best-time-to-visit/london", async () => PAGE_ENTRY, cacheCtx(incremental)));
    const got = await Promise.all(requests.map((p) => settledWithin(p, 6000)));
    expect(got).toEqual(["settled", "settled", "settled"]);
    mod.__test.setRedis(null);
  }, 20_000);
});
