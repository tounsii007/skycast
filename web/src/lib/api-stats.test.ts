import { describe, it, expect, vi, beforeEach } from "vitest";

// Java-only telemetry: api-stats flushes exclusively through the Java client (no node-postgres).
vi.mock("./api/stats", () => ({
  recordApiStats: vi.fn(async () => true),
  recordViewStats: vi.fn(async () => true),
  getApiStats: vi.fn(async () => null),
  getViewStats: vi.fn(async () => null),
}));
import { recordApiStats, recordViewStats, type ApiDeltaJson, type ViewDeltaJson } from "./api/stats";
import { recordApiCall, recordView, flush, withApiCounter } from "./api-stats";

const api = vi.mocked(recordApiStats);
const views = vi.mocked(recordViewStats);

/** rows of the most recent flush POST to the Java store. */
function lastApiRows(): ApiDeltaJson[] | undefined {
  const c = api.mock.calls;
  return c.length ? c[c.length - 1][0] : undefined;
}
function lastViewRows(): ViewDeltaJson[] | undefined {
  const c = views.mock.calls;
  return c.length ? c[c.length - 1][0] : undefined;
}
const findEp = (rows: ApiDeltaJson[] | undefined, endpoint: string) => rows?.find((r) => r.endpoint === endpoint);

beforeEach(async () => {
  api.mockReset();
  api.mockResolvedValue(true);
  views.mockReset();
  views.mockResolvedValue(true);
  await flush(); // drain any leftovers from a previous test
  api.mockClear();
  views.mockClear();
});

describe("recordApiCall + flush — additive aggregation", () => {
  it("aggregates repeated calls of the same endpoint+method into one delta", async () => {
    recordApiCall("/api/x", "GET", true, 10);
    recordApiCall("/api/x", "GET", true, 20);
    recordApiCall("/api/x", "GET", false, 30); // one error
    await flush();
    const r = findEp(lastApiRows(), "/api/x")!;
    expect(r.method).toBe("GET");
    expect(r.calls).toBe(3);
    expect(r.errs).toBe(1);
    expect(r.totalMs).toBe(60);
  });

  it("keys GET and POST on the same path separately", async () => {
    recordApiCall("/api/y", "GET", true, 5);
    recordApiCall("/api/y", "POST", true, 5);
    await flush();
    const rows = (lastApiRows() ?? []).filter((r) => r.endpoint === "/api/y");
    expect(rows.length).toBe(2);
  });
});

describe("recordView + flush", () => {
  it("counts view hits into one view delta", async () => {
    recordView("home");
    recordView("home");
    recordView("home");
    await flush();
    const r = (lastViewRows() ?? []).find((v) => v.view === "home")!;
    expect(r.hits).toBe(3);
  });
});

describe("withApiCounter", () => {
  it("returns the handler's Response and counts a success (status < 500)", async () => {
    const wrapped = withApiCounter("/api/h", "GET", async () => new Response("ok", { status: 200 }));
    const res = await wrapped();
    expect(res.status).toBe(200);
    await flush();
    const r = findEp(lastApiRows(), "/api/h")!;
    expect(r.calls).toBe(1);
    expect(r.errs).toBe(0);
  });

  it("counts a 5xx response as an error", async () => {
    const wrapped = withApiCounter("/api/e", "GET", async () => new Response("boom", { status: 503 }));
    await wrapped();
    await flush();
    expect(findEp(lastApiRows(), "/api/e")!.errs).toBe(1);
  });

  it("counts a thrown handler as an error and re-throws it unchanged", async () => {
    const boom = new Error("handler failed");
    const wrapped = withApiCounter("/api/t", "GET", async () => {
      throw boom;
    });
    await expect(wrapped()).rejects.toBe(boom);
    await flush();
    expect(findEp(lastApiRows(), "/api/t")!.errs).toBe(1);
  });
});

describe("flush — backend-outage recovery (no counts lost)", () => {
  it("restores deltas when the write fails, then flushes them on the next successful call", async () => {
    recordApiCall("/api/recover", "GET", true, 7);
    api.mockResolvedValueOnce(false); // the flush POST fails
    await flush(); // deferred — counts merged back into pending
    // Next flush succeeds and MUST still carry the count (nothing was lost).
    api.mockResolvedValue(true);
    await flush();
    const r = findEp(lastApiRows(), "/api/recover");
    expect(r, "count was lost after a failed flush").toBeDefined();
    expect(r!.calls).toBe(1);
  });
});
