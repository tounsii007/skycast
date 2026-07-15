import "server-only";
import type { Verdict } from "@/lib/feedback";
import { recordFeedbackApi, getFeedbackApi } from "@/lib/api/appstate";

// Per-place forecast-accuracy feedback (👍/👎) → a small additive aggregate in the Java app-state
// store (/api/v1/feedback). One row per (slug, country_code); we never store per-vote rows or any
// PII. JAVA-ONLY: the Next.js tier holds no Postgres connection. Best-effort throughout — a backend
// hiccup drops the vote / returns zero counts, it never throws into the request.

export async function recordFeedback(slug: string, cc: string, verdict: Verdict): Promise<void> {
  await recordFeedbackApi(slug, cc, verdict);
}

export async function getFeedback(slug: string, cc: string): Promise<{ accurate: number; off: number }> {
  return (await getFeedbackApi(slug, cc)) ?? { accurate: 0, off: 0 };
}
