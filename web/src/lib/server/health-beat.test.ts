import { existsSync, mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

// Der Logger schreibt in Dateien; hier interessiert nur, DASS er nicht stoert.
vi.mock("@/lib/server-logger", () => ({ logApp: vi.fn(), logError: vi.fn() }));

const http = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock("node:http", () => ({ get: http.get }));

type Outcome =
  | { kind: "status"; status: number }
  | { kind: "error" }
  | { kind: "hang" } // Kopfzeilen kommen nie: nur das Socket-Zeitlimit kann das aufloesen
  | { kind: "bodyHang"; status: number }; // Kopfzeilen da, Rumpf endet nicht

/**
 * Ein `http.get`-Doppelgaenger. Entscheidend ist, dass er das Zeitlimit WIRKLICH als Rueckruf
 * fuehrt — damit der Test die Zusage pruefen kann, dass ein haengender Rumpf aufgeloest wird und
 * nicht als Schlag durchgeht.
 */
function stubHttp(outcome: Outcome): { timeouts: number[]; destroyed: () => number } {
  const timeouts: number[] = [];
  let destroyed = 0;
  http.get.mockImplementation(
    (_url: string, cb: (res: Record<string, unknown>) => void): Record<string, unknown> => {
      const handlers: Record<string, Array<() => void>> = {};
      const req = {
        setTimeout: (ms: number, fn: () => void) => {
          timeouts.push(ms);
          if (outcome.kind === "hang" || outcome.kind === "bodyHang") setImmediate(fn);
          return req;
        },
        destroy: () => {
          destroyed += 1;
        },
        on: (evt: string, fn: () => void) => {
          (handlers[evt] ||= []).push(fn);
          if (evt === "error" && outcome.kind === "error") setImmediate(fn);
          return req;
        },
      };
      if (outcome.kind === "status" || outcome.kind === "bodyHang") {
        setImmediate(() => {
          const resHandlers: Record<string, Array<() => void>> = {};
          cb({
            statusCode: outcome.status,
            resume: () => undefined,
            on: (evt: string, fn: () => void) => {
              (resHandlers[evt] ||= []).push(fn);
              if (evt === "end" && outcome.kind === "status") setImmediate(fn);
            },
          });
        });
      }
      return req;
    },
  );
  return { timeouts, destroyed: () => destroyed };
}

async function freshStart(env: Record<string, string> = {}): Promise<{
  tick: () => Promise<void>;
  fire: () => void;
  settle: () => Promise<void>;
  dir: string;
  file: string;
}> {
  vi.resetModules();
  const dir = mkdtempSync(join(tmpdir(), "beat-"));
  const file = join(dir, "beat");
  for (const [k, v] of Object.entries({ PORT: "3000", ...env, HEALTH_BEAT_FILE: file })) {
    vi.stubEnv(k, v);
  }
  // Den Timer abfangen statt stellen: `vi.useFakeTimers()` wuerde auch die setImmediate-Kette des
  // Doppelgaengers anhalten, und dann prueft der Test nur noch seine eigene Verdrahtung.
  const timers: Array<() => void> = [];
  vi.spyOn(global, "setInterval").mockImplementation(((fn: () => void) => {
    timers.push(fn);
    return { unref: () => undefined } as unknown as NodeJS.Timeout;
  }) as unknown as typeof setInterval);

  const { startHealthBeat } = await import("./health-beat");
  startHealthBeat();
  expect(timers).toHaveLength(1);

  const settle = async (): Promise<void> => {
    for (let i = 0; i < 8; i += 1) await new Promise((r) => setImmediate(r));
  };
  const fire = (): void => timers[0]();
  return { tick: async () => { fire(); await settle(); }, fire, settle, dir, file };
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  http.get.mockReset();
});

describe("health beat", () => {
  it("schreibt den Zeitstempel erst nach einer 2xx-Antwort auf /api/healthz", async () => {
    stubHttp({ kind: "status", status: 200 });
    const { tick, file } = await freshStart();

    // Vor dem ersten Schlag gibt es nichts zu bezeugen: register() laeuft, bevor der Server lauscht.
    expect(existsSync(file)).toBe(false);
    await tick();

    expect(http.get).toHaveBeenCalledTimes(1);
    expect(String(http.get.mock.calls[0][0])).toBe("http://127.0.0.1:3000/api/healthz");
    const written = Number(readFileSync(file, "utf8").trim());
    expect(Number.isInteger(written)).toBe(true);
    expect(Math.abs(written - Math.floor(Date.now() / 1000))).toBeLessThan(5);
  });

  // DAS IST DER UNTERSCHIED ZU EINEM NACKTEN TIMER-HERZSCHLAG: ein laufender Timer genuegt nicht,
  // und eine Antwort allein auch nicht.
  it("schreibt NICHT, wenn die Route 5xx antwortet", async () => {
    stubHttp({ kind: "status", status: 503 });
    const { tick, file } = await freshStart();
    await tick();
    expect(http.get).toHaveBeenCalledTimes(1);
    expect(existsSync(file)).toBe(false);
  });

  it("schreibt NICHT, wenn die Verbindung scheitert", async () => {
    stubHttp({ kind: "error" });
    const { tick, file } = await freshStart();
    await tick();
    expect(existsSync(file)).toBe(false);
  });

  it("schreibt NICHT, wenn die Anfrage in das Socket-Zeitlimit laeuft", async () => {
    const stub = stubHttp({ kind: "hang" });
    const { tick, file } = await freshStart({ HEALTH_BEAT_TIMEOUT_MS: "1234" });
    await tick();
    expect(stub.timeouts).toEqual([1234]);
    expect(stub.destroyed()).toBe(1);
    expect(existsSync(file)).toBe(false);
  });

  it("schreibt NICHT, wenn die Kopfzeilen da sind und der Rumpf haengt", async () => {
    stubHttp({ kind: "bodyHang", status: 200 });
    const { tick, file } = await freshStart();
    await tick();
    expect(existsSync(file)).toBe(false);
  });

  it("laesst keine halb geschriebene Datei zurueck (atomar umbenannt)", async () => {
    stubHttp({ kind: "status", status: 200 });
    const { tick, dir } = await freshStart();
    await tick();
    expect(readdirSync(dir).sort()).toEqual(["beat"]);
  });

  it("stapelt keine Selbstaufrufe: ein haengender Schlag verdraengt den naechsten nicht", async () => {
    stubHttp({ kind: "hang" }); // loest sich nur ueber das Zeitlimit auf
    const { fire, settle } = await freshStart({ HEALTH_BEAT_TIMEOUT_MS: "999999" });
    // `hang` feuert das Zeitlimit per setImmediate; fuer diesen Test soll es NICHT aufloesen.
    http.get.mockImplementation(() => ({
      setTimeout: () => undefined,
      destroy: () => undefined,
      on: () => undefined,
    }));
    fire();
    await settle();
    fire();
    fire();
    await settle();
    expect(http.get).toHaveBeenCalledTimes(1);
  });
});
