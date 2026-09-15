import { describe, it, expect } from "vitest";
import { dayColumnLabel } from "./day-column";
import { BCP47, SEO_LANGS } from "@/lib/seo/i18n-seo";

// 16 day columns leave ~16 px each on a phone. The short weekday is a whole word in Arabic and
// Persian ("الأربعاء", "چهارشنبه") and ran out of the strip on /ar/mountains/everest (15.09.2026).
// Expectations come from Intl itself: ICU versions differ in detail (Node 25 writes "Mi", older
// data "Mi."), and what matters is WHICH form a locale gets, not the glyphs of one ICU release.
const WED = new Date("2026-09-16T12:00:00");
const form = (bcp: string, weekday: "short" | "narrow") => new Intl.DateTimeFormat(bcp, { weekday }).format(WED);

describe("dayColumnLabel", () => {
  it("keeps the short weekday where it is short", () => {
    expect(dayColumnLabel("2026-09-16", "de-DE")).toBe(form("de-DE", "short"));
    expect(dayColumnLabel("2026-09-16", "en-US")).toBe(form("en-US", "short"));
  });

  it("uses the narrow form where the short one is a whole word", () => {
    expect(form("ar", "short").length).toBeGreaterThan(4); // الأربعاء
    expect(dayColumnLabel("2026-09-16", "ar")).toBe(form("ar", "narrow"));
    expect(dayColumnLabel("2026-09-16", "fa")).toBe(form("fa", "narrow")); // not چهارشنبه
  });

  it("fits every page language into a column: at most four characters, every day of the week", () => {
    for (const lang of ["en", ...SEO_LANGS] as const) {
      const bcp = BCP47[lang];
      for (let d = 14; d <= 20; d++) {
        const label = dayColumnLabel(`2026-09-${d}`, bcp);
        expect(label.length, `${lang} (${bcp}) 2026-09-${d}: "${label}"`).toBeLessThanOrEqual(4);
      }
    }
  });
});
