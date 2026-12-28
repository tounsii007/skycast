import "server-only";
import { recordVital } from "@/lib/api/appstate";
import { isAutomatedClient } from "@/lib/analytics/automated-client";
import { normalizeVitalSample } from "@/lib/vitals-sample";
import { readBodyCapped } from "@/lib/http-body";

// Core Web Vitals FIELD collection — the client beacons each metric here (see
// components/WebVitalsReporter). The Java app-state tier (/api/v1/vitals) keeps a tiny additive
// aggregate per (metric, rating) so the real-user LCP/INP/CLS distribution is queryable without
// storing per-event rows. JAVA-ONLY: no node-postgres. Best-effort: a backend hiccup never fails
// the beacon (the page has already rendered).
export const runtime = "nodejs";
const MAX_BODY_BYTES = 4 * 1024;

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
    const declaredLength = Number(req.headers.get("content-length"));
    if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) return new Response(null, { status: 204 });
    const raw = await readBodyCapped(req, MAX_BODY_BYTES);
    if (raw === null) return new Response(null, { status: 204 });
    const b = normalizeVitalSample(JSON.parse(raw));
    if (b) {
      await recordVital(b.name, b.rating, b.value, b.routeFamily, b.deviceClass);
    }
  } catch {
    /* best-effort: never fail a fire-and-forget beacon */
  }
  return new Response(null, { status: 204 });
}
