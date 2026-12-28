import { describe, it, expect, beforeEach } from "vitest";
import { guardPaidRoute, readBodyCapped, __resetPaidGuardForTests } from "./paid-guard";
import { isSameRequestOrigin } from "./request-origin";

// The guard defaults (no WEATHERVIO_DATA_* env in the test env): per-IP skipped in
// untrusted mode, global/daily ceilings off. So only the same-origin gate is
// exercised here — the always-on control — plus the streaming body cap.

const req = (headers: Record<string, string>, body?: string): Request =>
  new Request("https://weathervio.com/api/briefs", {
    method: body === undefined ? "GET" : "POST",
    headers,
    ...(body === undefined ? {} : { body }),
  });

describe("guardPaidRoute — same-origin gate", () => {
  beforeEach(() => __resetPaidGuardForTests());

  it("allows a same-origin browser POST (Origin host matches)", async () => {
    const res = await guardPaidRoute(req({ origin: "https://weathervio.com", "x-forwarded-host": "weathervio.com" }, "{}"));
    expect(res).toBeNull();
  });

  it("accepts a trusted proxy's external scheme and port", () => {
    const request = new Request("http://internal:3000/api/briefs", { headers: {
      host: "internal:3000", origin: "https://weathervio.com:8443",
      "x-forwarded-host": "weathervio.com:8443", "x-forwarded-proto": "https",
    } });
    expect(isSameRequestOrigin(request, true)).toBe(true);
    expect(isSameRequestOrigin(request, false)).toBe(false);
  });

  it("rejects browser requests with a different scheme or port", async () => {
    for (const origin of ["http://weathervio.com", "https://weathervio.com:8443"]) {
      expect((await guardPaidRoute(req({ origin }, "{}")))?.status).toBe(403);
    }
  });

  it("ignores an untrusted forwarded host and rejects same-site cross-origin metadata", async () => {
    const request = req({ origin: "https://other.example", "x-forwarded-host": "other.example" }, "{}");
    expect((await guardPaidRoute(request))?.status).toBe(403);
    expect((await guardPaidRoute(req({ "sec-fetch-site": "same-site" }, "{}")))?.status).toBe(403);
  });

  it("rejects a cross-origin Origin with 403", async () => {
    const res = await guardPaidRoute(req({ origin: "https://evil.example", "x-forwarded-host": "weathervio.com" }, "{}"));
    expect(res?.status).toBe(403);
  });

  it("rejects a no-Origin request carrying a cross-site Sec-Fetch-Site with 403", async () => {
    const res = await guardPaidRoute(req({ "sec-fetch-site": "cross-site", "x-forwarded-host": "weathervio.com" }, "{}"));
    expect(res?.status).toBe(403);
  });

  it("allows a genuine server-to-server call (no Origin, no Sec-Fetch)", async () => {
    const res = await guardPaidRoute(req({ "x-forwarded-host": "weathervio.com" }, "{}"));
    expect(res).toBeNull();
  });

  it("allows a same-origin browser GET (no Origin, Sec-Fetch-Site same-origin)", async () => {
    const res = await guardPaidRoute(req({ "sec-fetch-site": "same-origin", "x-forwarded-host": "weathervio.com" }));
    expect(res).toBeNull();
  });
});

describe("readBodyCapped", () => {
  const streamOf = (s: string): Request =>
    new Request("https://weathervio.com/api/briefs", { method: "POST", body: s });

  it("returns the body under the cap", async () => {
    expect(await readBodyCapped(streamOf("hello"), 1024)).toBe("hello");
  });

  it("returns null when the body exceeds the cap (chunked-bypass guard)", async () => {
    const big = "x".repeat(2048);
    expect(await readBodyCapped(streamOf(big), 1024)).toBeNull();
  });
});
