import { describe, it, expect } from "vitest";
import { viewMetadata } from "./view-meta";
import { SITE_URL, SITE_NAME } from "@/lib/site";

describe("viewMetadata — app-view metadata builder", () => {
  it("sets a self-canonical and matching OG/Twitter text (no image by default)", () => {
    const m = viewMetadata({ title: "Radar", description: "Live radar", path: "/map" });
    expect(m.alternates?.canonical).toBe(`${SITE_URL}/map`);
    // x-default + en hreflang cluster is always emitted (self-canonical consolidation).
    expect(m.alternates?.languages).toEqual({ "x-default": `${SITE_URL}/map`, en: `${SITE_URL}/map` });
    expect(m.title).toBe("Radar");
    expect((m.openGraph as { url?: string }).url).toBe(`${SITE_URL}/map`);
    expect((m.openGraph as { siteName?: string }).siteName).toBe(SITE_NAME);
    expect((m.openGraph as { images?: unknown }).images).toBeUndefined();
    expect((m.twitter as { card?: string }).card).toBe("summary_large_image");
    // OG + Twitter titles/descriptions stay in lockstep (never diverge).
    expect((m.twitter as { title?: string }).title).toBe((m.openGraph as { title?: string }).title);
  });

  it("attaches a 1200×630 /og/view image to BOTH OG and Twitter when og is given", () => {
    const m = viewMetadata({
      title: "Aviation", description: "METAR", path: "/aviation",
      og: { eyebrow: "Pro tools", title: "Aviation weather", subtitle: "VFR / IFR & ceilings" },
    });
    const og = (m.openGraph as { images?: { url: string; width: number; height: number }[] }).images!;
    const tw = (m.twitter as { images?: { url: string }[] }).images!;
    expect(og).toHaveLength(1);
    expect(og[0]).toMatchObject({ width: 1200, height: 630 });
    expect(tw[0].url).toBe(og[0].url); // same image on both cards
  });

  it("URL-encodes the og params (spaces, ampersands, slashes) so the image URL is valid", () => {
    const m = viewMetadata({
      title: "T", description: "D", path: "/x",
      og: { eyebrow: "a & b", title: "VFR/IFR", subtitle: "wind + gusts" },
    });
    const url = (m.openGraph as { images?: { url: string }[] }).images![0].url;
    expect(url.startsWith(`${SITE_URL}/og/view?`)).toBe(true);
    expect(url).toContain("eyebrow=a%20%26%20b");
    expect(url).toContain("title=VFR%2FIFR");
    expect(url).toContain("subtitle=wind%20%2B%20gusts");
    expect(url).not.toMatch(/\s/); // no raw spaces → valid URL
  });
});
