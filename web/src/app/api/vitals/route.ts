import "server-only";
import { recordVital } from "@/lib/api/appstate";
import { isAutomatedClient } from "@/lib/analytics/automated-client";

// Core Web Vitals FIELD collection — the client beacons each metric here (see
// components/WebVitalsReporter). The Java app-state tier (/api/v1/vitals) keeps a tiny additive
// aggregate per (metric, rating) so the real-user LCP/INP/CLS distribution is queryable without
// storing per-event rows. JAVA-ONLY: no node-postgres. Best-effort: a backend hiccup never fails
// the beacon (the page has already rendered).
export const runtime = "nodejs";

const METRICS = new Set(["CLS", "LCP", "INP", "FCP", "TTFB", "FID"]);
const RATINGS = new Set(["good", "needs-improvement", "poor"]);

export async function POST(req: Request): Promise<Response> {
  // A crawler that renders JS reports vitals too, and this table is supposed to describe PEOPLE.
  // On 31.08.2026, 4.157 of 4.655 beacons came from bots — 4.061 from Ahrefs Site Audit alone.
  // See lib/analytics/automated-client for the measurement.
  //
  // Answered 204 exactly like an accepted beacon, deliberately: a 4xx here would turn every
  // rendered page in the next crawl into a reported request error, i.e. we would trade a data
  // problem for a report full of red. The client is not told it was filtered.
  if (isAutomatedClient(req.headers.get("user-agent"))) return new Response(null, { status: 204 });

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
