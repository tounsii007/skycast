import "server-only";
import type { Verdict } from "@/lib/feedback";
import { recordFeedbackApi, getFeedbackApi } from "@/lib/api/appstate";

// Per-place forecast-accuracy feedback (👍/👎) → a small additive aggregate in the Java app-state
// store (/api/v1/feedback). One row per (slug, country_code); we never store per-vote rows or any
// PII. The Java client exposes whether a write succeeded or a read was unavailable.

export function recordFeedback(slug: string, cc: string, verdict: Verdict): Promise<boolean> {
  return recordFeedbackApi(slug, cc, verdict);
}

export function getFeedback(slug: string, cc: string) {
  return getFeedbackApi(slug, cc);
}
