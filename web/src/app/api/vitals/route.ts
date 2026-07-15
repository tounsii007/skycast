import "server-only";
import { query } from "@/lib/db/pool";
import { appstateApiConfigured, recordVital } from "@/lib/api/appstate";

// Core Web Vitals FIELD collection — the client beacons each metric here (see
// components/WebVitalsReporter). We keep a tiny additive aggregate per (metric, rating)
// so the real-user LCP/INP/CLS distribution is queryable without storing per-event rows.
// Best-effort: a DB hiccup never fails the beacon (the page has already rendered).
export const runtime = "nodejs";

const METRICS = new Set(["CLS", "LCP", "INP", "FCP", "TTFB", "FID"]);
const RATINGS = new Set(["good", "needs-improvement", "poor"]);

let tableReady = false;
async function ensureTable(): Promise<void> {
  if (tableReady) return;
  await query(`
    CREATE TABLE IF NOT EXISTS web_vitals (
      metric       TEXT             NOT NULL,
      rating       TEXT             NOT NULL,
      sample_count BIGINT           NOT NULL DEFAULT 0,
      value_sum    DOUBLE PRECISION NOT NULL DEFAULT 0,
      last_seen    TIMESTAMPTZ      NOT NULL DEFAULT now(),
      PRIMARY KEY (metric, rating)
    )
  `);
  tableReady = true;
}

export async function POST(req: Request): Promise<Response> {
  try {
    const b = (await req.json()) as { name?: string; rating?: string; value?: number };
    const metric = String(b.name ?? "").toUpperCase();
    const rating = String(b.rating ?? "");
    const value = Number(b.value);
    if (METRICS.has(metric) && RATINGS.has(rating) && Number.isFinite(value)) {
      // PRIMARY: the Java /api/v1/vitals endpoint. Fall back to node-postgres only when the
      // backend is unset/unreachable (recordVital returns false).
      const viaJava = appstateApiConfigured() && (await recordVital(metric, rating, value));
      if (!viaJava) {
        await ensureTable();
        await query(
          `INSERT INTO web_vitals (metric, rating, sample_count, value_sum, last_seen)
             VALUES ($1, $2, 1, $3, now())
           ON CONFLICT (metric, rating) DO UPDATE SET
             sample_count = web_vitals.sample_count + 1,
             value_sum    = web_vitals.value_sum + EXCLUDED.value_sum,
             last_seen    = now()`,
          [metric, rating, value],
        );
      }
    }
  } catch {
    /* best-effort: never fail a fire-and-forget beacon */
  }
  return new Response(null, { status: 204 });
}
