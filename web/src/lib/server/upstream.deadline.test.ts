import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ssrFetch,
  SSR_UPSTREAM_MAX_CONCURRENCY,
  __resetUpstreamState,
  __setUpstreamClock,
} from "./upstream";

/**
 * ── `timeoutMs` ist jetzt eine WANDUHR, nicht nur ein Signal ──────────────────────────────────
 *
 * Bis zum 08.10.2026 stand `timeoutMs` ausschliesslich in einem `AbortSignal`, das in das `fetch`
 * gereicht wurde. Sobald `revalidate` gesetzt ist, ist dieses `fetch` aber Nexts Ersatz, und der
 * wartet ZUERST auf `incrementalCache.lock` und `incrementalCache.get` — ohne das Signal zu kennen
 * — und stellt die Anfrage erst danach (belegt in src/isr-path-wedge.test.ts).
 *
 * Diese Datei stellt genau das nach: ein globales `fetch`, das haengt und das Signal IGNORIERT.
 * Das ist nicht konstruiert, es ist Nexts Vorlauf. Am alten Code lief `ssrFetch` dann unbegrenzt;
 * jetzt endet es an der Frist — und gibt seinen Semaphor-Platz dabei zurueck, was der zweite Fall
 * prueft: zwoelf aufgegebene Abrufe ohne Rueckgabe wuerden jeden weiteren Abruf des Prozesses in
 * die Warteschlange legen.
 */

const hangsIgnoringSignal = () => new Promise<Response>(() => {});

describe("ssrFetch — die Frist deckt den GANZEN Aufruf", () => {
  beforeEach(() => {
    __setUpstreamClock(null);
    __resetUpstreamState();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    __resetUpstreamState();
  });

  it("endet an timeoutMs, auch wenn das fetch haengt und das Signal ignoriert", async () => {
    vi.stubGlobal("fetch", vi.fn(hangsIgnoringSignal));
    const t0 = Date.now();
    await expect(ssrFetch("https://api.open-meteo.com/v1/forecast?x=1", { revalidate: 1800, timeoutMs: 150 })).rejects.toThrow();
    const dt = Date.now() - t0;
    expect(dt).toBeLessThan(1500); // am alten Code: nie
  });

  it("gibt den Semaphor-Platz zurueck, wenn die Frist zuschlaegt", async () => {
    vi.stubGlobal("fetch", vi.fn(hangsIgnoringSignal));
    // Den Semaphor exakt fuellen — jeder dieser Abrufe haengt und laeuft in seine Frist.
    const stuck = Array.from({ length: SSR_UPSTREAM_MAX_CONCURRENCY }, () =>
      ssrFetch("https://api.open-meteo.com/v1/forecast?x=1", { revalidate: 1800, timeoutMs: 120 }).catch(() => "expired"),
    );
    expect(await Promise.all(stuck)).toEqual(Array(SSR_UPSTREAM_MAX_CONCURRENCY).fill("expired"));

    // Waeren die Plaetze an den aufgegebenen Abrufen haengen geblieben, kaeme der naechste Aufruf
    // nicht mehr ans Netz, sondern verhungerte in der Warteschlange.
    //
    // Ein ANDERER Endpunkt (`endpointKey` = Host + letztes Pfadsegment), damit der Schalter nicht
    // die Messung macht: die zwoelf Fristablaeufe oben haben den `/forecast`-Eimer geoeffnet, und
    // das soll sie — der dritte Fall unten prueft genau das. Hier geht es um den Semaphor.
    vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 200 })));
    const res = await ssrFetch("https://api.open-meteo.com/v1/air-quality?x=2", { revalidate: 1800, timeoutMs: 1000 });
    expect(res.status).toBe(200);
  }, 15_000);

  it("zaehlt eine abgelaufene Frist wie einen Fehlschlag, damit der Schalter oeffnet", async () => {
    // Fuenf Fehlschlaege (BREAKER_FAILS) muessen den Schalter oeffnen — sonst zahlt jede weitere
    // Anfrage die vollen 150 ms, statt sofort in die Degradierung zu fallen.
    vi.stubGlobal("fetch", vi.fn(hangsIgnoringSignal));
    const url = "https://archive-api.open-meteo.com/v1/archive?x=1";
    for (let i = 0; i < 5; i++) {
      await expect(ssrFetch(url, { revalidate: 1800, timeoutMs: 60 })).rejects.toThrow();
    }
    const t0 = Date.now();
    await expect(ssrFetch(url, { revalidate: 1800, timeoutMs: 60 })).rejects.toThrow(/circuit_open/);
    expect(Date.now() - t0).toBeLessThan(40); // kein Netzversuch mehr
  }, 15_000);
});
