// Embeddable weather widget — the target of the copyable <iframe> from the widget builder.
// A ROUTE HANDLER (not a page) so it renders a fully self-contained HTML document with NO
// app shell / consent / ads. Explicitly framable (`frame-ancestors *`) so any third-party
// site can embed it — the natural-backlink motor. Wrapped in a link back to the city page.
import { isLocale, LOCALES, type Locale } from "@/i18n/config";
import { resolveCoordPlace } from "@/lib/db";
import { getForecast } from "@/lib/api";
import { codeToLabel, fmtHour } from "@/lib/weather";
import { SITE, cityPath } from "@/lib/seo";

// A route handler under the dynamic `[locale]` segment is only REGISTERED in the
// production build if it declares its own generateStaticParams() — without it Next 16
// drops the route entirely (→ 404 in prod, even though `next dev` compiles it on demand).
// Mirrors the sibling manifest.webmanifest/route.ts, the one route handler that works.
export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

// Reads request query params (lat/lon/size/…) → must be dynamic; a `revalidate` export
// makes the build treat it as static and serve a stale empty render. The Cache-Control
// header on the response gives the CDN its caching instead.
export const dynamic = "force-dynamic";

const BGS = [
  "linear-gradient(135deg,#2563eb,#38bdf8)",
  "linear-gradient(135deg,#0b1628,#1e293b)",
  "linear-gradient(135deg,#8b5cf6,#2563eb)",
  "linear-gradient(135deg,#f97316,#facc15)",
  "linear-gradient(135deg,#0f766e,#22c55e)",
];

const HTML_HEADERS: Record<string, string> = {
  "content-type": "text/html; charset=utf-8",
  // Query-scoped; let the CDN absorb repeats. Framing is allowed by the nginx edge
  // (X-Frame-Options is omitted for /<locale>/widget) — see deploy/nginx.conf.
  "cache-control": "public, s-maxage=900, stale-while-revalidate=86400",
  "x-content-type-options": "nosniff",
};

/** WMO weather code → emoji (self-contained, no icon-font/SVG dependency). */
function emoji(code: number, isDay: boolean): string {
  if (code === 0) return isDay ? "☀️" : "🌙";
  if (code === 1 || code === 2) return isDay ? "🌤️" : "☁️";
  if (code === 3) return "☁️";
  if (code === 45 || code === 48) return "🌫️";
  if (code >= 51 && code <= 57) return "🌦️";
  if (code >= 61 && code <= 67) return "🌧️";
  if (code >= 71 && code <= 77) return "🌨️";
  if (code >= 80 && code <= 82) return "🌦️";
  if (code === 85 || code === 86) return "🌨️";
  if (code >= 95) return "⛈️";
  return "🌡️";
}

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}

