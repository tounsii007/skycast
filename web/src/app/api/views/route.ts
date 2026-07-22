// Frontend view-hit collector (aggregated, anonymous — no IP, no per-visit row). The client
// beacons here on every view load with { view, path, ref, entry }. We fold three things into the
// bounded telemetry counters via the batched flush in lib/api-stats:
//   • view_stats  — legacy per-screen total (first path segment), unchanged.
//   • page_stats  — per-PAGE total (canonical, locale-stripped, query-free path) → the "which page"
//                   report; category (first segment) rides along for the rollup.
//   • dim_stats   — country/lang/device/engine/source, recorded ONCE per session (on `entry`) so the
//                   acquisition breakdown counts SESSIONS, not pageviews (document.referrer is fixed
//                   for the whole SPA session). country/lang/device are session-stable anyway.
// Everything is derived SERVER-SIDE (spoof-resistant) and best-effort — analytics never 5xx.
import { recordView, recordPage, recordDim, withApiCounter } from "@/lib/api-stats";
import { readBodyCapped } from "@/lib/http-body";
import {
  normalizePagePath, categoryOf, langFromPath, deviceFromUa,
  engineFromHost, sourceFromRef, countryFromHeaders, hostOf,
} from "@/lib/analytics-dims";

export const dynamic = "force-dynamic";

// The beacon body is a tiny JSON ({ view, path, ref, entry }); cap it so an
// unauthenticated caller can't stream an unbounded body into memory (CWE-770/1284).
const MAX_BEACON_BYTES = 8 * 1024;

function normalizeView(raw: unknown): string | null {
  let v = typeof raw === "string" ? raw : "";
  v = v.trim().toLowerCase();
  if (v.startsWith("/")) v = v.slice(1);
  v = v.replace(/[^a-z0-9/_-]+/g, "").replace(/\/+/g, "/").replace(/^\/|\/$/g, "");
  if (!v) return null;
  return v.slice(0, 64);
}

async function handlePost(req: Request): Promise<Response> {
  let body: { view?: unknown; path?: unknown; ref?: unknown; entry?: unknown } = {};
  try {
    const declaredLen = Number(req.headers.get("content-length"));
    if (Number.isFinite(declaredLen) && declaredLen > MAX_BEACON_BYTES) {
      return new Response(null, { status: 204 }); // oversized beacon → ignore
    }
    const text = await readBodyCapped(req, MAX_BEACON_BYTES);
    if (text) {
      try {
        const parsed = JSON.parse(text);
        body = typeof parsed === "string" ? { view: parsed } : (parsed ?? {});
      } catch {
        body = { view: text }; // bare-string beacon (legacy)
      }
    }
  } catch {
    /* ignore unreadable body */
  }

  const rawPath = typeof body.path === "string" ? body.path : "";
  const view = normalizeView(body.view ?? (rawPath ? rawPath.split("/").filter(Boolean).slice(-1)[0] : ""))
    ?? (rawPath ? normalizeView(categoryOf(normalizePagePath(rawPath))) : null);
  if (view) recordView(view); // legacy per-screen total

  // Per-page + dimensions need a path. Derive device first so we can skip bots entirely.
  if (rawPath) {
    const device = deviceFromUa(req.headers.get("user-agent") || "");
    if (device !== "bot") {
      const path = normalizePagePath(rawPath);
      recordPage(path, categoryOf(path));

      if (body.entry === true) {
        // Session attribution — recorded once per landing, so dims count sessions not pageviews.
        const ref = typeof body.ref === "string" ? body.ref : "";
        const refHost = hostOf(ref);
        const ownHost = hostOf(req.headers.get("origin") || `https://${req.headers.get("host") || ""}`) || (req.headers.get("host") || "");
        recordDim("country", countryFromHeaders((n) => req.headers.get(n)));
        recordDim("lang", langFromPath(rawPath));
        recordDim("device", device);
        recordDim("source", sourceFromRef(refHost, ownHost));
        const engine = engineFromHost(refHost);
        if (engine) recordDim("engine", engine);
      }
    }
  }

  return new Response(null, { status: 204 });
}

export const POST = withApiCounter("views", "POST", handlePost);
