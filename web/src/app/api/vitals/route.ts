import "server-only";
import { recordVital } from "@/lib/api/appstate";

// Core Web Vitals FIELD collection — the client beacons each metric here (see
// components/WebVitalsReporter). The Java app-state tier (/api/v1/vitals) keeps a tiny additive
// aggregate per (metric, rating) so the real-user LCP/INP/CLS distribution is queryable without
// storing per-event rows. JAVA-ONLY: no node-postgres. Best-effort: a backend hiccup never fails
// the beacon (the page has already rendered).
export const runtime = "nodejs";

const METRICS = new Set(["CLS", "LCP", "INP", "FCP", "TTFB", "FID"]);
const RATINGS = new Set(["good", "needs-improvement", "poor"]);

export async function POST(req: Request): Promise<Response> {
  try {
    const b = (await req.json()) as { name?: string; rating?: string; value?: number };
    const metric = String(b.name ?? "").toUpperCase();
    const rating = String(b.rating ?? "");
    const value = Number(b.value);
    if (METRICS.has(metric) && RATINGS.has(rating) && Number.isFinite(value)) {
      await recordVital(metric, rating, value);
    }
  } catch {
    /* best-effort: never fail a fire-and-forget beacon */
  }
  return new Response(null, { status: 204 });
}
