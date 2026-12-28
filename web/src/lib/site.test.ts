import { describe, expect, it } from "vitest";
import { normalizeSiteUrl, SITE_URL } from "./site";

describe("normalizeSiteUrl", () => {
  it("upgrades an http public origin to https in production", () => {
    expect(normalizeSiteUrl("http://weathervio.com", "production")).toBe("https://weathervio.com");
    expect(normalizeSiteUrl("http://www.weathervio.com/", "production")).toBe(
      "https://www.weathervio.com",
    );
  });

  it("leaves https and non-production origins untouched", () => {
    expect(normalizeSiteUrl("https://weathervio.com", "production")).toBe("https://weathervio.com");
    expect(normalizeSiteUrl("http://weathervio.com", "development")).toBe("http://weathervio.com");
    expect(normalizeSiteUrl("http://weathervio.com", undefined)).toBe("http://weathervio.com");
  });

  it("keeps localhost http even in production", () => {
    expect(normalizeSiteUrl("http://localhost:3005", "production")).toBe("http://localhost:3005");
    expect(normalizeSiteUrl("http://127.0.0.1:3005/", "production")).toBe("http://127.0.0.1:3005");
  });

  it("SITE_URL itself never advertises an http public origin in production builds", () => {
    if (process.env.NODE_ENV === "production") {
      expect(SITE_URL.startsWith("http://")).toBe(false);
    }
  });
});
