import "server-only";
import { normalizeVerdict, isValidSlug, normalizeCc, accuracyPct } from "@/lib/feedback";
import { recordFeedback, getFeedback } from "@/lib/db/feedback";
import { readBodyCapped } from "@/lib/http-body";
import { SlidingWindowLimiter, clientIp, trustProxyFromEnv } from "@/lib/rate-limit";

// Per-place forecast-accuracy feedback. POST casts a vote (👍/👎); GET reads the current
// tally for a place so the widget can show the community accuracy score. Best-effort:
// a DB hiccup never fails the request (the page has already rendered).
export const runtime = "nodejs";

const MAX_BODY_BYTES = 4 * 1024;

// Anti vote-stuffing (the vote is unauthenticated, so nothing stops a script from
// spamming 👍/👎 to skew a place's community score + drive DB writes). Two limiters:
//   • per IP+slug — the precise control, active when a trusted proxy gives us the real
//     client IP; otherwise clientIp collapses to one bucket and this is skipped.
//   • per slug (all IPs) — always-on backstop: one place's tally can move only so fast.
// Over-limit votes are silently dropped (the route is best-effort 204 either way). The
// nginx writeapi zone throttles per real IP at the edge on top of this.
const ipSlugLimiter = new SlidingWindowLimiter(5, 60_000); // 5 votes/min per IP+slug
const slugLimiter = new SlidingWindowLimiter(60, 60_000); // 60 votes/min per slug

export async function POST(req: Request): Promise<Response> {
  try {
    const declaredLen = Number(req.headers.get("content-length"));
    if (Number.isFinite(declaredLen) && declaredLen > MAX_BODY_BYTES) {
      return new Response(null, { status: 204 });
    }
    const raw = await readBodyCapped(req, MAX_BODY_BYTES);
    if (raw === null) return new Response(null, { status: 204 });

    const b = JSON.parse(raw) as { slug?: unknown; cc?: unknown; verdict?: unknown };
    const verdict = normalizeVerdict(b.verdict);
    if (isValidSlug(b.slug) && verdict) {
      const ip = clientIp(req, trustProxyFromEnv());
      const perIpOk = ip === "untrusted" || ipSlugLimiter.take(`${ip}\t${b.slug}`);
      const perSlugOk = slugLimiter.take(b.slug);
      if (perIpOk && perSlugOk) {
        await recordFeedback(b.slug, normalizeCc(b.cc), verdict);
      }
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
