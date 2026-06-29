// NWS (US National Weather Service) — api.weather.gov exact-point query returning
// GeoJSON alert features whose areas already cover the point (server-side), so no
// geometry maths here. Keyless. (Unchanged behaviour from the original route.)
import { cachedText } from "../http";
import { classifyWarnKind, finalize, iconFor, sevFromWord, type Warn, type WarnCtx } from "../types";

export async function nws(ctx: WarnCtx): Promise<Warn[]> {
  if (!Number.isFinite(ctx.lat) || !Number.isFinite(ctx.lon)) return [];
  const url = `https://api.weather.gov/alerts/active?point=${ctx.lat.toFixed(4)},${ctx.lon.toFixed(4)}`;
  // Not cached (ttl 0): point queries are cheap and the original route refetched each time.
  const json = JSON.parse(
    await cachedText(url, { signal: ctx.signal, ttlMs: 0, accept: "application/geo+json" }),
  ) as { features?: { properties?: Record<string, string> }[] };

  const out: Warn[] = [];
  for (const f of json.features ?? []) {
    const p = f.properties ?? {};
    out.push({
      id: String(p.id ?? p.identifier ?? `${p.event}-${p.areaDesc}`),
      severity: sevFromWord(p.severity ?? ""),
      icon: iconFor(p.event ?? ""),
      title: p.event ?? "Weather alert",
      detail: (p.headline ?? p.areaDesc ?? "").slice(0, 180),
      source: "NWS",
      kind: classifyWarnKind(`${p.event ?? ""} ${p.headline ?? ""}`),
      area: p.areaDesc ?? "",
    });
    if (out.length >= 6) break;
  }
  return finalize(out);
}
