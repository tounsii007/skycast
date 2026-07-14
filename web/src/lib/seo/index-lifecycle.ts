// Index lifecycle — a state machine that governs how a page moves between "should Google
// index this?" states over time, driven by the Index Value Score (index-value-score.ts) and
// real GSC/user signals. It exists to prevent two failure modes: (1) permanently indexing
// pages that never earn impressions, and (2) thrashing a page in/out of the index on
// short-term noise. Transitions use HYSTERESIS + a minimum dwell time so a page can't flip
// daily. Pure module (no server-only import) — the store/cron that persists LifecycleRecord
// is wired separately.

import type { IndexTier } from "./index-value-score";

export type IndexLifecycleStatus =
  | "candidate" // new page, not yet durably released
  | "indexable" // meets quality criteria, in the index
  | "promoted" // strong GSC/user signals
  | "demoted" // weak performance / quality loss (still indexable, watched)
  | "noindex" // deliberately kept out of the index, still reachable for users
  | "retired"; // invalid / superseded / permanently gone (404/410)

export interface LifecycleSignals {
  /** Days since the page was first created. */
  ageInDays: number;
  /** GSC impressions over the trailing window. */
  impressions: number;
  clicks: number;
  /** Average GSC position (1 = best). 0/undefined = no data. */
  avgPosition?: number;
  internalLinkScore: number; // 0–100
  indexValueScore: number; // 0–100 (from index-value-score)
  tier: IndexTier;
  /** Hard invalidations. */
  invalidGeo?: boolean; // bad coordinates / unresolvable place → retire
  permanentlyGone?: boolean; // place no longer exists → retire (404/410)
  /** Operator override — always wins, bypasses hysteresis. */
  manualOverride?: IndexLifecycleStatus;
  /** Days the page has held its current status (for the minimum-dwell guard). */
  daysInStatus: number;
}

export interface LifecycleRecord {
  previous: IndexLifecycleStatus;
  next: IndexLifecycleStatus;
  reason: string;
  /** The signals that triggered the change (for the audit trail). */
  signals: Partial<LifecycleSignals>;
  changed: boolean;
}

// Tuning knobs (configurable). Chosen conservatively so status is sticky.
export const LIFECYCLE = {
  /** A page must sit in its status at least this long before an automatic DEMOTION or
   *  NOINDEX can fire (hysteresis against daily flip-flop). */
  minDwellDays: 14,
  /** Grace period before a zero-impression page is even eligible for demotion. */
  evaluationGraceDays: 180,
  /** Promotion needs both real clicks and a decent position. */
  promoteMinClicks: 10,
  promoteMaxPosition: 20,
  /** A page that recovers demand climbs back to indexable/promoted. */
  recoverMinImpressions: 50,
  /** Score below which a long-lived, unvisited page is dropped to noindex. */
  noindexScoreFloor: 25,
} as const;

/** Compute the next lifecycle status. Pure: same inputs → same output. Never flips faster
 *  than the dwell guard allows (except hard invalidations + manual overrides). */
export function nextLifecycleStatus(current: IndexLifecycleStatus, s: LifecycleSignals): LifecycleRecord {
  const rec = (next: IndexLifecycleStatus, reason: string, signals: Partial<LifecycleSignals> = {}): LifecycleRecord => ({
    previous: current,
    next,
    reason,
    signals,
    changed: next !== current,
  });

  // 1. Hard invalidations — immediate, bypass dwell + hysteresis.
  if (s.permanentlyGone) return rec("retired", "place permanently gone (404/410)", { permanentlyGone: true });
  if (s.invalidGeo) return rec("retired", "invalid geodata", { invalidGeo: true });

  // 2. Manual override always wins.
  if (s.manualOverride) return rec(s.manualOverride, "manual override", { manualOverride: s.manualOverride });

  // 3. Retired is terminal (only a manual override, handled above, can revive it).
  if (current === "retired") return rec("retired", "terminal");

  // 4. Promotion — strong, real engagement. Allowed from indexable/demoted/candidate.
  const strong = s.clicks >= LIFECYCLE.promoteMinClicks && (s.avgPosition ?? 999) <= LIFECYCLE.promoteMaxPosition;
  if (strong && current !== "promoted" && current !== "noindex") {
    return rec("promoted", "strong engagement (clicks + position)", { clicks: s.clicks, avgPosition: s.avgPosition });
  }

  // 5. Recovery — a noindex/demoted page that regains demand climbs back.
  if ((current === "noindex" || current === "demoted") && s.impressions >= LIFECYCLE.recoverMinImpressions && s.tier !== "D") {
    return rec("indexable", "demand recovered", { impressions: s.impressions, tier: s.tier });
  }

  // 6. Candidate graduates once it has data/quality (high-value places can start indexable
  //    directly upstream; here a candidate becomes indexable when it clears tier C).
  if (current === "candidate") {
    if (s.tier === "A" || s.tier === "B") return rec("indexable", "cleared quality bar", { tier: s.tier });
    if (s.tier === "D") return rec("noindex", "insufficient value at intake", { tier: s.tier });
    return rec("candidate", "awaiting data"); // tier C candidates wait
  }

  // 7. Automatic demotion / noindex — gated by grace + dwell (hysteresis).
  const eligible = s.daysInStatus >= LIFECYCLE.minDwellDays;
  const noDemand = s.ageInDays >= LIFECYCLE.evaluationGraceDays && s.impressions === 0;
  if (eligible && noDemand && s.internalLinkScore < 20 && s.indexValueScore < LIFECYCLE.noindexScoreFloor) {
    return rec("noindex", "no demand after grace period + low value", {
      ageInDays: s.ageInDays,
      impressions: s.impressions,
      indexValueScore: s.indexValueScore,
    });
  }
  if (eligible && noDemand && current !== "demoted" && current !== "noindex") {
    return rec("demoted", "no impressions after grace period", { ageInDays: s.ageInDays, impressions: s.impressions });
  }

  // 8. Otherwise hold (sticky).
  return rec(current, "no change");
}

/** Whether a status is served with a crawlable index directive. */
export function isIndexedStatus(status: IndexLifecycleStatus): boolean {
  return status === "indexable" || status === "promoted";
}
