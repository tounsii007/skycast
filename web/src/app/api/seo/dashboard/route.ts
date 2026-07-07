// SEO DASHBOARD (Phase 1) — the submission INVENTORY the whole SEO program measures
// against: how many URLs we hand Google, grouped per sitemap category / country /
// language. This is the always-available baseline; Phase 2 (Search Console ingestion)
// and Phase 3 (AdSense) attach indexed/impression/ranking/revenue numbers to these same
// groupings.
//
// GET /api/seo/dashboard              → JSON (the raw inventory).
// GET /api/seo/dashboard?format=html  → a self-contained HTML dashboard.
//
// Gated by STATS_TOKEN (Bearer) via requireStatsToken — same fail-closed gate as the
// operational /api/stats telemetry, so no new secret. force-dynamic: never cached.
import { buildSeoInventory, type SeoInventory } from "@/lib/seo/inventory";
import { requireStatsToken } from "@/lib/stats-auth";

export const dynamic = "force-dynamic";

const NO_STORE = { "cache-control": "no-store" };

export async function GET(req: Request): Promise<Response> {
  const denied = requireStatsToken(req);
  if (denied) return denied;

  let inv: SeoInventory;
  try {
    inv = await buildSeoInventory(new Date().toISOString());
  } catch (e) {
    console.error("[seo-dashboard] buildSeoInventory failed:", e);
    return Response.json({ error: "inventory unavailable" }, { status: 503, headers: NO_STORE });
  }

  const url = new URL(req.url);
  if (url.searchParams.get("format") === "html") {
    return new Response(renderHtml(inv), {
      status: 200,
      headers: { "content-type": "text/html; charset=utf-8", ...NO_STORE },
    });
  }
  return Response.json(inv, { headers: NO_STORE });
}

const grp = (n: number) => n.toLocaleString("en-US");
const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

