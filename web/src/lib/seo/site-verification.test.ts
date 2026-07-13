import { describe, it, expect, afterEach, vi } from "vitest";
import { siteVerification } from "./site-verification";

const G = "NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION";
const B = "NEXT_PUBLIC_BING_SITE_VERIFICATION";

afterEach(() => vi.unstubAllEnvs());

describe("siteVerification", () => {
  it("is empty when nothing is configured", () => {
    vi.stubEnv(G, "");
    vi.stubEnv(B, "");
    expect(siteVerification()).toEqual({});
  });

  it("emits the Google token when set", () => {
    vi.stubEnv(G, "google-abc123");
    vi.stubEnv(B, "");
    expect(siteVerification()).toEqual({ google: "google-abc123" });
  });

  it("emits the Bing token under msvalidate.01", () => {
    vi.stubEnv(G, "");
    vi.stubEnv(B, "BING-XYZ");
    expect(siteVerification()).toEqual({ other: { "msvalidate.01": "BING-XYZ" } });
  });

  it("emits both when both are set", () => {
    vi.stubEnv(G, "g-token");
    vi.stubEnv(B, "b-token");
    expect(siteVerification()).toEqual({ google: "g-token", other: { "msvalidate.01": "b-token" } });
  });

  it("trims a token pasted with surrounding whitespace/newline", () => {
    vi.stubEnv(G, "  google-token\n");
    expect(siteVerification().google).toBe("google-token");
  });

  it("treats a whitespace-only value as unset", () => {
    vi.stubEnv(G, "   ");
    vi.stubEnv(B, "\n\t");
    expect(siteVerification()).toEqual({});
  });
});
