// API statistics — per-endpoint call counters for every backend route.
//
// GET /api/stats              → JSON: aggregate totals + per-endpoint stats (calls,
//                               errors, error rate, avg latency, first/last seen),
//                               sorted by call volume (busiest first).
// GET /api/stats?format=html  → a self-contained HTML dashboard of the same data.
//
// Counts come from src/lib/api-stats.ts (BIGINT-safe, returned as strings so very
// high totals never lose precision). NOT wrapped with withApiCounter — reading the
// stats must not inflate them. force-dynamic so it is never cached/prerendered.
import { getStats, type EndpointStat } from "@/lib/api-stats";
import { requireStatsToken } from "@/lib/stats-auth";

export const dynamic = "force-dynamic";

const NO_STORE = { "cache-control": "no-store" };

export async function GET(req: Request): Promise<Response> {
  const denied = requireStatsToken(req);
  if (denied) return denied;
  let stats;
  try {
    stats = await getStats();
  } catch (e) {
    // Log the cause server-side; never leak the raw error string to the caller.
    console.error("[stats] getStats failed:", e);
    return Response.json(
      { error: "stats unavailable" },
      { status: 503, headers: NO_STORE },
    );
  }

  const url = new URL(req.url);
  if (url.searchParams.get("format") === "html") {
    return new Response(renderHtml(stats), {
      status: 200,
      headers: { "content-type": "text/html; charset=utf-8", ...NO_STORE },
    });
  }
  return Response.json(stats, { headers: NO_STORE });
}

const grp = (n: string) => Number(n).toLocaleString("en-US"); // group digits for display

function renderHtml(stats: {
  generatedAt: string;
  totals: { calls: string; errors: string; endpoints: number };
  endpoints: EndpointStat[];
}): string {
  const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
  const rows = stats.endpoints
    .map((e) => {
      const pct = (e.errorRate * 100).toFixed(e.errorRate > 0 && e.errorRate < 0.01 ? 2 : 1);
      const errCls = e.errorRate >= 0.05 ? "bad" : e.errorRate > 0 ? "warn" : "ok";
      const last = e.lastCalled ? new Date(e.lastCalled).toLocaleString("en-GB") : "—";
      return `<tr>
        <td class="ep">/api/${esc(e.endpoint)}</td>
        <td><span class="m m-${e.method}">${e.method}</span></td>
        <td class="num">${grp(e.calls)}</td>
        <td class="num ${errCls}">${grp(e.errors)}</td>
        <td class="num ${errCls}">${pct}%</td>
        <td class="num">${e.avgMs} ms</td>
        <td class="when">${esc(last)}</td>
      </tr>`;
    })
    .join("");

  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>API Statistics</title>
<style>
  :root{color-scheme:dark}
  body{margin:0;background:#0b0f17;color:#e6edf3;font:14px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
  .wrap{max-width:1000px;margin:0 auto;padding:32px 20px}
  h1{font-size:22px;margin:0 0 4px}
  .sub{color:#8b97a7;font-size:13px;margin-bottom:24px}
  .cards{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:24px}
  .card{background:#141b27;border:1px solid #222d3d;border-radius:14px;padding:16px 20px;min-width:140px}
  .card .v{font-size:26px;font-weight:700}
  .card .k{color:#8b97a7;font-size:12px;text-transform:uppercase;letter-spacing:.04em}
  table{width:100%;border-collapse:collapse;background:#141b27;border:1px solid #222d3d;border-radius:14px;overflow:hidden}
  th,td{padding:10px 14px;text-align:left;border-bottom:1px solid #1d2735}
  th{color:#8b97a7;font-size:12px;text-transform:uppercase;letter-spacing:.04em;background:#101724}
  tr:last-child td{border-bottom:none}
  .ep{font-family:ui-monospace,SFMono-Regular,Menlo,monospace}
  .num,.when{font-variant-numeric:tabular-nums}
  td.num{text-align:right}
  .ok{color:#3fb950}.warn{color:#d29922}.bad{color:#f85149}
  .m{font-size:11px;font-weight:700;padding:2px 7px;border-radius:6px;background:#1f6feb33;color:#79c0ff}
  .m-POST{background:#23863633;color:#56d364}.m-PUT{background:#9e6a0333;color:#e3b341}.m-DELETE{background:#da363322;color:#ff7b72}
  .when{color:#8b97a7;font-size:12px}
</style></head><body><div class="wrap">
  <h1>API Statistics</h1>
  <div class="sub">${stats.totals.endpoints} endpoints · generated ${esc(stats.generatedAt)}</div>
  <div class="cards">
    <div class="card"><div class="v">${grp(stats.totals.calls)}</div><div class="k">Total calls</div></div>
    <div class="card"><div class="v">${grp(stats.totals.errors)}</div><div class="k">Total errors</div></div>
    <div class="card"><div class="v">${stats.totals.endpoints}</div><div class="k">Endpoints</div></div>
  </div>
  <table>
    <thead><tr><th>Endpoint</th><th>Method</th><th>Calls</th><th>Errors</th><th>Err&nbsp;%</th><th>Avg</th><th>Last call</th></tr></thead>
    <tbody>${rows || `<tr><td colspan="7" style="text-align:center;color:#8b97a7;padding:24px">No calls recorded yet.</td></tr>`}</tbody>
  </table>
</div></body></html>`;
}
