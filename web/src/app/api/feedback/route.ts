import "server-only";
import { normalizeVerdict, isValidSlug, normalizeCc, accuracyPct } from "@/lib/feedback";
import { recordFeedback, getFeedback } from "@/lib/db/feedback";

// Per-place forecast-accuracy feedback. POST casts a vote (👍/👎); GET reads the current
// tally for a place so the widget can show the community accuracy score. Best-effort:
// a DB hiccup never fails the request (the page has already rendered).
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
  return new Response(null, { status: 204 });
}

export async function GET(req: Request): Promise<Response> {
  try {
    const url = new URL(req.url);
    const slug = url.searchParams.get("slug");
    const cc = normalizeCc(url.searchParams.get("cc"));
    if (isValidSlug(slug)) {
      const { accurate, off } = await getFeedback(slug, cc);
      return Response.json({ accurate, off, total: accurate + off, pct: accuracyPct(accurate, off) });
    }
  } catch {
    /* fall through */
  }
  return Response.json({ accurate: 0, off: 0, total: 0, pct: null });
}
