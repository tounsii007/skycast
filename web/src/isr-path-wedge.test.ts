import { describe, it, expect } from "vitest";
import { createRequire } from "node:module";

/**
 * ── Warum eine Route pro Replica UND pro Pfad dauerhaft haengen blieb (08.10.2026) ────────────
 *
 * Befund aus der Produktion: frontend-6 antwortete 95 s GAR NICHT auf
 * /best-time-to-visit/london, lieferte /weather/germany/berlin im selben Moment aber in 84 ms,
 * und frontend-5 lieferte dieselbe URL in 1.295 ms. Der Event-Loop war also frei, es hing genau
 * ein Schluessel, und ein Neustart raeumte es ab. Durch nginx sah das so aus:
 * `rt=75.270 ut=75.000, 0.269 us=504, 200` — der erste Upstream lief in proxy_read_timeout 75s,
 * `proxy_next_upstream` holte die gesunde Replica in 269 ms, und der Besucher zahlte die 75 s.
 *
 * Zwei Kandidaten standen zur Wahl. Diese Datei entscheidet sie gegeneinander statt den ersten
 * plausiblen zu nehmen, und zwar gegen den AUSGELIEFERTEN Next-Code, nicht gegen eine Nachbildung.
 *
 * KANDIDAT 1, Nexts Fetch-Cache-Dedup — WIDERLEGT, siehe den ersten Fall unten.
 * `incrementalCache.lock(cacheKey)` kann nichts ueber Anfragen hinweg ansammeln, weil die
 * `IncrementalCache` samt ihrer `locks`-Map PRO ANFRAGE gebaut wird: `next-server.js` sagt es im
 * Kommentar an der Konstruktionsstelle ("incremental-cache is request specific") und tut es.
 *
 * KANDIDAT 2, die ISR-Sperre je Pfad — BESTAETIGT, und sie ist der Verstaerker:
 *   • Nexts `ResponseCache` liegt auf der Route-Modul-Instanz (`route-module.js:620`, memoisiert),
 *     also EINE pro Prozess → "pro Replica".
 *   • Sein `getBatcher` fasst nach dem PFAD zusammen (`response-cache/index.js:78`) → "pro Pfad".
 *   • Das Erste im Batcher ist `await incrementalCache.get(key)` (`index.js:190`), und der
 *     Batcher-Eintrag verschwindet erst, wenn dieser Aufruf zurueckkommt (`batcher.js:57`).
 *
 * Damit ist die URSACHE benannt: `incrementalCache.get` ist unser eigener cache-handler.cjs, und
 * dessen ioredis-Client hatte kein `commandTimeout` — ein abgeschickter Befehl auf einem offenen,
 * aber stummen Socket wartete unbegrenzt (`connectTimeout` deckt nur den Verbindungsaufbau,
 * `maxRetriesPerRequest` nur Wiederholungen nach einem Reconnect). Der eigene Client der
 * Anwendung, src/lib/server/kv-cache.ts, setzt `commandTimeout: 2000` seit immer; der auf dem
 * ISR-Pfad war der einzige ohne.
 *
 * GEGENPROBE: der letzte Fall ist am alten cache-handler.cjs ROT (`get` loest nie auf) und am
 * neuen GRUEN (`get` liefert nach ISR_CACHE_OP_TIMEOUT_MS einen Fehltreffer).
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
