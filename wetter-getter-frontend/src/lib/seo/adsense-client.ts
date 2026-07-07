import "server-only";
// AdSense Management API client (Phase 3). AdSense does NOT support service accounts, so
// this uses an installed-app OAuth refresh token (obtained once, offline). Dependency-free.
//
// Config: ADSENSE_CLIENT_ID, ADSENSE_CLIENT_SECRET, ADSENSE_REFRESH_TOKEN, ADSENSE_ACCOUNT
//   (e.g. "accounts/pub-1234567890123456"). All calls no-op ([]) when unconfigured.
//
// Scale note: AdSense does NOT report earnings per individual URL for millions of pages —
// the report dimensions we pull are COUNTRY and (top-N) PAGE, plus a domain total. That is
// the honest ceiling of what the API gives; the dashboard aggregates accordingly.
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const API = "https://adsense.googleapis.com/v2";

export function adsenseConfigured(): boolean {
  return (
    !!process.env.ADSENSE_CLIENT_ID &&
    !!process.env.ADSENSE_CLIENT_SECRET &&
    !!process.env.ADSENSE_REFRESH_TOKEN &&
    !!process.env.ADSENSE_ACCOUNT
  );
}

let cached: { token: string; exp: number } | null = null;

async function accessToken(nowSec = Math.floor(Date.now() / 1000)): Promise<string | null> {
  if (cached && cached.exp - 60 > nowSec) return cached.token;
  if (!adsenseConfigured()) return null;
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.ADSENSE_CLIENT_ID!,
      client_secret: process.env.ADSENSE_CLIENT_SECRET!,
      refresh_token: process.env.ADSENSE_REFRESH_TOKEN!,
      grant_type: "refresh_token",
    }),
  });
  if (!res.ok) {
    throw new Error(`AdSense token refresh failed: ${res.status} ${await res.text().catch(() => "")}`);
  }
  const j = (await res.json()) as { access_token: string; expires_in: number };
  cached = { token: j.access_token, exp: nowSec + (j.expires_in ?? 3600) };
  return j.access_token;
}

export type AdsenseDimension = "COUNTRY_CODE" | "PAGE_URL" | "DOMAIN_NAME";

export interface AdsenseRow {
  key: string;
  earnings: number;
  pageViews: number;
  clicks: number;
}

/** Estimated earnings + page views + clicks for [startDate, endDate] grouped by `dimension`.
 *  Uses the AdSense reports.generate REST endpoint. Returns [] when unconfigured. */
export async function adsenseReport(
  dimension: AdsenseDimension,
  startDate: string,
  endDate: string,
  limit = 5000,
): Promise<AdsenseRow[]> {
  if (!adsenseConfigured()) return [];
  const token = await accessToken();
  if (!token) return [];

  const [ys, ms, ds] = startDate.split("-");
  const [ye, me, de] = endDate.split("-");
  const qs = new URLSearchParams({
    "dateRange": "CUSTOM",
    "startDate.year": ys, "startDate.month": ms, "startDate.day": ds,
    "endDate.year": ye, "endDate.month": me, "endDate.day": de,
    "limit": String(limit),
    "orderBy": "-ESTIMATED_EARNINGS",
  });
  qs.append("dimensions", dimension);
  for (const m of ["ESTIMATED_EARNINGS", "PAGE_VIEWS", "CLICKS"]) qs.append("metrics", m);

  const url = `${API}/${process.env.ADSENSE_ACCOUNT}/reports:generate?${qs.toString()}`;
  const res = await fetch(url, { headers: { authorization: `Bearer ${token}` } });
  if (!res.ok) {
    throw new Error(`AdSense reports.generate failed: ${res.status} ${await res.text().catch(() => "")}`);
  }
  const j = (await res.json()) as { rows?: Array<{ cells: Array<{ value?: string }> }> };
  return (j.rows ?? []).map((r) => ({
    key: r.cells[0]?.value ?? "",
    earnings: Number(r.cells[1]?.value ?? 0),
    pageViews: Number(r.cells[2]?.value ?? 0),
    clicks: Number(r.cells[3]?.value ?? 0),
  }));
}
