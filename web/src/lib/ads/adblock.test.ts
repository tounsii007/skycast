// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { adblockNoticeSnoozed, snoozeAdblockNotice, adblockStrings, detectAdBlock } from "./adblock";

const KEY = "weathervio.adblock-notice";
const DAY = 24 * 60 * 60 * 1000;

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe("adblockNoticeSnoozed — fail-closed snooze window", () => {
  it("is NOT snoozed when nothing was ever dismissed (show the notice)", () => {
    expect(adblockNoticeSnoozed()).toBe(false);
  });
  it("is snoozed right after a dismissal, and stays so within 14 days", () => {
    snoozeAdblockNotice();
    expect(adblockNoticeSnoozed()).toBe(true);
    localStorage.setItem(KEY, String(Date.now() - 13 * DAY));
    expect(adblockNoticeSnoozed()).toBe(true);
  });
  it("expires after the 14-day window", () => {
    localStorage.setItem(KEY, String(Date.now() - 15 * DAY));
    expect(adblockNoticeSnoozed()).toBe(false);
  });
  it("treats a corrupt stored value as NOT snoozed (don't stay silent forever)", () => {
    localStorage.setItem(KEY, "not-a-number");
    expect(adblockNoticeSnoozed()).toBe(false);
  });
  // Both storage-failure cases spy on Storage.prototype, not on the localStorage instance.
  // jsdom's localStorage has NO own properties — getItem/setItem live on the prototype — so
  // vi.spyOn(localStorage, …) installs a spy nothing ever reaches. It fails silently: the spy
  // reports zero calls, the real method runs, and the test measures the wrong path. That is
  // what made the first of these two red (real getItem returned null, so nothing threw and the
  // fail-closed branch was never entered) and the second falsely green (a write that never
  // threw cannot prove snoozeAdblockNotice() swallows one).
  it("FAILS CLOSED (snoozed=true) when localStorage throws — never nag when we can't remember", () => {
    const spy = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    expect(adblockNoticeSnoozed()).toBe(true);
    expect(spy, "the spy never intercepted — this assertion proved nothing").toHaveBeenCalled();
  });
  it("snooze survives a storage write failure without throwing", () => {
    const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceeded");
    });
    expect(() => snoozeAdblockNotice()).not.toThrow();
    expect(spy, "the spy never intercepted — this assertion proved nothing").toHaveBeenCalled();
  });
});

describe("adblockStrings — localization + brand substitution", () => {
  it("substitutes {brand} in the title (the field that carries the token)", () => {
    const s = adblockStrings("en", "Weathervio");
    expect(s.title).toBe("Ads keep Weathervio free");
    expect(s.title).not.toContain("{brand}");
  });
  it("falls back base-language then to English", () => {
    expect(adblockStrings("de-AT", "X").title).toBe(adblockStrings("de", "X").title); // region → base
    expect(adblockStrings("zz", "X").title).toBe(adblockStrings("en", "X").title); // unknown → en
    expect(adblockStrings(undefined, "X").title).toBe(adblockStrings("en", "X").title);
    expect(adblockStrings("", "X").title).toBe(adblockStrings("en", "X").title);
  });
  it("is case-insensitive on the locale", () => {
    expect(adblockStrings("DE", "X").title).toBe(adblockStrings("de", "X").title);
  });
  it("NEVER leaks a literal {brand} in ANY field for ANY locale", () => {
    for (const loc of ["en", "de", "fr", "es", "it", "pt", "nl", "pl", "ru", "uk", "tr", "ar", "fa", "ja", "zh", "ko", "vi", "de-CH", "unknown"]) {
      const s = adblockStrings(loc, "Weathervio");
      for (const [field, val] of Object.entries(s)) {
        expect(val, `${loc}.${field}`).not.toContain("{brand}");
        expect(val.trim().length, `${loc}.${field} empty`).toBeGreaterThan(0);
      }
    }
  });
});

describe("detectAdBlock — memoized, SSR-safe", () => {
  it("returns the SAME memoized promise across calls (runs detection once per session)", () => {
    const a = detectAdBlock();
    const b = detectAdBlock();
    expect(a).toBe(b);
    expect(a).toBeInstanceOf(Promise);
  });
});
