import { NextResponse } from "next/server";
import { recordVital, recordInpTarget } from "@/lib/db";

// Core Web Vitals field collection endpoint — the client (WebVitals) beacons each
// metric here as it finalizes. Anonymous aggregate only (metric name + value + rating,
// or an INP target selector), no cookie, no PII. Always 204s so a fire-and-forget beacon
// never surfaces an error.
export const runtime = "nodejs";

const METRICS = new Set(["CLS", "LCP", "INP", "FCP", "TTFB", "FID"]);
const RATINGS = new Set(["good", "needs-improvement", "poor"]);

export async function POST(req: Request): Promise<Response> {
  try {
    const b = (await req.json()) as { kind?: string; name?: string; rating?: string; value?: number; target?: string };
    const value = Number(b.value);
    // INP attribution beacon: which element was behind the slowest interaction.
    if (b.kind === "inp-target" && typeof b.target === "string" && b.target && Number.isFinite(value)) {
      await recordInpTarget(b.target, value);
      return new NextResponse(null, { status: 204 });
    }
    const metric = String(b.name ?? "").toUpperCase();
    const rating = String(b.rating ?? "");
    if (METRICS.has(metric) && RATINGS.has(rating) && Number.isFinite(value)) {
      await recordVital(metric, rating, value);
    }
  } catch {
    /* best-effort */
  }
  return new NextResponse(null, { status: 204 });
}
