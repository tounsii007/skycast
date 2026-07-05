// View statistics — which frontend screens are most visited (session-independent).
//
// GET /api/views/stats              → JSON: total hits + per-view counts, busiest first.
// GET /api/views/stats?format=html  → a self-contained HTML dashboard of the same data.
//
// Counts come from src/lib/api-stats.ts (view_stats, BIGINT-safe as strings). NOT
// wrapped — reading the stats must not be recorded as a view. force-dynamic.
import { getViewStats, type ViewStat } from "@/lib/api-stats";
import { requireStatsToken } from "@/lib/stats-auth";

export const dynamic = "force-dynamic";

const NO_STORE = { "cache-control": "no-store" };

export async function GET(req: Request): Promise<Response> {
  const denied = requireStatsToken(req);
  if (denied) return denied;
  let stats;
  try {
    stats = await getViewStats();
  } catch (e) {
    console.error("[views/stats] getViewStats failed:", e);
    return Response.json(
      { error: "view stats unavailable" },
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

const grp = (n: string) => Number(n).toLocaleString("en-US");

function renderHtml(stats: {
  generatedAt: string;
  totals: { hits: string; views: number };
  views: ViewStat[];
}): string {
  const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
  const max = stats.views.reduce((m, v) => Math.max(m, Number(v.hits)), 0) || 1;
  const rows = stats.views
    .map((v) => {
      const last = v.lastSeen ? new Date(v.lastSeen).toLocaleString("en-GB") : "—";
      const w = (Number(v.hits) / max) * 100;
      return `<tr>
        <td class="vw">${esc(v.view)}</td>
        <td class="num">${grp(v.hits)}</td>
        <td class="num">${(v.share * 100).toFixed(1)}%</td>
        <td class="bar"><span style="width:${w.toFixed(1)}%"></span></td>
        <td class="when">${esc(last)}</td>
      </tr>`;
    })
    .join("");

  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>View Statistics</title>
<style>
  :root{color-scheme:dark}
  body{margin:0;background:#0b0f17;color:#e6edf3;font:14px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
  .wrap{max-width:900px;margin:0 auto;padding:32px 20px}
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
  .vw{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:#79c0ff}
  .num,.when{font-variant-numeric:tabular-nums}
  td.num{text-align:right}
  .bar{width:38%}.bar span{display:block;height:10px;border-radius:5px;background:linear-gradient(90deg,#1f6feb,#56d364)}
  .when{color:#8b97a7;font-size:12px}
</style></head><body><div class="wrap">
  <h1>View Statistics</h1>
  <div class="sub">${stats.totals.views} views tracked · generated ${esc(stats.generatedAt)}</div>
  <div class="cards">
    <div class="card"><div class="v">${grp(stats.totals.hits)}</div><div class="k">Total view hits</div></div>
    <div class="card"><div class="v">${stats.totals.views}</div><div class="k">Distinct views</div></div>
  </div>
  <table>
    <thead><tr><th>View</th><th>Hits</th><th>Share</th><th>Distribution</th><th>Last seen</th></tr></thead>
    <tbody>${rows || `<tr><td colspan="5" style="text-align:center;color:#8b97a7;padding:24px">No views recorded yet.</td></tr>`}</tbody>
  </table>
</div></body></html>`;
}
