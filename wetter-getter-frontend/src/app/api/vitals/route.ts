import { NextResponse } from "next/server";
import { recordVital } from "@/lib/db";

// Core Web Vitals field collection endpoint — the client (WebVitals) beacons each
// metric here as it finalizes. Anonymous aggregate only (metric name + value + rating),
// no cookie, no PII. Always 204s so a fire-and-forget beacon never surfaces an error.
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
    /* best-effort */
  }
  return new NextResponse(null, { status: 204 });
}
