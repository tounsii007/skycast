import "server-only";
import type { WeatherAlert } from "@/lib/types";
import {
  inBBox, type BBox, type AlertResolver,
  type BrightSkyResponse, type NwsResponse, type MeteoAlarmResponse, type JmaWarningResponse,
} from "./types";
import { nearestJmaOffice } from "./jma-areas";

// Official-warning resolvers, one per national authority. Each does a cheap bounding-box
// pre-check, then a single cached fetch. `null` = out of coverage / upstream down (cascade
// falls through); `[]` = covered, no active warnings (authoritative). All normalise to the
// shared WeatherAlert shape and stamp `source` so the UI can show the "official" badge.

const UA = "WetterGetter.de/2.2 (+https://wettergetter.de)";

async function getJson<T>(url: string, revalidate: number, headers?: Record<string, string>): Promise<T | null> {
  const ctrl = new AbortController();
  const to = setTimeout(() => ctrl.abort(), 6000);
  try {
    const res = await fetch(url, { signal: ctrl.signal, next: { revalidate }, headers: { "User-Agent": UA, ...headers } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(to);
  }
}

// CAP severity (Extreme|Severe|Moderate|Minor|Unknown) → our 4-level scale. DWD, NWS and
// MeteoAlarm all use CAP, so one mapping serves all three.
function capSeverity(s?: string): WeatherAlert["severity"] {
  switch ((s ?? "").toLowerCase()) {
    case "extreme": return "extreme";
    case "severe": return "warning";
    case "moderate": return "watch";
    default: return "advisory";
  }
}

// Event phrase → icon. Matches German AND English keywords, so it works across authorities.
export function alertIcon(event: string): string {
  const e = event.toLowerCase();
  if (/gewitter|thunder|lightning|雷/.test(e)) return "zap";
  if (/regen|rain|hochwasser|flood|flut|雨|洪水|浸水/.test(e)) return "cloud-rain";
  if (/schnee|snow|glätte|glatteis|frost|ice|winter|雪|着雪|なだれ/.test(e)) return "thermometer";
  if (/wind|sturm|storm|böen|gust|orkan|hurricane|tornado|風|波|高潮/.test(e)) return "wind";
  if (/hitze|heat|uv|高温|熱中症/.test(e)) return "sun";
  if (/nebel|fog|霧/.test(e)) return "eye";
  return "triangle-alert";
}

// ── DWD / Bright Sky (Germany, incl. coastal) ───────────────────────────────────────────
const DE_BBOX: BBox = { latMin: 47.0, latMax: 55.3, lonMin: 5.5, lonMax: 15.6 };

export const dwdAlerts: AlertResolver = async (lat, lon, locale) => {
  if (!inBBox(lat, lon, DE_BBOX)) return null;
  const d = await getJson<BrightSkyResponse>(`https://api.brightsky.dev/alerts?lat=${lat}&lon=${lon}`, 600);
  if (!d) return null;
  const de = locale === "de";
  return (d.alerts ?? []).map((a, i): WeatherAlert => ({
    id: String(a.alert_id ?? a.id ?? `dwd-${i}`),
    severity: capSeverity(a.severity),
    icon: alertIcon(a.event_en ?? a.event_de ?? ""),
    title: (de ? a.headline_de : a.headline_en) ?? a.headline_de ?? "Wetterwarnung",
    detail: (de ? a.description_de : a.description_en) ?? a.description_de ?? "",
    source: "DWD",
    onset: a.onset,
    expires: a.expires,
  }));
};

// ── NWS / weather.gov (United States + territories) ─────────────────────────────────────
// CONUS + Alaska + Hawaii + Puerto Rico (a coarse box; Guam/Pacific are out of scope).
const US_BBOX: BBox = { latMin: 17.5, latMax: 72.0, lonMin: -179.5, lonMax: -64.5 };

export const nwsAlerts: AlertResolver = async (lat, lon) => {
  if (!inBBox(lat, lon, US_BBOX)) return null;
  const d = await getJson<NwsResponse>(
    `https://api.weather.gov/alerts/active?point=${lat.toFixed(4)},${lon.toFixed(4)}`,
    300,
    { Accept: "application/geo+json" },
  );
  if (!d) return null;
  return (d.features ?? []).map((f, i): WeatherAlert => {
    const p = f.properties ?? {};
    return {
      id: String(f.id ?? `nws-${i}`),
      severity: capSeverity(p.severity),
      icon: alertIcon(p.event ?? ""),
      title: p.headline ?? p.event ?? "Weather alert",
      detail: p.description ?? p.instruction ?? "",
      source: "NWS",
      onset: p.onset,
      expires: p.expires ?? p.ends,
    };
  });
};

// ── JMA (Japan) ─────────────────────────────────────────────────────────────────────────
// Warnings are per prefectural office; we map the point to the nearest office (jma-areas)
// and read its warning JSON. Active = any area warning whose status isn't "解除" (cancelled).
// The official `headlineText` (Japanese) is used as the alert text — safe and human-readable.
const JP_BBOX: BBox = { latMin: 24.0, latMax: 46.0, lonMin: 122.0, lonMax: 154.0 };

export const jmaAlerts: AlertResolver = async (lat, lon) => {
  if (!inBBox(lat, lon, JP_BBOX)) return null;
  const code = nearestJmaOffice(lat, lon);
  const d = await getJson<JmaWarningResponse>(
    `https://www.jma.go.jp/bosai/warning/data/warning/${code}.json`, 600,
  );
  if (!d) return null;
  const active = (d.areaTypes ?? []).some((t) =>
    (t.areas ?? []).some((a) =>
      (a.warnings ?? []).some((w) => w.code && w.code !== "00" && w.status !== "解除")));
  if (!active) return []; // covered, nothing active
  const head = (d.headlineText ?? "").trim();
  const severity: WeatherAlert["severity"] =
    head.includes("特別警報") ? "extreme" : head.includes("警報") ? "warning" : "watch";
  return [{
    id: `jma-${code}`,
    severity,
    icon: alertIcon(head),
    title: head || "気象警報・注意報",
    detail: head,
    source: "JMA",
    onset: d.reportDatetime,
  }];
};

// ── MeteoAlarm (Europe, EUMETNET) — env-gated ───────────────────────────────────────────
// The public EDR API only exposes `locations` queries (no lat/lon position), so a clean
// by-coordinate feed needs an EUMETNET re-user endpoint. Configure it and this activates
// for all of Europe; unset → Europe (outside DE) uses derived advisories.
//   METEOALARM_API_URL   — a GeoJSON endpoint template with {lat}/{lon} placeholders
//   METEOALARM_API_TOKEN — optional bearer token
const EU_BBOX: BBox = { latMin: 34.0, latMax: 72.0, lonMin: -25.0, lonMax: 45.0 };

export const meteoAlarmAlerts: AlertResolver = async (lat, lon, locale) => {
  const base = process.env.METEOALARM_API_URL;
  if (!base || !inBBox(lat, lon, EU_BBOX)) return null;
  const token = process.env.METEOALARM_API_TOKEN;
  const url = base.replace("{lat}", String(lat)).replace("{lon}", String(lon));
  const d = await getJson<MeteoAlarmResponse>(url, 600, token ? { Authorization: `Bearer ${token}` } : undefined);
  if (!d) return null;
  const de = locale === "de";
  return (d.features ?? []).map((f, i): WeatherAlert => {
    const p = f.properties ?? {};
    return {
      id: `ma-${i}`,
      severity: capSeverity(p.severity),
      icon: alertIcon(p.event ?? ""),
      title: p.headline ?? p.event ?? (de ? "Wetterwarnung" : "Weather warning"),
      detail: p.description ?? "",
      source: "MeteoAlarm",
      onset: p.onset,
      expires: p.expires,
    };
  });
};
