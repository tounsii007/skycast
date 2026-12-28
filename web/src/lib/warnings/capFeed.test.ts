import { afterEach, describe, expect, it, vi } from "vitest";
import { resolveCapFeed } from "./capFeed";
import { __clearWarnCache } from "./http";
import { WarningSourceError } from "./source-error";
import type { WarnCtx } from "./types";

// Shared CAP-feed resolver (MetService / WMO): index → linked CAP XML → point-in-polygon,
// with a name fallback when an alert carries no geometry.

const okText = (t: string) => new Response(t, { status: 200, headers: { "content-type": "application/xml" } });
const future = new Date(Date.now() + 3 * 3600_000).toISOString();
const past = new Date(Date.now() - 3600_000).toISOString();
const ctx = (over: Partial<WarnCtx> = {}): WarnCtx =>
  ({ country: "NZ", name: "Wellington", admin1: "", lat: 47.5, lon: 11.5, ...over });

// A CAP alert over the square (47..48 lat, 11..12 lon).
const square = "47,11 47,12 48,12 48,11 47,11";
const capAlert = (o: { id: string; expires?: string; polygon?: string; areaDesc?: string; event?: string }) =>
  `<alert><identifier>${o.id}</identifier><info><language>en</language>` +
  `<event>${o.event ?? "Severe Thunderstorm"}</event><severity>Severe</severity>` +
  `<expires>${o.expires ?? future}</expires><headline>${o.event ?? "Severe Thunderstorm"} Warning</headline>` +
  `<area><areaDesc>${o.areaDesc ?? "Test Region"}</areaDesc>` +
  (o.polygon ? `<polygon>${o.polygon}</polygon>` : "") +
  `</area></info></alert>`;

afterEach(() => {
  vi.unstubAllGlobals();
  __clearWarnCache();
});

describe("resolveCapFeed", () => {
  it("retains matched alerts but reports partial coverage when another document fails", async () => {
    vi.stubGlobal("fetch", vi.fn(async (input: string) => {
      if (String(input).endsWith("good.xml")) return okText(capAlert({ id: "good", polygon: square }));
      if (String(input).endsWith("bad.xml")) throw new Error("offline");
      return okText('<feed><link href="https://x/good.xml"/><link href="https://x/bad.xml"/></feed>');
    }));
    await expect(resolveCapFeed("https://x/feed", ctx(), { source: "WMO" }))
      .rejects.toMatchObject({ status: "partial", warnings: [expect.objectContaining({ id: "good" })] });
  });

  it("does not report an all-clear when all linked documents fail", async () => {
    vi.stubGlobal("fetch", vi.fn(async (input: string) => {
      if (String(input).endsWith(".xml")) return new Response("unavailable", { status: 503 });
      return okText('<feed><link href="https://x/bad.xml"/></feed>');
    }));
    await expect(resolveCapFeed("https://x/feed", ctx(), { source: "WMO" }))
      .rejects.toEqual(new WarningSourceError("unavailable"));
  });

  it("reports incomplete coverage when fan-out is capped or a CAP document is invalid", async () => {
    vi.stubGlobal("fetch", vi.fn(async (input: string) => String(input).endsWith(".xml")
      ? okText("<html>upstream error</html>")
      : okText('<feed><link href="https://x/a.xml"/><link href="https://x/b.xml"/></feed>')));
    await expect(resolveCapFeed("https://x/feed", ctx(), { source: "WMO", max: 1 }))
      .rejects.toMatchObject({ status: "unavailable" });
  });

  it("matches an INLINE CAP alert whose polygon contains the point", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => okText(`<feed>${capAlert({ id: "a1", polygon: square })}</feed>`)));
    const out = await resolveCapFeed("https://x/feed", ctx(), { source: "MetService" });
    expect(out).toHaveLength(1);
    expect(out[0]).toMatchObject({ id: "a1", source: "MetService", kind: "thunderstorm" });
  });

  it("dereferences a LINKED CAP document and point-matches it", async () => {
    vi.stubGlobal("fetch", vi.fn(async (i: string | URL | Request) => {
      const u = String(i);
      if (u.endsWith(".xml") && u.includes("alert1")) return okText(capAlert({ id: "L1", polygon: square }));
      return okText(`<feed><entry><link href="https://x/alert1.xml"/></entry></feed>`);
    }));
    const out = await resolveCapFeed("https://x/feed.atom", ctx(), { source: "WMO" });
    expect(out).toHaveLength(1);
    expect(out[0].id).toBe("L1");
  });

  it("does NOT dereference a CROSS-HOST linked CAP document (second-order SSRF guard)", async () => {
    const fetchSpy = vi.fn(async (i: string | URL | Request) => {
      const u = String(i);
      // An internal/other host the poisoned feed tries to make us fetch — must never be hit.
      if (u.includes("169.254.169.254") || u.includes("evil")) return okText(capAlert({ id: "SSRF", polygon: square }));
      return okText(`<feed><entry><link href="http://169.254.169.254/alert.xml"/></entry>` +
        `<entry><link href="https://evil.example/alert.xml"/></entry></feed>`);
    });
    vi.stubGlobal("fetch", fetchSpy);
    const out = await resolveCapFeed("https://x/feed.atom", ctx(), { source: "WMO" });
    expect(out).toEqual([]); // cross-host links dropped → nothing dereferenced/matched
    // Only the index feed itself was fetched; neither malicious link was.
    const fetched = fetchSpy.mock.calls.map((c) => String(c[0]));
    expect(fetched.some((u) => u.includes("169.254") || u.includes("evil"))).toBe(false);
  });

  it("excludes an alert whose polygon does NOT contain the point", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => okText(`<feed>${capAlert({ id: "a1", polygon: square })}</feed>`)));
    const out = await resolveCapFeed("https://x/feed", ctx({ lat: 10, lon: 10 }), { source: "MetService" });
    expect(out).toEqual([]);
  });

  it("excludes an expired alert", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => okText(`<feed>${capAlert({ id: "a1", polygon: square, expires: past })}</feed>`)));
    expect(await resolveCapFeed("https://x/feed", ctx(), { source: "MetService" })).toEqual([]);
  });

  it("falls back to name match when an alert has no geometry", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => okText(`<feed>${capAlert({ id: "a1", areaDesc: "Wellington Region" })}</feed>`)));
    const out = await resolveCapFeed("https://x/feed", ctx(), { source: "MetService" });
    expect(out).toHaveLength(1);
    expect(out[0].id).toBe("a1");
  });

  it("does NOT name-match an unrelated area with no geometry", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => okText(`<feed>${capAlert({ id: "a1", areaDesc: "Auckland" })}</feed>`)));
    expect(await resolveCapFeed("https://x/feed", ctx(), { source: "MetService" })).toEqual([]);
  });
});
