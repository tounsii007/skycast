// BOM (Australian Bureau of Meteorology) — official AU warnings. BOM has no clean
// keyless CAP point-API; the location-scoped JSON API behind weather.bom.gov.au is the
// path every working AU integration uses: lat/lon → geohash → location warnings. It
// 403s without a browser-style User-Agent (it rejects "automated requests"), so this
// adapter sends one. It is UNOFFICIAL ("no future-access guarantee"), so the dispatcher
// falls back to the WMO aggregator (au-bom-en) when this throws.
// Attribution: "Source: Bureau of Meteorology".
import { cachedText } from "../http";
import { classifyWarnKind, finalize, iconFor, type Severity, type Warn, type WarnCtx } from "../types";

const BASE = "https://api.weather.bom.gov.au/v1";
// BOM blocks default/empty agents; a realistic browser UA resolves the 403.
const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

interface BomLocation {
  geohash?: string;
  state?: string;
}
interface BomWarning {
  id?: string;
  title?: string;
  short_title?: string;
  type?: string;
  warning_group_type?: string;
  state?: string;
  expiry_time?: string;
  phase?: string; // new | renewal | cancelled | final
}

function severityOf(w: BomWarning): Severity {
  const t = `${w.type ?? ""} ${w.title ?? ""} ${w.warning_group_type ?? ""}`.toLowerCase();
  if (t.includes("warning")) return "warning";
  if (t.includes("watch")) return "watch";
  if (t.includes("advice") || t.includes("advisory")) return "advisory";
  return "watch";
}

export async function bom(ctx: WarnCtx): Promise<Warn[]> {
  if (!Number.isFinite(ctx.lat) || !Number.isFinite(ctx.lon)) return [];
  const headers = { "User-Agent": BROWSER_UA };

  // 1) lat/lon → geohash (+ state). BOM accepts a literal "-" for negative latitude.
  const loc = JSON.parse(
    await cachedText(`${BASE}/locations?search=${ctx.lat.toFixed(6)},${ctx.lon.toFixed(6)}`, {
      signal: ctx.signal,
      headers,
    }),
  ) as { data?: BomLocation[] };
  const geohash = Array.isArray(loc?.data) ? loc.data[0]?.geohash : undefined;
  if (typeof geohash !== "string" || !/^[a-z0-9]+$/i.test(geohash)) {
    throw new Error("bom_location_unresolved");
  }

  // 2) geohash → active warnings (already location-scoped by BOM).
  const res = JSON.parse(
    await cachedText(`${BASE}/locations/${geohash}/warnings`, { signal: ctx.signal, headers }),
  ) as { data?: BomWarning[] };
  if (!Array.isArray(res?.data)) throw new Error("bom_invalid_warnings");

  const now = Date.now();
  const seen = new Set<string>();
  const out: Warn[] = [];
  for (const w of res.data) {
    if ((w.phase ?? "").toLowerCase() === "cancelled") continue;
    const expires = Date.parse(w.expiry_time ?? "");
    if (Number.isFinite(expires) && expires < now) continue;
    const name = w.title || w.short_title || w.type || "Weather warning";
    const id = w.id || name;
    if (seen.has(id)) continue;
    seen.add(id);
    out.push({
      id,
      severity: severityOf(w),
      icon: iconFor(name),
      title: name,
      detail: w.state || ctx.admin1 || "",
      source: "BOM",
      kind: classifyWarnKind(name),
      area: w.state || ctx.admin1 || "",
    });
  }
  return finalize(out);
}
