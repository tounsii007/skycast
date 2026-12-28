// SEO INGEST (Phase 2/3) — pulls one day of Google Search Console + AdSense data into the
// history tables. Meant to be hit by a nightly cron:
//
//   curl -XPOST -H "Authorization: Bearer $STATS_TOKEN" \
//        "https://weathervio.com/api/seo/ingest?source=all"
//
// ?date=YYYY-MM-DD overrides the target day (default: 3 days ago — GSC finalizes data with
// a ~2-3 day lag). ?source=gsc|adsense|all. Each source is isolated: one failing or being
// unconfigured never fails the other. Gated by STATS_TOKEN. force-dynamic (never cached).
import { requireStatsToken } from "@/lib/stats-auth";
import { searchAnalytics, listSitemaps } from "@/lib/seo/gsc-client";
import { gscConfigured } from "@/lib/seo/google-auth";
import { adsenseReport, adsenseConfigured } from "@/lib/seo/adsense-client";
import { ensureSchema, upsertSearch, upsertSitemaps, upsertAdsense } from "@/lib/seo/seo-store";

export const dynamic = "force-dynamic";
export const maxDuration = 300; // GSC pagination + AdSense can take a while for a daily pull

const NO_STORE = { "cache-control": "no-store" };
const SOURCES = new Set(["all", "gsc", "adsense"]);

/** Accept a real UTC calendar day, and never write snapshots dated in the future. */
function isIngestDate(value: string, now = new Date()): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value && value <= now.toISOString().slice(0, 10);
}

/** N days before today, UTC, as YYYY-MM-DD. */
function daysAgo(n: number): string {
  const d = new Date(Date.now() - n * 86_400_000);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())).toISOString().slice(0, 10);
}

export async function POST(req: Request): Promise<Response> {
  const denied = requireStatsToken(req);
  if (denied) return denied;

  const url = new URL(req.url);
  const source = url.searchParams.get("source") ?? "all";
  const requestedDate = url.searchParams.get("date");
  const date = requestedDate ?? daysAgo(3);
  if (!SOURCES.has(source) || !isIngestDate(date)) {
    return Response.json(
      { error: "invalid_parameters", allowedSources: [...SOURCES], dateFormat: "YYYY-MM-DD (not in the future)" },
      { status: 400, headers: NO_STORE },
    );
  }
  const doGsc = source === "all" || source === "gsc";
  const doAds = source === "all" || source === "adsense";

  const result: Record<string, unknown> = { date };

  try {
    await ensureSchema();
  } catch (e) {
    console.error("[seo-ingest] ensureSchema failed:", e);
    return Response.json({ error: "schema unavailable (place store down?)" }, { status: 503, headers: NO_STORE });
  }

  if (doGsc) {
    result.gsc = await ingestGsc(date);
  }
  if (doAds) {
    result.adsense = await ingestAdsense(date);
  }

  return Response.json(result, { headers: NO_STORE });
}

async function ingestGsc(date: string): Promise<Record<string, unknown>> {
  if (!gscConfigured()) return { skipped: true, reason: "GSC not configured" };
  try {
    const [queries, pages, countries] = await Promise.all([
      searchAnalytics("query", date, date),
      searchAnalytics("page", date, date),
      searchAnalytics("country", date, date),
    ]);
    const sitemaps = await listSitemaps();
    const wrote = {
      queries: await upsertSearch(date, "query", queries),
      pages: await upsertSearch(date, "page", pages),
      countries: await upsertSearch(date, "country", countries),
      sitemaps: await upsertSitemaps(date, sitemaps),
    };
    return { ok: true, wrote };
  } catch (e) {
    console.error("[seo-ingest] GSC failed:", e);
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

async function ingestAdsense(date: string): Promise<Record<string, unknown>> {
  if (!adsenseConfigured()) return { skipped: true, reason: "AdSense not configured" };
  try {
    const [byCountry, byPage, byDomain] = await Promise.all([
      adsenseReport("COUNTRY_CODE", date, date),
      adsenseReport("PAGE_URL", date, date, 5000),
      adsenseReport("DOMAIN_NAME", date, date),
    ]);
    const wrote = {
      country: await upsertAdsense(date, "country", byCountry),
      page: await upsertAdsense(date, "page", byPage),
      domain: await upsertAdsense(date, "domain", byDomain),
    };
    return { ok: true, wrote };
  } catch (e) {
    console.error("[seo-ingest] AdSense failed:", e);
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}
