import { describe, it, expect, afterEach, vi } from "vitest";
import { requireStatsToken } from "./stats-auth";

const reqWith = (auth?: string) =>
  new Request("https://weathervio.com/api/stats", auth === undefined ? undefined : { headers: { authorization: auth } });

afterEach(() => vi.unstubAllEnvs());

describe("requireStatsToken — fail-closed access gate", () => {
  it("is INERT (404, not 401) when STATS_TOKEN is unset — never advertises the endpoint", () => {
    vi.stubEnv("STATS_TOKEN", "");
    const res = requireStatsToken(reqWith("Bearer anything"));
    expect(res).not.toBeNull();
    expect(res!.status).toBe(404);
  });

  it("returns 404 with no token even when NO auth header is sent", () => {
    vi.stubEnv("STATS_TOKEN", "");
    expect(requireStatsToken(reqWith(undefined))!.status).toBe(404);
  });

  it("401s a request with a missing Authorization header", () => {
    vi.stubEnv("STATS_TOKEN", "secret-token-123");
    const res = requireStatsToken(reqWith(undefined));
    expect(res!.status).toBe(401);
  });

  it("401s a wrong token", () => {
    vi.stubEnv("STATS_TOKEN", "secret-token-123");
    expect(requireStatsToken(reqWith("Bearer nope"))!.status).toBe(401);
  });

  it("authorizes (returns null) the exact Bearer token", () => {
    vi.stubEnv("STATS_TOKEN", "secret-token-123");
    expect(requireStatsToken(reqWith("Bearer secret-token-123"))).toBeNull();
  });

  it("does not accept the raw token without the Bearer scheme", () => {
    vi.stubEnv("STATS_TOKEN", "secret-token-123");
    expect(requireStatsToken(reqWith("secret-token-123"))!.status).toBe(401);
  });

  it("marks the 401 body no-store so a proxy can't cache the rejection", async () => {
    vi.stubEnv("STATS_TOKEN", "secret-token-123");
    const res = requireStatsToken(reqWith("Bearer nope"))!;
    expect(res.headers.get("cache-control")).toBe("no-store");
  });

  it("authorizes even when STATS_TOKEN was set with a trailing newline (sloppy .env)", () => {
    // A token pasted into .env often carries a trailing newline. The operator sets the
    // SAME clean value in their client's Bearer header, so the gate must tolerate the
    // env whitespace rather than lock everyone out.
    vi.stubEnv("STATS_TOKEN", "secret-token-123\n");
    expect(requireStatsToken(reqWith("Bearer secret-token-123"))).toBeNull();
  });

  it("rejects a near-miss token (extra chars, not a prefix match)", () => {
    vi.stubEnv("STATS_TOKEN", "secret-token-123");
    // A longer token that shares the prefix must still fail (guards against a
    // prefix/length-based comparison bug).
    expect(requireStatsToken(reqWith("Bearer secret-token-1234"))!.status).toBe(401);
    expect(requireStatsToken(reqWith("Bearer secret-token-12"))!.status).toBe(401);
  });
});