function renderHtml(inv: SeoInventory): string {
  // Category rows, busiest (most URLs) first. City bulk is folded in as a pseudo-category
  // so the table reads as the full sitemap family, exactly as Search Console will group it.
  const catRows = [
    { key: "core", urls: inv.core.urls, chunks: inv.core.chunks, priority: 1 },
    ...(inv.cities.urls !== null
      ? [{ key: "cities", urls: inv.cities.urls, chunks: inv.cities.chunks ?? 0, priority: 0.9 }]
      : []),
    ...inv.categories,
  ]
    .sort((a, b) => b.urls - a.urls)
    .map((c) => {
      const share = inv.totals.urls > 0 ? ((c.urls / inv.totals.urls) * 100).toFixed(1) : "0.0";
      return `<tr>
        <td class="ep">${esc(c.key)}</td>
        <td class="num">${grp(c.urls)}</td>
        <td class="num muted">${grp(c.chunks)}</td>
        <td class="num muted">${c.priority}</td>
        <td class="num muted">${share}%</td>
        <td class="num soon">—</td>
        <td class="num soon">—</td>
      </tr>`;
    })
    .join("");

  const countryRows = inv.countries.top
    .map(
      (c, i) => `<tr>
        <td class="num muted">${i + 1}</td>
        <td>${esc(c.name)} <span class="cc">${esc(c.cc)}</span></td>
        <td class="ep muted">/country/${esc(c.slug)}</td>
        <td class="num">${grp(c.urls)}</td>
        <td class="num soon">—</td>
      </tr>`,
    )
    .join("");

  const langChips = inv.languages.locales
    .map((l) => `<span class="chip"><b>${esc(l.code)}</b> ${esc(l.name)}</span>`)
    .join("");

  const dbWarn = inv.dbAvailable
    ? ""
    : `<div class="warn-banner">⚠️ Postgres-Ortsspeicher nicht erreichbar — Städte- und Länderzahlen fehlen oder sind veraltet. Kategorien/Sprachen stimmen dennoch.</div>`;

  return `<!doctype html><html lang="de"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>SEO-Dashboard · Inventar</title>
<style>
  :root{color-scheme:dark}
  *{box-sizing:border-box}
  body{margin:0;background:#0b0f17;color:#e6edf3;font:14px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
  .wrap{max-width:1040px;margin:0 auto;padding:32px 20px 64px}
  h1{font-size:22px;margin:0 0 4px}
  h2{font-size:15px;margin:32px 0 12px;color:#c9d3e0;text-transform:uppercase;letter-spacing:.05em}
  .sub{color:#8b97a7;font-size:13px;margin-bottom:20px}
  a{color:#79c0ff}
  .cards{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:8px}
  .card{background:#141b27;border:1px solid #222d3d;border-radius:14px;padding:16px 20px;min-width:150px;flex:1}
  .card .v{font-size:26px;font-weight:700;font-variant-numeric:tabular-nums}
  .card .k{color:#8b97a7;font-size:12px;text-transform:uppercase;letter-spacing:.04em}
  table{width:100%;border-collapse:collapse;background:#141b27;border:1px solid #222d3d;border-radius:14px;overflow:hidden}
  th,td{padding:9px 14px;text-align:left;border-bottom:1px solid #1d2735}
  th{color:#8b97a7;font-size:12px;text-transform:uppercase;letter-spacing:.04em;background:#101724;white-space:nowrap}
  tr:last-child td{border-bottom:none}
  .ep{font-family:ui-monospace,SFMono-Regular,Menlo,monospace}
  .num{text-align:right;font-variant-numeric:tabular-nums}
  .muted{color:#8b97a7}
  .soon{color:#4b5666}
  .cc{color:#8b97a7;font-size:11px;font-family:ui-monospace,monospace;margin-left:4px}
  .chip{display:inline-block;background:#101724;border:1px solid #222d3d;border-radius:999px;padding:3px 10px;margin:0 6px 6px 0;font-size:12px;color:#c9d3e0}
  .chip b{color:#79c0ff}
  .note{background:#101a2b;border:1px solid #1f3a5f;border-radius:12px;padding:14px 16px;margin:20px 0;font-size:13px;color:#a9b9cc}
  .note b{color:#e6edf3}
  .warn-banner{background:#2a1d10;border:1px solid #5a3d1f;border-radius:12px;padding:12px 16px;margin:16px 0;font-size:13px;color:#e3b341}
  .scroll{overflow-x:auto}
</style></head><body><div class="wrap">
  <h1>SEO-Dashboard <span style="color:#8b97a7;font-weight:400;font-size:15px">· Inventar (Phase 1)</span></h1>
  <div class="sub">
    ${esc(inv.siteUrl)} · Sitemap-Index: <a href="${esc(inv.sitemapIndex)}">${esc(inv.sitemapIndex)}</a>
    · Populations-Untergrenze ${grp(inv.minPop)} · generiert ${esc(inv.generatedAt)}
  </div>

  ${dbWarn}

  <div class="cards">
    <div class="card"><div class="v">${grp(inv.totals.urls)}</div><div class="k">URLs an Google</div></div>
    <div class="card"><div class="v">${grp(inv.totals.chunks)}</div><div class="k">Sitemap-Chunks</div></div>
    <div class="card"><div class="v">${grp(inv.cities.urls ?? 0)}</div><div class="k">Städte-URLs</div></div>
    <div class="card"><div class="v">${grp(inv.countries.total)}</div><div class="k">Länder</div></div>
    <div class="card"><div class="v">${inv.languages.locales.length}</div><div class="k">Sprachen</div></div>
  </div>

  <div class="note">
    <b>Was hier live ist:</b> das <b>Inventar</b> — die URLs, die wir Google vorlegen, gruppiert genau wie Search Console
    später die Abdeckung meldet. Die Spalten <b>Indexiert</b> und <b>Impressionen</b> (—) füllt <b>Phase 2</b> (GSC-Ingestion);
    Umsatz &amp; „&gt;90 Tage nicht indexiert" kommen in <b>Phase 3</b>.
  </div>

  <h2>Pro Sitemap-Kategorie</h2>
  <div class="scroll"><table>
    <thead><tr>
      <th>Kategorie</th><th class="num">URLs</th><th class="num">Chunks</th><th class="num">Priorität</th>
      <th class="num">Anteil</th><th class="num">Indexiert</th><th class="num">Rate</th>
    </tr></thead>
    <tbody>${catRows}</tbody>
  </table></div>

  <h2>Top-Länder nach indexierbaren Städte-URLs</h2>
  <div class="scroll"><table>
    <thead><tr>
      <th class="num">#</th><th>Land</th><th>Hub</th><th class="num">Städte-URLs</th><th class="num">Indexiert</th>
    </tr></thead>
    <tbody>${countryRows || `<tr><td colspan="5" style="text-align:center;color:#8b97a7;padding:24px">Keine Daten (DB nicht erreichbar).</td></tr>`}</tbody>
  </table></div>

  <h2>Sprachen · ${inv.languages.locales.length} SEO-Locales</h2>
  <div class="note" style="background:#141b27;border-color:#222d3d;color:#a9b9cc">
    <b>${grp(inv.languages.localizableBasePaths)}</b> lokalisierbare Basis-Pfade × ${inv.languages.locales.length} Sprachen
    = <b>${grp(inv.languages.localizedVariants)}</b> lokalisierte URL-Varianten (via hreflang-Alternates).
    Welche Sprache am besten performt, misst Phase 2 über GSC-Impressionen je <code>/&lt;lang&gt;/</code>-Präfix.
  </div>
  <div>${langChips}</div>

</div></body></html>`;
}
