// Per-PAGE + per-CATEGORY + per-DIMENSION analytics (aggregated, anonymous). Companion to
// /api/views/stats (which is the legacy per-screen rollup).
//
// GET /api/views/pages                 → JSON: { pages, categories, dims }
// GET /api/views/pages?format=html     → self-contained HTML dashboard (the three reports)
// GET /api/views/pages?limit=500       → cap the top-pages list (default 200, max 5000)
//
// Token-gated (requireStatsToken); force-dynamic; reading must never be recorded as a view.
import { getPageStats, getCategoryStats, getDimStats } from "@/lib/api-stats";
import type { PageStatJson, CategoryStatJson, DimStatJson } from "@/lib/api/stats";
import { requireStatsToken } from "@/lib/stats-auth";

export const dynamic = "force-dynamic";
const NO_STORE = { "cache-control": "no-store" };

export async function GET(req: Request): Promise<Response> {
  const denied = requireStatsToken(req);
  if (denied) return denied;
  const url = new URL(req.url);
  const limit = Math.max(1, Math.min(5000, Number(url.searchParams.get("limit")) || 200));
  let pages, categories, dims;
  try {
    [pages, categories, dims] = await Promise.all([getPageStats(limit), getCategoryStats(), getDimStats()]);
  } catch (e) {
    console.error("[views/pages] stats unavailable:", e);
    return Response.json({ error: "page stats unavailable" }, { status: 503, headers: NO_STORE });
  }
  if (url.searchParams.get("format") === "html") {
    return new Response(renderHtml(pages, categories, dims), {
      status: 200,
      headers: { "content-type": "text/html; charset=utf-8", ...NO_STORE },
    });
  }
  return Response.json({ pages, categories, dims }, { headers: NO_STORE });
}

const grp = (n: string | number) => Number(n).toLocaleString("de-DE");
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

function barRows(items: Array<{ label: string; hits: string; share: number; extra?: string; last?: string | null }>): string {
  const max = items.reduce((m, v) => Math.max(m, Number(v.hits)), 0) || 1;
  return items.map((v) => {
    const w = (Number(v.hits) / max) * 100;
    const last = v.last ? new Date(v.last).toLocaleString("de-DE") : "";
    return `<tr>
      <td class="vw">${esc(v.label)}</td>
      <td class="num">${grp(v.hits)}</td>
      <td class="num">${(v.share * 100).toFixed(1)}%</td>
      ${v.extra !== undefined ? `<td class="num">${esc(v.extra)}</td>` : ""}
      <td class="bar"><span style="width:${w.toFixed(1)}%"></span></td>
      ${v.last !== undefined ? `<td class="when">${esc(last)}</td>` : ""}
    </tr>`;
  }).join("");
}

const DIM_LABEL: Record<string, string> = { country: "Land", lang: "Sprache", device: "Gerätetyp", engine: "Suchmaschine", source: "Klickquelle" };

function renderHtml(
  pages: { generatedAt: string; totals: { hits: string; pages: number }; pages: PageStatJson[] },
  categories: { totals: { hits: string; pages: number }; categories: CategoryStatJson[] },
  dims: { dims: DimStatJson[] },
): string {
  const pageRows = barRows(pages.pages.map((p) => ({ label: p.path, hits: p.hits, share: p.share, last: p.lastSeen })));
  const catRows = barRows(categories.categories.map((c) => ({ label: c.category, hits: c.hits, share: c.share, extra: grp(c.pages) })));
  const byDim = new Map<string, DimStatJson[]>();
  for (const d of dims.dims) { (byDim.get(d.dim) ?? byDim.set(d.dim, []).get(d.dim)!).push(d); }
  const dimSections = [...byDim.entries()].map(([dim, rows]) => `
    <h2>${esc(DIM_LABEL[dim] ?? dim)}</h2>
    <table><thead><tr><th>${esc(DIM_LABEL[dim] ?? dim)}</th><th>Aufrufe</th><th>Anteil</th><th>Verteilung</th></tr></thead>
    <tbody>${barRows(rows.map((r) => ({ label: r.value, hits: r.hits, share: r.share })))}</tbody></table>`).join("");

  return `<!doctype html><html lang="de"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Seiten-Statistik</title>
<style>
  :root{color-scheme:dark}
  body{margin:0;background:#0b0f17;color:#e6edf3;font:14px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
  .wrap{max-width:960px;margin:0 auto;padding:32px 20px}
  h1{font-size:22px;margin:0 0 4px}h2{font-size:16px;margin:28px 0 10px;color:#c9d4e0}
  .sub{color:#8b97a7;font-size:13px;margin-bottom:24px}
  .cards{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:24px}
  .card{background:#141b27;border:1px solid #222d3d;border-radius:14px;padding:16px 20px;min-width:150px}
  .card .v{font-size:26px;font-weight:700}.card .k{color:#8b97a7;font-size:12px;text-transform:uppercase;letter-spacing:.04em}
  table{width:100%;border-collapse:collapse;background:#141b27;border:1px solid #222d3d;border-radius:14px;overflow:hidden;margin-bottom:8px}
  th,td{padding:9px 14px;text-align:left;border-bottom:1px solid #1d2735}
  th{color:#8b97a7;font-size:12px;text-transform:uppercase;letter-spacing:.04em;background:#101724}
  tr:last-child td{border-bottom:none}
  .vw{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:#79c0ff;max-width:420px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .num,.when{font-variant-numeric:tabular-nums}td.num{text-align:right}
  .bar{width:26%}.bar span{display:block;height:10px;border-radius:5px;background:linear-gradient(90deg,#1f6feb,#56d364)}
  .when{color:#8b97a7;font-size:12px}
</style></head><body><div class="wrap">
  <h1>Seiten-Statistik</h1>
  <div class="sub">Aggregiert & anonym · generiert ${esc(pages.generatedAt)}</div>
  <div class="cards">
    <div class="card"><div class="v">${grp(pages.totals.hits)}</div><div class="k">Aufrufe gesamt</div></div>
    <div class="card"><div class="v">${grp(pages.totals.pages)}</div><div class="k">Erfasste Seiten</div></div>
    <div class="card"><div class="v">${categories.categories.length}</div><div class="k">Kategorien</div></div>
  </div>
  <h2>Top-Seiten</h2>
  <table><thead><tr><th>Seite</th><th>Aufrufe</th><th>Anteil</th><th>Verteilung</th><th>Zuletzt</th></tr></thead>
  <tbody>${pageRows || `<tr><td colspan="5" style="text-align:center;color:#8b97a7;padding:24px">Noch keine Aufrufe erfasst.</td></tr>`}</tbody></table>
  <h2>Kategorien</h2>
  <table><thead><tr><th>Kategorie</th><th>Aufrufe</th><th>Anteil</th><th>Seiten</th><th>Verteilung</th></tr></thead>
  <tbody>${catRows || `<tr><td colspan="5" style="text-align:center;color:#8b97a7;padding:24px">—</td></tr>`}</tbody></table>
  ${dimSections}
</div></body></html>`;
}
