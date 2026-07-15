import "server-only";
import { query } from "./pool";
import type { Verdict } from "@/lib/feedback";
import { appstateApiConfigured, recordFeedbackApi, getFeedbackApi } from "@/lib/api/appstate";

// Per-place forecast-accuracy feedback (👍/👎) → a small additive Postgres aggregate.
// One row per (slug, country_code); we never store per-vote rows or any PII. Lazily
// created so a fresh install needs no migration. Best-effort throughout.

let tableReady = false;
async function ensureTable(): Promise<void> {
  if (tableReady) return;
  await query(`
    CREATE TABLE IF NOT EXISTS place_feedback (
      slug           TEXT        NOT NULL,
      country_code   TEXT        NOT NULL DEFAULT '',
      accurate_count BIGINT      NOT NULL DEFAULT 0,
      off_count      BIGINT      NOT NULL DEFAULT 0,
      last_vote      TIMESTAMPTZ NOT NULL DEFAULT now(),
      PRIMARY KEY (slug, country_code)
    )
  `);
  tableReady = true;
}

export async function recordFeedback(slug: string, cc: string, verdict: Verdict): Promise<void> {
  if (appstateApiConfigured() && (await recordFeedbackApi(slug, cc, verdict))) return;
  await ensureTable();
  const col = verdict === "accurate" ? "accurate_count" : "off_count";
  await query(
    `INSERT INTO place_feedback (slug, country_code, ${col}, last_vote)
       VALUES ($1, $2, 1, now())
     ON CONFLICT (slug, country_code) DO UPDATE SET
       ${col} = place_feedback.${col} + 1, last_vote = now()`,
    [slug, cc],
  );
}

export async function getFeedback(slug: string, cc: string): Promise<{ accurate: number; off: number }> {
  if (appstateApiConfigured()) {
    const j = await getFeedbackApi(slug, cc);
    if (j) return j;
  }
  await ensureTable();
  const rows = await query<{ accurate_count: string; off_count: string }>(
    `SELECT accurate_count, off_count FROM place_feedback WHERE slug = $1 AND country_code = $2`,
    [slug, cc],
  );
  if (!rows.length) return { accurate: 0, off: 0 };
  return { accurate: Number(rows[0].accurate_count), off: Number(rows[0].off_count) };
}
