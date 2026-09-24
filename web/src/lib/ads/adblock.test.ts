// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { adblockNoticeSnoozed, snoozeAdblockNotice, adblockStrings, detectAdBlock } from "./adblock";
import { LOCALES } from "../i18n";
import { adLabel } from "./adConfig";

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
  // Both storage-failure cases have to spy on whatever object ACTUALLY carries getItem/setItem,
  // because jsdom keeps moving them. An earlier version put them only on Storage.prototype, so
  // vi.spyOn(localStorage, …) intercepted nothing; under vitest 4 it is the other way round —
  // localStorage has OWN getItem/setItem and its prototype is plain Object, so a
  // Storage.prototype spy is the one that intercepts nothing. Probed, not assumed:
  //   own getItem on instance: true | prototype is Storage.prototype: false | ctor: Object
  //
  // Either way the failure mode is silent: the spy reports zero calls, the real method runs, and
  // the test measures the wrong path — the first of these two goes red (real getItem returns
  // null, nothing throws, the fail-closed branch is never entered) and the second goes falsely
  // green (a write that never threw cannot prove snoozeAdblockNotice() swallows one). Hence the
  // toHaveBeenCalled assertions: they are what turns the next such move into a clear failure.
  const spyOnStorage = (method: "getItem" | "setItem") => {
    const target = Object.prototype.hasOwnProperty.call(localStorage, method)
      ? (localStorage as unknown as Storage)
      : Storage.prototype;
    return vi.spyOn(target, method);
  };

  it("FAILS CLOSED (snoozed=true) when localStorage throws — never nag when we can't remember", () => {
    const spy = spyOnStorage("getItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    expect(adblockNoticeSnoozed()).toBe(true);
    expect(spy, "the spy never intercepted — this assertion proved nothing").toHaveBeenCalled();
  });
  it("snooze survives a storage write failure without throwing", () => {
    const spy = spyOnStorage("setItem").mockImplementation(() => {
      throw new Error("QuotaExceeded");
    });
    expect(() => snoozeAdblockNotice()).not.toThrow();
    expect(spy, "the spy never intercepted — this assertion proved nothing").toHaveBeenCalled();
  });
});

describe("adblockStrings — localization + brand substitution", () => {
  it("substitutes {brand} in the title and body (the fields that carry the token)", () => {
    const s = adblockStrings("en", "Weathervio");
    expect(s.title).toBe("Help keep Weathervio free");
    expect(s.body.startsWith("Weathervio is funded by ads.")).toBe(true);
    expect(s.title).not.toContain("{brand}");
  });
  // The notice is outside the i18n coverage hard-gate (its copy lives in this module, not in the
  // dict), so nothing else notices when a language is missing — it just silently shows English.
  // Seventeen of the app's languages did exactly that until 2026-09-24. This is the gate.
  it("covers EVERY language the app offers — no silent English fallback", () => {
    const en = adblockStrings("en", "Weathervio");
    const missing = LOCALES.map((l) => l.code)
      .filter((c) => c !== "en" && c !== "en-US")
      .filter((c) => adblockStrings(c, "Weathervio").title === en.title);
    expect(missing, `locales falling back to English: ${missing.join(", ")}`).toEqual([]);
  });
  it("gives every locale BOTH named actions — an ask and a way out, never a bare OK", () => {
    for (const loc of LOCALES.map((l) => l.code)) {
      const s = adblockStrings(loc, "Weathervio");
      expect(s.allow.trim().length, `${loc}.allow`).toBeGreaterThan(0);
      expect(s.later.trim(), `${loc}.later equals allow`).not.toBe(s.allow.trim());
      expect(s.close.trim().length, `${loc}.close`).toBeGreaterThan(0);
      expect(s.reload.trim().length, `${loc}.reload`).toBeGreaterThan(0);
    }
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

describe("adLabel — the word above every ad unit", () => {
  it("is translated for EVERY language the app offers", () => {
    const missing = LOCALES.map((l) => l.code)
      .filter((c) => c !== "en" && c !== "en-US")
      .filter((c) => adLabel(c) === adLabel("en"));
    expect(missing, `locales showing the English label: ${missing.join(", ")}`).toEqual([]);
  });
});
