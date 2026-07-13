import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("./db/pool", () => ({ query: vi.fn() }));
import { query } from "./db/pool";
import { recordApiCall, recordView, flush, withApiCounter } from "./api-stats";

const q = vi.mocked(query);
/** params of the last query whose SQL matches `re`. */
function lastParams(re: RegExp): unknown[] | undefined {
  for (let i = q.mock.calls.length - 1; i >= 0; i--) {
    if (re.test(String(q.mock.calls[i][0]))) return q.mock.calls[i][1] as unknown[];
  }
  return undefined;
}

beforeEach(async () => {
  q.mockReset();
  q.mockResolvedValue([] as never);
  await flush(); // drain any leftovers from a previous test
  q.mockClear();
});

describe("recordApiCall + flush — additive aggregation", () => {
  it("aggregates repeated calls of the same endpoint+method into one UPSERT", async () => {
    recordApiCall("/api/x", "GET", true, 10);
    recordApiCall("/api/x", "GET", true, 20);
    recordApiCall("/api/x", "GET", false, 30); // one error
    await flush();
    const p = lastParams(/INSERT INTO api_stats/)!;
    expect(p[0]).toBe("/api/x");
    expect(p[1]).toBe("GET");
    expect(p[2]).toBe("3"); // call_count
    expect(p[3]).toBe("1"); // err_count
    expect(p[4]).toBe(60); // total_ms
  });

  it("keys GET and POST on the same path separately", async () => {
    recordApiCall("/api/y", "GET", true, 5);
    recordApiCall("/api/y", "POST", true, 5);
    await flush();
    const inserts = q.mock.calls.filter((c) => /INSERT INTO api_stats/.test(String(c[0])));
    expect(inserts.length).toBe(2);
  });
});

describe("recordView + flush", () => {
  it("counts view hits into view_stats", async () => {
    recordView("home");
    recordView("home");
    recordView("home");
    await flush();
    const p = lastParams(/INSERT INTO view_stats/)!;
    expect(p[0]).toBe("home");
    expect(p[1]).toBe("3");
  });
});

describe("withApiCounter", () => {
  it("returns the handler's Response and counts a success (status < 500)", async () => {
    const wrapped = withApiCounter("/api/h", "GET", async () => new Response("ok", { status: 200 }));
    const res = await wrapped();
    expect(res.status).toBe(200);
    await flush();
    const p = lastParams(/INSERT INTO api_stats/)!;
    expect(p[2]).toBe("1"); // 1 call
    expect(p[3]).toBe("0"); // 0 errors
  });

  it("counts a 5xx response as an error", async () => {
    const wrapped = withApiCounter("/api/e", "GET", async () => new Response("boom", { status: 503 }));
    await wrapped();
    await flush();
    expect(lastParams(/INSERT INTO api_stats/)![3]).toBe("1"); // err_count
  });

  it("counts a thrown handler as an error and re-throws it unchanged", async () => {
    const boom = new Error("handler failed");
    const wrapped = withApiCounter("/api/t", "GET", async () => {
      throw boom;
    });
    await expect(wrapped()).rejects.toBe(boom);
    await flush();
    expect(lastParams(/INSERT INTO api_stats/)![3]).toBe("1");
  });
});

describe("flush — DB-outage recovery (no counts lost)", () => {
  it("restores deltas when the write fails, then flushes them on the next successful call", async () => {
    recordApiCall("/api/recover", "GET", true, 7);
    q.mockRejectedValueOnce(new Error("db down")); // the INSERT fails
    await flush(); // deferred — counts merged back into pending
    // Next flush succeeds and MUST still carry the count (nothing was lost).
    q.mockResolvedValue([] as never);
    await flush();
    const p = lastParams(/INSERT INTO api_stats/);
    expect(p, "count was lost after a failed flush").toBeDefined();
    expect(p![0]).toBe("/api/recover");
    expect(p![2]).toBe("1");
  });
});
