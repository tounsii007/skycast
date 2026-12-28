import "server-only";
import { normalizeVerdict, isValidSlug, normalizeCc, accuracyPct } from "@/lib/feedback";
import { recordFeedback, getFeedback } from "@/lib/db/feedback";
import { readBodyCapped } from "@/lib/http-body";
import { SlidingWindowLimiter, clientIp, trustProxyFromEnv } from "@/lib/rate-limit";

// Per-place forecast-accuracy feedback. POST casts a vote (👍/👎); GET reads the current
// tally for a place so the widget can show the community accuracy score.
export const runtime = "nodejs";

const MAX_BODY_BYTES = 4 * 1024;

// Anti vote-stuffing (the vote is unauthenticated, so nothing stops a script from
// spamming 👍/👎 to skew a place's community score + drive DB writes). Two limiters:
//   • per IP+slug — the precise control, active when a trusted proxy gives us the real
//     client IP; otherwise clientIp collapses to one bucket and this is skipped.
//   • per slug (all IPs) — always-on backstop: one place's tally can move only so fast.
// The nginx writeapi zone also throttles by client IP at the edge.
const ipSlugLimiter = new SlidingWindowLimiter(5, 60_000); // 5 votes/min per IP+slug
const slugLimiter = new SlidingWindowLimiter(60, 60_000); // 60 votes/min per slug

export async function POST(req: Request): Promise<Response> {
  if (Number(req.headers.get("content-length")) > MAX_BODY_BYTES) return new Response(null, { status: 413 });
  let body: { slug?: unknown; cc?: unknown; verdict?: unknown } | null;
  try {
    const raw = await readBodyCapped(req, MAX_BODY_BYTES);
    if (raw === null) return new Response(null, { status: 413 });
    body = JSON.parse(raw);
  } catch {
    return new Response(null, { status: 400 });
  }
  const slug = body?.slug;
  const rawVerdict = body?.verdict;
  const verdict = typeof rawVerdict === "string" || typeof rawVerdict === "number" ? normalizeVerdict(rawVerdict) : null;
  if (!isValidSlug(slug) || !verdict) return new Response(null, { status: 400 });

  const ip = clientIp(req, trustProxyFromEnv());
  const perIpOk = ip === "untrusted" || ipSlugLimiter.take(`${ip}\t${slug}`);
  if (!perIpOk || !slugLimiter.take(slug)) {
    return new Response(null, { status: 429, headers: { "retry-after": "60" } });
  }
  try {
    const cc = typeof body?.cc === "string" ? normalizeCc(body.cc) : "";
    if (await recordFeedback(slug, cc, verdict)) return new Response(null, { status: 204 });
  } catch {
    /* A store exception has the same response as a failed write. */
  }
  return new Response(null, { status: 503 });
}

export async function GET(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const slug = url.searchParams.get("slug");
  if (!isValidSlug(slug)) return new Response(null, { status: 400 });
  try {
    const counts = await getFeedback(slug, normalizeCc(url.searchParams.get("cc")));
    if (counts) {
      const { accurate, off } = counts;
      return Response.json({ accurate, off, total: accurate + off, pct: accuracyPct(accurate, off) });
    }
  } catch {
    /* A store exception has the same response as an unavailable read. */
  }
  return new Response(null, { status: 503 });
}
