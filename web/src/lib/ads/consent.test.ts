// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { getConsent, setConsent, applyConsentMode } from "./consent";

type GtagEntry = [string, string, Record<string, string>];
/** The payload of the LAST `consent`/`update` gtag call pushed to dataLayer. */
function lastConsentUpdate(): Record<string, string> | undefined {
  const dl = (window as unknown as { dataLayer?: unknown[] }).dataLayer ?? [];
  for (let i = dl.length - 1; i >= 0; i--) {
    const e = dl[i] as GtagEntry;
    if (Array.isArray(e) && e[0] === "consent" && e[1] === "update") return e[2];
  }
  return undefined;
}
const npa = () => (window as unknown as { adsbygoogle?: { requestNonPersonalizedAds?: number } }).adsbygoogle?.requestNonPersonalizedAds;

beforeEach(() => {
  localStorage.clear();
  (window as unknown as { dataLayer?: unknown[] }).dataLayer = undefined;
  (window as unknown as { adsbygoogle?: unknown }).adsbygoogle = undefined;
});
afterEach(() => vi.restoreAllMocks());

describe("getConsent", () => {
  it("is null until the visitor chooses (banner should show)", () => {
    expect(getConsent()).toBeNull();
  });
  it("round-trips a valid stored choice", () => {
    setConsent("all");
    expect(getConsent()).toBe("all");
    setConsent("essential");
    expect(getConsent()).toBe("essential");
  });
  it("rejects a corrupt / unexpected stored value", () => {
    localStorage.setItem("weathervio-consent", "yes-please");
    expect(getConsent()).toBeNull();
  });
  it("survives localStorage throwing (private mode) → null, no throw", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    expect(getConsent()).toBeNull();
  });
});

describe("applyConsentMode — Google Consent Mode v2 bridge", () => {
  it('grants ad signals for "all" but ALWAYS keeps analytics denied', () => {
    applyConsentMode("all");
    const u = lastConsentUpdate()!;
    expect(u.ad_storage).toBe("granted");
    expect(u.ad_user_data).toBe("granted");
    expect(u.ad_personalization).toBe("granted");
    // Privacy invariant: analytics storage is hardwired denied regardless of choice.
    expect(u.analytics_storage).toBe("denied");
    // With full consent we do NOT force non-personalized ads.
    expect(npa()).toBeUndefined();
  });

  it('denies every ad signal for "essential" and forces non-personalized ads', () => {
    applyConsentMode("essential");
    const u = lastConsentUpdate()!;
    expect(u.ad_storage).toBe("denied");
    expect(u.ad_user_data).toBe("denied");
    expect(u.ad_personalization).toBe("denied");
    expect(u.analytics_storage).toBe("denied");
    expect(npa()).toBe(1); // requestNonPersonalizedAds
  });
});

describe("setConsent", () => {
  it("persists, applies consent mode, and notifies listeners", () => {
    const onEvent = vi.fn();
    window.addEventListener("weathervio-consent", onEvent);
    setConsent("all");
    expect(localStorage.getItem("weathervio-consent")).toBe("all");
    expect(lastConsentUpdate()?.ad_storage).toBe("granted");
    expect(onEvent).toHaveBeenCalledTimes(1);
    window.removeEventListener("weathervio-consent", onEvent);
  });

  it("still applies consent for the page view when storage write fails", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceeded");
    });
    expect(() => setConsent("essential")).not.toThrow();
    expect(lastConsentUpdate()?.ad_storage).toBe("denied");
    expect(npa()).toBe(1);
  });
});
