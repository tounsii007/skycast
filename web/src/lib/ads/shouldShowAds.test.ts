import { describe, it, expect, afterEach, vi } from "vitest";

// The ad config reads NEXT_PUBLIC_* into module consts at load time, so each env
// permutation needs a fresh module copy.
const FULL = {
  NEXT_PUBLIC_WEATHERVIO_ADS_ENABLED: "true",
  NEXT_PUBLIC_WEATHERVIO_ADSENSE_CLIENT_ID: "ca-pub-1234567890123456",
  NEXT_PUBLIC_WEATHERVIO_ADSENSE_SLOT_BANNER: "1234567890",
} as const;

async function load(env: Record<string, string>) {
  vi.resetModules();
  for (const [k, v] of Object.entries(env)) vi.stubEnv(k, v);
  return import("./shouldShowAds");
}

afterEach(() => vi.unstubAllEnvs());

describe("shouldShowAds — fail-closed ad gate", () => {
  it("SECURITY: a premium user never sees ads, even fully configured", async () => {
    const { shouldShowAds } = await load(FULL);
    expect(shouldShowAds({ isPremium: true })).toBe(false);
    expect(shouldShowAds({ isPremium: true, format: "banner", pageType: "city-weather" })).toBe(false);
  });

  it("shows an ad for a non-premium user when fully configured", async () => {
    const { shouldShowAds } = await load(FULL);
    expect(shouldShowAds({ format: "banner" })).toBe(true);
    expect(shouldShowAds({})).toBe(true);
  });

  it("THIN-CONTENT: a page passing adsAllowed:false never shows ads, even fully configured", async () => {
    const { shouldShowAds } = await load(FULL);
    // The thin long-tail gate (AdSense low-value-content policy).
    expect(shouldShowAds({ adsAllowed: false })).toBe(false);
    expect(shouldShowAds({ adsAllowed: false, format: "banner", pageType: "city-weather" })).toBe(false);
    // undefined / true are unaffected (strong pages keep ads).
    expect(shouldShowAds({ adsAllowed: true, format: "banner" })).toBe(true);
    expect(shouldShowAds({ format: "banner" })).toBe(true);
  });

  it("is off when the master switch is not the trimmed literal \"true\"", async () => {
    for (const v of ["false", "1", "yes", "TRUE", "", "on"]) {
      const { shouldShowAds } = await load({ ...FULL, NEXT_PUBLIC_WEATHERVIO_ADS_ENABLED: v });
      expect(shouldShowAds({ format: "banner" }), `enabled=${JSON.stringify(v)}`).toBe(false);
    }
  });

  it("tolerates surrounding whitespace on the master switch (trimmed)", async () => {
    // The config trims env values, so a sloppy "true\n" / " true " still enables ads —
    // consistent with the trim-hardening used across the SEO/auth layer.
    for (const v of ["true ", "  true", "true\n"]) {
      const { shouldShowAds } = await load({ ...FULL, NEXT_PUBLIC_WEATHERVIO_ADS_ENABLED: v });
      expect(shouldShowAds({ format: "banner" }), `enabled=${JSON.stringify(v)}`).toBe(true);
    }
  });

  it("falls back to the built-in publisher id when the env var is absent or blank", async () => {
    // The publisher id is the ONE value in adConfig with a real default (see the comment on
    // DEFAULT_ADSENSE_CLIENT_ID): it is public, it must match /ads.txt and every
    // <ins data-ad-client> byte for byte, and defaulting it to "" used to make a forgotten
    // build arg silently strip the AdSense loader from the whole site. So "no publisher id"
    // is no longer a reachable state — an empty env var resolves to the built-in id, and ads
    // stay gated by ADS_ENABLED and the per-format slot ids instead.
    for (const v of ["", "   "]) {
      const cfg = await load({ ...FULL, NEXT_PUBLIC_WEATHERVIO_ADSENSE_CLIENT_ID: v });
      const { ADSENSE_CLIENT_ID } = await import("./adConfig");
      expect(ADSENSE_CLIENT_ID, `env=${JSON.stringify(v)}`).toBe("ca-pub-2680086583238027");
      expect(cfg.shouldShowAds({ format: "banner" }), `env=${JSON.stringify(v)}`).toBe(true);
    }
  });

  it("lets an explicit publisher id env var override the built-in default", async () => {
    await load({ ...FULL, NEXT_PUBLIC_WEATHERVIO_ADSENSE_CLIENT_ID: "ca-pub-9999999999999999" });
    const { ADSENSE_CLIENT_ID } = await import("./adConfig");
    expect(ADSENSE_CLIENT_ID).toBe("ca-pub-9999999999999999");
  });

  it("is off for a named format whose slot id is missing", async () => {
    const { shouldShowAds } = await load({ ...FULL, NEXT_PUBLIC_WEATHERVIO_ADSENSE_SLOT_BANNER: "" });
    expect(shouldShowAds({ format: "banner" })).toBe(false);
    // …but a format WITH a slot (rectangle here) is unaffected by the missing banner slot.
    const withRect = await load({ ...FULL, NEXT_PUBLIC_WEATHERVIO_ADSENSE_SLOT_RECTANGLE: "9999999999" });
    expect(withRect.shouldShowAds({ format: "rectangle" })).toBe(true);
  });

  it("isAdFormatConfigured requires enabled + id + that format's slot", async () => {
    const { isAdFormatConfigured } = await load(FULL);
    expect(isAdFormatConfigured("banner")).toBe(true);
    expect(isAdFormatConfigured("rectangle")).toBe(false); // no rectangle slot in FULL

    const off = await load({ ...FULL, NEXT_PUBLIC_WEATHERVIO_ADS_ENABLED: "false" });
    expect(off.isAdFormatConfigured("banner")).toBe(false);
  });
});
