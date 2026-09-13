import { describe, it, expect, vi, afterEach } from "vitest";

// INDEXNOW_KEY is read from the environment; SITE_URL defaults to https://weathervio.com.
// Each case loads a fresh module copy so the env is captured at the state we set.
async function load(key: string | undefined) {
  vi.resetModules();
  if (key === undefined) vi.stubEnv("INDEXNOW_KEY", "");
  else vi.stubEnv("INDEXNOW_KEY", key);
  return import("./indexnow");
}

const VALID = "a".repeat(32); // 32-char valid key

type IndexNowBody = { host: string; key: string; keyLocation: string; urlList: string[] };
/** A fetch mock that captures the parsed IndexNow payload and returns `status`. */
function captureFetch(status: number): { body: () => IndexNowBody } {
  let captured: IndexNowBody;
  vi.stubGlobal("fetch", vi.fn(async (_u: string, init: { body: string }) => {
    captured = JSON.parse(init.body) as IndexNowBody;
    return new Response(null, { status });
  }));
  return { body: () => captured };
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("indexNowConfigured — key validation", () => {
  it("is false when unset", async () => {
    const m = await load(undefined);
    expect(m.indexNowConfigured()).toBe(false);
  });
  it("is true for a valid 32-char key", async () => {
    const m = await load(VALID);
    expect(m.indexNowConfigured()).toBe(true);
  });
  it("accepts a real hex-style key with dashes", async () => {
    const m = await load("1a2b3c4d-5e6f-7a8b-9c0d-1e2f3a4b5c6d");
    expect(m.indexNowConfigured()).toBe(true);
  });
  it("rejects a too-short key (<8)", async () => {
    const m = await load("abc123");
    expect(m.indexNowConfigured()).toBe(false);
  });
  it("tolerates surrounding whitespace from a sloppy .env value", async () => {
    const m = await load(`  ${VALID}\n`);
    expect(m.indexNowConfigured()).toBe(true);
  });
  it("rejects a key with illegal characters", async () => {
    const m = await load("key_with_underscores_and_$$$");
    expect(m.indexNowConfigured()).toBe(false);
  });
});

describe("indexNowKeyLocation", () => {
  it("points at /indexnow-key.txt on the canonical host", async () => {
    const m = await load(VALID);
    expect(m.indexNowKeyLocation()).toBe("https://weathervio.com/indexnow-key.txt");
  });
});

describe("submitIndexNow", () => {
  it("no-ops (skipped) when the key is unset — never calls fetch", async () => {
    const m = await load(undefined);
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    const r = await m.submitIndexNow(["https://weathervio.com/a"]);
    expect(r.ok).toBe(false);
    expect(r.submitted).toBe(0);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("drops cross-host URLs and keeps only same-host ones", async () => {
    const m = await load(VALID);
    const cap = captureFetch(200);
    const r = await m.submitIndexNow([
      "https://weathervio.com/weather/germany/berlin",
      "https://evil.example.com/x",
      "https://sub.weathervio.com/y", // different host → dropped
    ]);
    expect(r.ok).toBe(true);
    expect(cap.body().urlList).toEqual(["https://weathervio.com/weather/germany/berlin"]);
  });

  it("de-duplicates URLs", async () => {
    const m = await load(VALID);
    const cap = captureFetch(200);
    const r = await m.submitIndexNow([
      "https://weathervio.com/a",
      "https://weathervio.com/a",
      "https://weathervio.com/b",
    ]);
    expect(r.submitted).toBe(2);
    expect(cap.body().urlList).toEqual(["https://weathervio.com/a", "https://weathervio.com/b"]);
  });

  it("caps the batch at 10,000 URLs", async () => {
    const m = await load(VALID);
    vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { status: 200 })));
    const many = Array.from({ length: 10_500 }, (_, i) => `https://weathervio.com/p/${i}`);
    const r = await m.submitIndexNow(many);
    expect(r.submitted).toBe(10_000);
  });

  it("returns skipped when nothing is a valid same-host URL", async () => {
    const m = await load(VALID);
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    const r = await m.submitIndexNow(["not a url", "https://other.com/x"]);
    expect(r.ok).toBe(false);
    expect(r.submitted).toBe(0);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("sends host + key + keyLocation in the payload", async () => {
    const m = await load(VALID);
    const cap = captureFetch(200);
    await m.submitIndexNow(["https://weathervio.com/a"]);
    expect(cap.body().host).toBe("weathervio.com");
    expect(cap.body().key).toBe(VALID);
    expect(cap.body().keyLocation).toBe("https://weathervio.com/indexnow-key.txt");
  });

  it("treats 202 as accepted and non-2xx as failure", async () => {
    const m = await load(VALID);
    vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { status: 202 })));
    expect((await m.submitIndexNow(["https://weathervio.com/a"])).ok).toBe(true);

    vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { status: 403 })));
    expect((await m.submitIndexNow(["https://weathervio.com/a"])).ok).toBe(false);
  });

  it("logs every outcome: info on accept, warn with the response body on rejection", async () => {
    const m = await load(VALID);
    const info = vi.spyOn(console, "info").mockImplementation(() => {});
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { status: 202 })));
    await m.submitIndexNow(["https://weathervio.com/a", "https://weathervio.com/b"]);
    expect(info).toHaveBeenCalledWith("[indexnow] status=202 submitted=2 host=weathervio.com");

    vi.stubGlobal("fetch", vi.fn(async () => new Response("Key not valid", { status: 403 })));
    await m.submitIndexNow(["https://weathervio.com/a"]);
    expect(warn).toHaveBeenCalledWith('[indexnow] status=403 submitted=1 host=weathervio.com body="Key not valid"');
    info.mockRestore();
    warn.mockRestore();
  });

  it("rejects a http URL when the site is https (protocol must match)", async () => {
    const m = await load(VALID);
    const fetchSpy = vi.fn(async () => new Response(null, { status: 200 }));
    vi.stubGlobal("fetch", fetchSpy);
    const r = await m.submitIndexNow(["http://weathervio.com/insecure"]);
    // Submitting an http URL for an https property is wrong — it must be filtered out.
    expect(r.submitted).toBe(0);
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