export async function GET(req: Request, ctx: { params: Promise<{ locale: string }> }): Promise<Response> {
  const { locale: rawLocale } = await ctx.params;
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "de";
  const sp = new URL(req.url).searchParams;

  const lat = Number(sp.get("lat"));
  const lon = Number(sp.get("lon"));
  if (!Number.isFinite(lat) || Math.abs(lat) > 90 || !Number.isFinite(lon) || Math.abs(lon) > 180) {
    return new Response(page(locale, "<div style='padding:16px;color:#94a3b8;font:14px system-ui'>Kein gültiger Ort.</div>"), { status: 400, headers: HTML_HEADERS });
  }

  const size = (["small", "medium", "large"] as const).find((s) => s === sp.get("size")) ?? "medium";
  const bg = BGS[Math.max(0, Math.min(BGS.length - 1, Number(sp.get("bg")) || 0))];
  const o = (sp.get("o") ?? "111110").padEnd(6, "1"); // temp,condition,hourly,precip,wind,air
  const on = (i: number) => o[i] !== "0";

  let place: Awaited<ReturnType<typeof resolveCoordPlace>> = null;
  let forecast: Awaited<ReturnType<typeof getForecast>>;
  try {
    [place, forecast] = await Promise.all([resolveCoordPlace(lat, lon, sp.get("name")), getForecast(lat, lon)]);
  } catch {
    return new Response(page(locale, "<div style='padding:16px;color:#94a3b8;font:14px system-ui'>Wetter derzeit nicht verfügbar.</div>"), { status: 200, headers: HTML_HEADERS });
  }

  const name = esc(place?.name ?? (sp.get("name") || "—"));
  const cc = esc(place?.countryCode ?? "");
  const c = forecast.current;
  const width = size === "small" ? 240 : size === "medium" ? 320 : 380;
  const cond = esc(codeToLabel(c.weatherCode, locale, c.isDay));
  const link = place?.slug && place.countrySlug
    ? `${SITE}${cityPath(locale, place.countrySlug, place.slug)}`
    : `${SITE}/${locale}`;

  const hourly = on(2) && size !== "small"
    ? `<div style="margin-top:16px;display:flex;justify-content:space-between">` +
      forecast.hourly.slice(0, 4).map((h, i) =>
        `<div style="display:flex;flex-direction:column;align-items:center;gap:3px">
           <span style="font-size:10px;color:rgba(255,255,255,.7)">${i === 0 ? "Jetzt" : esc(fmtHour(h.time, locale))}</span>
           <span style="font-size:15px">${emoji(h.weatherCode, h.isDay)}</span>
           <span style="font-size:12px;font-weight:600">${Math.round(h.temperature)}°</span>
         </div>`).join("") + `</div>`
    : "";

  const extras = size === "large"
    ? `<div style="margin-top:16px;display:flex;gap:16px;font-size:12px;color:rgba(255,255,255,.85)">
         ${on(3) ? `<span>💧 ${Math.round(forecast.daily[0].precipitationProbability)}%</span>` : ""}
         ${on(4) ? `<span>🌬️ ${Math.round(c.windSpeed)} km/h</span>` : ""}
       </div>`
    : "";

  const card = `
    <a href="${link}" target="_blank" rel="noopener" style="text-decoration:none;color:#fff;display:block">
      <div style="width:${width}px;max-width:100%;position:relative;overflow:hidden;border-radius:20px;padding:18px 20px;background:${bg};box-shadow:0 10px 30px rgba(0,0,0,.25);font-family:ui-sans-serif,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif">
        <div style="display:flex;align-items:flex-start;justify-content:space-between">
          <div>
            <div style="font-size:14px;font-weight:700">${name}${cc ? `, ${cc}` : ""}</div>
            ${on(1) ? `<div style="font-size:12px;color:rgba(255,255,255,.8)">${cond}</div>` : ""}
          </div>
          <div style="font-size:34px;line-height:1">${emoji(c.weatherCode, c.isDay)}</div>
        </div>
        ${on(0) ? `<div style="margin-top:6px;font-size:46px;font-weight:800;line-height:1">${Math.round(c.temperature)}°</div>` : ""}
        ${on(1) ? `<div style="font-size:12px;color:rgba(255,255,255,.7)">Gefühlt ${Math.round(c.apparentTemperature)}°</div>` : ""}
        ${hourly}
        ${extras}
        <div style="margin-top:16px;text-align:right;font-size:10px;color:rgba(255,255,255,.55)">WetterGetter.de</div>
      </div>
    </a>`;

  return new Response(page(locale, card), { status: 200, headers: HTML_HEADERS });
}

function page(locale: string, inner: string): string {
  return `<!doctype html><html lang="${esc(locale)}"><head><meta charset="utf-8">` +
    `<meta name="viewport" content="width=device-width,initial-scale=1">` +
    `<meta name="robots" content="noindex"><title>WetterGetter Widget</title>` +
    `<style>html,body{margin:0;padding:0;background:transparent}</style></head>` +
    `<body>${inner}</body></html>`;
}
