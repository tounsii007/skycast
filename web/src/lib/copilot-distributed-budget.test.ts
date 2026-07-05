import { describe, it, expect, beforeAll, afterAll } from "vitest";

// Integration test for the cross-instance copilot budget. It needs a real Redis, so it
// only runs when TEST_REDIS_URL is provided (CI-safe: skipped otherwise). Locally:
//   docker run -d -p 6399:6379 redis:7-alpine
//   TEST_REDIS_URL=redis://localhost:6399 npx vitest run copilot-distributed-budget
const REDIS = process.env.TEST_REDIS_URL;

describe.skipIf(!REDIS)("distributedBudget (shared Redis store)", () => {
  let distributedBudget: (rpm: number, daily: number) => Promise<string>;
  let close: () => Promise<void>;

  beforeAll(async () => {
    process.env.REDIS_URL = REDIS!;
    const mod = await import("./copilot-distributed-budget");
    distributedBudget = mod.distributedBudget;
    close = mod.__closeDistributedBudget;
  });

  afterAll(async () => {
    if (close) await close();
  });

  it("enforces the per-minute cap across calls (the multi-instance backstop)", async () => {
    // rpm=3: the 4th+ request in the same minute is rejected — even though a single
    // process's in-memory limiter would still allow it. This is the shared-store win.
    const out: string[] = [];
    for (let i = 0; i < 5; i++) out.push(await distributedBudget(3, 1_000_000));
    expect(out.slice(0, 3)).toEqual(["ok", "ok", "ok"]);
    expect(out[3]).toBe("minute");
    expect(out[4]).toBe("minute");
  });

  it("enforces the hard daily ceiling", async () => {
    // The day counter already holds the 5 hits from the test above; with dailyMax=2 the
    // next call is over the daily ceiling → 'daily' (denial-of-wallet stop across instances).
    expect(await distributedBudget(1_000_000, 2)).toBe("daily");
  });

  it("fails OPEN when Redis is unreachable (availability > strictness)", async () => {
    // close() resets the memoized client, so the next call reconnects to the new (dead)
    // URL. A Redis blip must never break the copilot route → expect 'ok' despite the cap.
    await close();
    process.env.REDIS_URL = "redis://127.0.0.1:6398"; // nothing listening
    expect(await distributedBudget(1, 1)).toBe("ok");
    await close();
  });
});
