import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { cachedText, cachedJson, __clearWarnCache, UA } from "./http";

const textRes = (body: string, status = 200) =>
  new Response(body, { status, headers: { "content-type": "text/plain" } });

let fetchMock: ReturnType<typeof vi.fn>;
beforeEach(() => {
  __clearWarnCache();
  fetchMock = vi.fn(async () => textRes("OK"));
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

const headersOf = (call = 0) => (fetchMock.mock.calls[call][1] as RequestInit).headers as Record<string, string>;

describe("cachedText — TTL cache", () => {
  it("serves a warm hit within the TTL (one network call for two reads)", async () => {
    await cachedText("https://feed/a");
    await cachedText("https://feed/a");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("refetches when the entry is older than the TTL (ttlMs:0 → always fresh)", async () => {
    await cachedText("https://feed/a", { ttlMs: 0 });
    await cachedText("https://feed/a", { ttlMs: 0 });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("does not even store a ttlMs:0 body (nobody would ever read it)", async () => {
    await cachedText("https://feed/a", { ttlMs: 0 });
    await cachedText("https://feed/a"); // default TTL: must MISS, because nothing was stored
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("caches DIFFERENT urls independently", async () => {
    await cachedText("https://feed/a");
    await cachedText("https://feed/b");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("throws on a non-ok response AND does NOT cache the failure", async () => {
    fetchMock.mockResolvedValueOnce(textRes("boom", 503));
    await expect(cachedText("https://feed/x")).rejects.toThrow(/→ 503/);
    // A failure must not be cached — the next call retries and can succeed.
    fetchMock.mockResolvedValueOnce(textRes("recovered"));
    expect(await cachedText("https://feed/x")).toBe("recovered");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("__clearWarnCache forces a refetch", async () => {
    await cachedText("https://feed/a");
    __clearWarnCache();
    await cachedText("https://feed/a");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});

describe("cachedText — headers", () => {
  it("always sends the descriptive User-Agent", async () => {
    await cachedText("https://feed/a");
    expect(headersOf()["User-Agent"]).toBe(UA);
  });
  it("sets Accept only when requested", async () => {
    await cachedText("https://feed/a");
    expect(headersOf()["Accept"]).toBeUndefined();
    __clearWarnCache();
    await cachedText("https://feed/b", { accept: "application/cap+xml" });
    expect(headersOf(1)["Accept"]).toBe("application/cap+xml");
  });
  it("merges caller headers over the defaults", async () => {
    await cachedText("https://feed/a", { headers: { "X-Token": "t" } });
    expect(headersOf()["X-Token"]).toBe("t");
    expect(headersOf()["User-Agent"]).toBe(UA);
  });
});

describe("cachedJson", () => {
  it("parses a JSON body and requests application/json", async () => {
    fetchMock.mockResolvedValue(textRes(JSON.stringify({ ok: 1, items: [1, 2] })));
    const data = await cachedJson<{ ok: number; items: number[] }>("https://feed/j");
    expect(data).toEqual({ ok: 1, items: [1, 2] });
    expect(headersOf()["Accept"]).toBe("application/json");
  });
  it("throws on malformed JSON (never returns a half-parsed value)", async () => {
    fetchMock.mockResolvedValue(textRes("<html>not json</html>"));
    await expect(cachedJson("https://feed/bad")).rejects.toBeInstanceOf(SyntaxError);
  });
});
