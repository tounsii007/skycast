import { NextResponse } from "next/server";
import { normalizeVerdict, isValidSlug, normalizeCc, accuracyPct } from "@/lib/feedback";
import { recordFeedback, getFeedback } from "@/lib/db";

// Per-place forecast-accuracy feedback. POST casts a 👍/👎 vote; GET reads the tally so
// the widget can show the community accuracy score. Best-effort — never fails the page.
export const runtime = "nodejs";

export async function POST(req: Request): Promise<Response> {
  try {
    const b = (await req.json()) as { slug?: unknown; cc?: unknown; verdict?: unknown };
    const verdict = normalizeVerdict(b.verdict);
    if (isValidSlug(b.slug) && verdict) {
      await recordFeedback(b.slug, normalizeCc(b.cc), verdict);
    }
  } catch {
    /* best-effort */
  }
  return new NextResponse(null, { status: 204 });
}

export async function GET(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const slug = url.searchParams.get("slug");
  const cc = normalizeCc(url.searchParams.get("cc"));
  if (isValidSlug(slug)) {
    const { accurate, off } = await getFeedback(slug, cc);
    return NextResponse.json({ accurate, off, total: accurate + off, pct: accuracyPct(accurate, off) });
  }
  return NextResponse.json({ accurate: 0, off: 0, total: 0, pct: null });
}
