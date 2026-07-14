import { describe, it, expect } from "vitest";
import {
  nextLifecycleStatus,
  isIndexedStatus,
  LIFECYCLE,
  type LifecycleSignals,
  type IndexLifecycleStatus,
} from "./index-lifecycle";

const base = (o: Partial<LifecycleSignals> = {}): LifecycleSignals => ({
  ageInDays: 30,
  impressions: 100,
  clicks: 0,
  internalLinkScore: 50,
  indexValueScore: 60,
  tier: "B",
  daysInStatus: 30,
  ...o,
});

describe("hard invalidations bypass everything", () => {
  it("permanently-gone → retired", () => {
    expect(nextLifecycleStatus("promoted", base({ permanentlyGone: true })).next).toBe("retired");
  });
  it("invalid geodata → retired", () => {
    expect(nextLifecycleStatus("indexable", base({ invalidGeo: true })).next).toBe("retired");
  });
  it("manual override wins over automatic logic", () => {
    const r = nextLifecycleStatus("indexable", base({ manualOverride: "promoted", impressions: 0, ageInDays: 400 }));
    expect(r.next).toBe("promoted");
    expect(r.reason).toBe("manual override");
  });
});

describe("candidate graduation", () => {
  it("high-value candidate → indexable", () => {
    expect(nextLifecycleStatus("candidate", base({ tier: "A" })).next).toBe("indexable");
  });
  it("worthless candidate → noindex", () => {
    expect(nextLifecycleStatus("candidate", base({ tier: "D" })).next).toBe("noindex");
  });
  it("mid (tier C) candidate waits", () => {
    expect(nextLifecycleStatus("candidate", base({ tier: "C" })).next).toBe("candidate");
  });
});

describe("promotion + recovery", () => {
  it("strong engagement promotes an indexable page", () => {
    const r = nextLifecycleStatus("indexable", base({ clicks: 25, avgPosition: 8 }));
    expect(r.next).toBe("promoted");
  });
  it("a noindex page that regains demand recovers to indexable", () => {
    const r = nextLifecycleStatus("noindex", base({ impressions: 200, tier: "B", clicks: 0 }));
    expect(r.next).toBe("indexable");
  });
  it("does not promote a noindex page directly on clicks", () => {
    // noindex pages aren't in the index, so 'strong engagement' shouldn't apply
    const r = nextLifecycleStatus("noindex", base({ clicks: 25, avgPosition: 5, impressions: 0 }));
    expect(r.next).not.toBe("promoted");
  });
});

describe("demotion — grace period + hysteresis (no daily flip-flop)", () => {
  it("does NOT demote before the evaluation grace period, even with zero impressions", () => {
    const r = nextLifecycleStatus("indexable", base({ ageInDays: 90, impressions: 0, daysInStatus: 90 }));
    expect(r.next).toBe("indexable");
  });

  it("does NOT demote before the minimum dwell time has elapsed", () => {
    const r = nextLifecycleStatus(
      "indexable",
      base({ ageInDays: 400, impressions: 0, daysInStatus: LIFECYCLE.minDwellDays - 1, internalLinkScore: 10, indexValueScore: 10 }),
    );
    expect(r.next).toBe("indexable"); // dwell guard holds it
    expect(r.changed).toBe(false);
  });

  it("demotes a long-lived zero-impression page once eligible", () => {
    const r = nextLifecycleStatus("indexable", base({ ageInDays: 400, impressions: 0, daysInStatus: 60, internalLinkScore: 40, indexValueScore: 40 }));
    expect(r.next).toBe("demoted");
  });

  it("drops to noindex when also low-value + weakly linked", () => {
    const r = nextLifecycleStatus("demoted", base({ ageInDays: 400, impressions: 0, daysInStatus: 60, internalLinkScore: 10, indexValueScore: 10 }));
    expect(r.next).toBe("noindex");
  });
});

describe("terminal + helpers", () => {
  it("retired is terminal without a manual override", () => {
    expect(nextLifecycleStatus("retired", base({ impressions: 999, clicks: 999 })).next).toBe("retired");
  });
  it("records previous/next/reason + changed flag", () => {
    const r = nextLifecycleStatus("candidate", base({ tier: "A" }));
    expect(r.previous).toBe("candidate");
    expect(r.next).toBe("indexable");
    expect(r.changed).toBe(true);
    expect(r.reason.length).toBeGreaterThan(0);
  });
  it("isIndexedStatus is true only for indexable + promoted", () => {
    const map: Record<IndexLifecycleStatus, boolean> = {
      candidate: false,
      indexable: true,
      promoted: true,
      demoted: false,
      noindex: false,
      retired: false,
    };
    for (const [status, expected] of Object.entries(map)) {
      expect(isIndexedStatus(status as IndexLifecycleStatus)).toBe(expected);
    }
  });
});
