// SEO DASHBOARD — the submission INVENTORY (Phase 1, always live) enriched with Google
// Search Console coverage/impressions/rankings (Phase 2) and AdSense revenue (Phase 3)
// whenever those have been ingested (see /api/seo/ingest). Every history read is best-
// effort, so the dashboard renders identically before the first ingest — the Phase 2/3
// sections simply appear once data exists.
//
// GET /api/seo/dashboard              → JSON (inventory + whatever history is present).
// GET /api/seo/dashboard?format=html  → self-contained HTML dashboard.
//
// Gated by STATS_TOKEN (Bearer). force-dynamic: never cached.
import { buildSeoInventory, type SeoInventory } from "@/lib/seo/inventory";
import { requireStatsToken } from "@/lib/stats-auth";
import { gscConfigured } from "@/lib/seo/google-auth";
import { adsenseConfigured } from "@/lib/seo/adsense-client";
import {
  categoryCoverage,
  topQueries,
  topSearch,
  rankingMovers,
  languagePerformance,
  latestSearchDate,
  latestAdsenseDate,
  revenueByDim,
  type CatCoverage,
  type QueryRow,
  type LangPerf,
  type RevenueRow,
} from "@/lib/seo/seo-store";
import type { MoversResult } from "@/lib/seo/movers";
import { LOCALES } from "@/lib/i18n";

export const dynamic = "force-dynamic";

const NO_STORE = { "cache-control": "no-store" };

interface History {
  configured: { gsc: boolean; adsense: boolean };
  searchDate: string | null;
  adsenseDate: string | null;
  coverage: Array<CatCoverage>;
  topQueries: QueryRow[];
  topCountries: QueryRow[];
  movers: MoversResult & { curDate: string | null; prevDate: string | null };
  languages: LangPerf[];
  revenueCountry: RevenueRow[];
  revenuePages: RevenueRow[];
  revenueTotal: number;
}

/** Fetch all Phase 2/3 history in parallel, best-effort (empty when nothing ingested). */
async function loadHistory(): Promise<History> {
  const knownLangs = new Set(LOCALES.filter((l) => l.code !== "en-US").map((l) => l.code));
  const [searchDate, adsenseDate] = await Promise.all([latestSearchDate("query"), latestAdsenseDate()]);
  const pageDate = await latestSearchDate("page");

  const [coverageMap, tq, tc, movers, languages, revenueCountry, revenuePages, revenueDomain] = await Promise.all([
    categoryCoverage(),
    searchDate ? topQueries(searchDate, 25) : Promise.resolve<QueryRow[]>([]),
    searchDate ? topSearch("country", searchDate, 15) : Promise.resolve<QueryRow[]>([]),
    rankingMovers(15),
    pageDate ? languagePerformance(pageDate, knownLangs) : Promise.resolve<LangPerf[]>([]),
    adsenseDate ? revenueByDim("country", adsenseDate, 15) : Promise.resolve<RevenueRow[]>([]),
    adsenseDate ? revenueByDim("page", adsenseDate, 20) : Promise.resolve<RevenueRow[]>([]),
    adsenseDate ? revenueByDim("domain", adsenseDate, 5) : Promise.resolve<RevenueRow[]>([]),
  ]);

  return {
    configured: { gsc: gscConfigured(), adsense: adsenseConfigured() },
    searchDate,
    adsenseDate,
    coverage: [...coverageMap.values()],
    topQueries: tq,
    topCountries: tc,
    movers,
    languages,
    revenueCountry,
    revenuePages,
    revenueTotal: revenueDomain.reduce((a, r) => a + r.earnings, 0),
  };
}

export async function GET(req: Request): Promise<Response> {
  const denied = requireStatsToken(req);
  if (denied) return denied;

  let inv: SeoInventory;
  let hist: History;
  try {
    [inv, hist] = await Promise.all([buildSeoInventory(new Date().toISOString()), loadHistory()]);
  } catch (e) {
    console.error("[seo-dashboard] build failed:", e);
    return Response.json({ error: "dashboard unavailable" }, { status: 503, headers: NO_STORE });
  }

  const url = new URL(req.url);
  if (url.searchParams.get("format") === "html") {
    return new Response(renderHtml(inv, hist), {
      status: 200,
      headers: { "content-type": "text/html; charset=utf-8", ...NO_STORE },
    });
  }
  return Response.json({ inventory: inv, history: hist }, { headers: NO_STORE });
}

const grp = (n: number) => n.toLocaleString("en-US");
const eur = (n: number) => n.toLocaleString("de-DE", { style: "currency", currency: "EUR" });
const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const shortUrl = (u: string) => esc(u.replace(/^https?:\/\/[^/]+/, "") || u);

function renderHtml(inv: SeoInventory, h: History): string {
  const covByCat = new Map(h.coverage.map((c) => [c.category, c]));

  // ── Category table (Indexiert/Rate filled from GSC coverage when present) ──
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
      const cov = covByCat.get(c.key);
      const idx = cov ? grp(cov.indexed) : "—";
      const rate = cov && cov.submitted > 0 ? `${((cov.indexed / cov.submitted) * 100).toFixed(1)}%` : "—";
      const rateCls = cov && cov.submitted > 0 ? (cov.indexed / cov.submitted >= 0.5 ? "ok" : cov.indexed / cov.submitted >= 0.2 ? "warn" : "bad") : "soon";
      return `<tr>
        <td class="ep">${esc(c.key)}</td>
        <td class="num">${grp(c.urls)}</td>
        <td class="num muted">${grp(c.chunks)}</td>
        <td class="num muted">${c.priority}</td>
        <td class="num muted">${share}%</td>
        <td class="num ${cov ? "" : "soon"}">${idx}</td>
        <td class="num ${rateCls}">${rate}</td>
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
      </tr>`,
    )
    .join("");

  // ── Phase 2/3 sections (rendered only when data exists) ──
  const queriesSection = h.topQueries.length
    ? section(
        `Top-Suchbegriffe · ${esc(h.searchDate ?? "")}`,
        `<div class="scroll"><table><thead><tr>
          <th>Suchbegriff</th><th class="num">Impressionen</th><th class="num">Klicks</th><th class="num">CTR</th><th class="num">Ø Pos.</th>
        </tr></thead><tbody>${h.topQueries
          .map(
            (q) => `<tr><td>${esc(q.key)}</td><td class="num">${grp(q.impressions)}</td>
            <td class="num muted">${grp(q.clicks)}</td><td class="num muted">${(q.ctr * 100).toFixed(1)}%</td>
            <td class="num muted">${q.position.toFixed(1)}</td></tr>`,
          )
          .join("")}</tbody></table></div>`,
      )
    : "";

  const moversSection =
    h.movers.gains.length || h.movers.losses.length
      ? section(
          `Ranking-Bewegungen · ${esc(h.movers.prevDate ?? "?")} → ${esc(h.movers.curDate ?? "?")}`,
          `<div class="two">
            ${moverTable("🚀 Gewinner", h.movers.gains, "ok")}
            ${moverTable("📉 Verlierer", h.movers.losses, "bad")}
          </div>`,
        )
      : "";

  const langSection = h.languages.length
    ? section(
        "Sprach-Performance (GSC)",
        `<div class="scroll"><table><thead><tr>
          <th>Sprache</th><th class="num">Impressionen</th><th class="num">Klicks</th><th class="num">Ø Pos.</th>
        </tr></thead><tbody>${h.languages
          .map(
            (l) => `<tr><td class="ep">${esc(l.lang)}</td><td class="num">${grp(l.impressions)}</td>
            <td class="num muted">${grp(l.clicks)}</td><td class="num muted">${l.avgPosition.toFixed(1)}</td></tr>`,
          )
          .join("")}</tbody></table></div>`,
      )
    : "";

  const revenueSection =
    h.revenueCountry.length || h.revenuePages.length
      ? section(
          `Werbeeinnahmen · ${esc(h.adsenseDate ?? "")}${h.revenueTotal ? ` · gesamt ${eur(h.revenueTotal)}` : ""}`,
          `<div class="two">
            ${revenueTable("Nach Land", h.revenueCountry, false)}
            ${revenueTable("Top-Seiten", h.revenuePages, true)}
          </div>`,
        )
      : "";

  const langChips = inv.languages.locales
    .map((l) => `<span class="chip"><b>${esc(l.code)}</b> ${esc(l.name)}</span>`)
    .join("");

  const dbWarn = inv.dbAvailable
    ? ""
    : `<div class="warn-banner">⚠️ Postgres-Ortsspeicher nicht erreichbar — Städte- und Länderzahlen fehlen oder sind veraltet.</div>`;

  const statusLine = [
    `GSC ${h.configured.gsc ? "✅" : "⚪ nicht konfiguriert"}${h.searchDate ? ` · Daten bis ${esc(h.searchDate)}` : h.configured.gsc ? " · noch kein Ingest" : ""}`,
    `AdSense ${h.configured.adsense ? "✅" : "⚪ nicht konfiguriert"}${h.adsenseDate ? ` · Daten bis ${esc(h.adsenseDate)}` : ""}`,
  ].join(" &nbsp;·&nbsp; ");

  return `<!doctype html><html lang="de"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>SEO-Dashboard · Weathervio</title>
<style>
  :root{color-scheme:dark}
  *{box-sizing:border-box}
  body{margin:0;background:#0b0f17;color:#e6edf3;font:14px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
  .wrap{max-width:1040px;margin:0 auto;padding:32px 20px 64px}
  h1{font-size:22px;margin:0 0 4px}
  h2{font-size:15px;margin:32px 0 12px;color:#c9d3e0;text-transform:uppercase;letter-spacing:.05em}
  h3{font-size:13px;margin:0 0 8px;color:#8b97a7}
  .sub{color:#8b97a7;font-size:13px;margin-bottom:8px}
  .status{color:#a9b9cc;font-size:13px;margin-bottom:20px}
  a{color:#79c0ff}
  .cards{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:8px}
  .card{background:#141b27;border:1px solid #222d3d;border-radius:14px;padding:16px 20px;min-width:140px;flex:1}
  .card .v{font-size:24px;font-weight:700;font-variant-numeric:tabular-nums}
  .card .k{color:#8b97a7;font-size:12px;text-transform:uppercase;letter-spacing:.04em}
  table{width:100%;border-collapse:collapse;background:#141b27;border:1px solid #222d3d;border-radius:14px;overflow:hidden}
  th,td{padding:9px 14px;text-align:left;border-bottom:1px solid #1d2735}
  th{color:#8b97a7;font-size:12px;text-transform:uppercase;letter-spacing:.04em;background:#101724;white-space:nowrap}
  tr:last-child td{border-bottom:none}
  .ep{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13px}
  .num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
  .muted{color:#8b97a7}.soon{color:#4b5666}
  .ok{color:#3fb950}.warn{color:#d29922}.bad{color:#f85149}
  .cc{color:#8b97a7;font-size:11px;font-family:ui-monospace,monospace;margin-left:4px}
  .chip{display:inline-block;background:#101724;border:1px solid #222d3d;border-radius:999px;padding:3px 10px;margin:0 6px 6px 0;font-size:12px;color:#c9d3e0}
  .chip b{color:#79c0ff}
  .note{background:#101a2b;border:1px solid #1f3a5f;border-radius:12px;padding:14px 16px;margin:16px 0;font-size:13px;color:#a9b9cc}
  .note b{color:#e6edf3}
  .warn-banner{background:#2a1d10;border:1px solid #5a3d1f;border-radius:12px;padding:12px 16px;margin:16px 0;font-size:13px;color:#e3b341}
  .scroll{overflow-x:auto}
  .two{display:grid;grid-template-columns:1fr 1fr;gap:16px}
  @media(max-width:720px){.two{grid-template-columns:1fr}}
</style></head><body><div class="wrap">
  <h1>SEO-Dashboard <span style="color:#8b97a7;font-weight:400;font-size:15px">· Weathervio</span></h1>
  <div class="sub">${esc(inv.siteUrl)} · <a href="${esc(inv.sitemapIndex)}">Sitemap-Index</a> · Pop-Floor ${grp(inv.minPop)} · ${esc(inv.generatedAt)}</div>
  <div class="status">${statusLine}</div>

  ${dbWarn}

  <div class="cards">
    <div class="card"><div class="v">${grp(inv.totals.urls)}</div><div class="k">URLs an Google</div></div>
    <div class="card"><div class="v">${grp(inv.cities.urls ?? 0)}</div><div class="k">Städte-URLs</div></div>
    <div class="card"><div class="v">${grp(inv.countries.total)}</div><div class="k">Länder</div></div>
    <div class="card"><div class="v">${inv.languages.locales.length}</div><div class="k">Sprachen</div></div>
    ${h.revenueTotal ? `<div class="card"><div class="v">${eur(h.revenueTotal)}</div><div class="k">Umsatz (letzter Tag)</div></div>` : ""}
  </div>

  ${
    h.searchDate || h.adsenseDate
      ? ""
      : `<div class="note"><b>Phase 1 aktiv (Inventar).</b> Sobald der nächtliche Ingest (<code>POST /api/seo/ingest</code>) GSC-/AdSense-Daten geschrieben hat, füllen sich die Spalten <b>Indexiert/Rate</b> und es erscheinen Suchbegriffe, Ranking-Bewegungen, Sprach-Performance und Umsatz.</div>`
  }

  <h2>Pro Sitemap-Kategorie</h2>
  <div class="scroll"><table>
    <thead><tr><th>Kategorie</th><th class="num">URLs</th><th class="num">Chunks</th><th class="num">Prio</th><th class="num">Anteil</th><th class="num">Indexiert</th><th class="num">Rate</th></tr></thead>
    <tbody>${catRows}</tbody>
  </table></div>

  ${queriesSection}
  ${moversSection}
  ${langSection}
  ${revenueSection}

  <h2>Top-Länder nach indexierbaren Städte-URLs</h2>
  <div class="scroll"><table>
    <thead><tr><th class="num">#</th><th>Land</th><th>Hub</th><th class="num">Städte-URLs</th></tr></thead>
    <tbody>${countryRows || `<tr><td colspan="4" style="text-align:center;color:#8b97a7;padding:24px">Keine Daten (DB nicht erreichbar).</td></tr>`}</tbody>
  </table></div>

  ${
    h.topCountries.length
      ? section(
          `GSC-Impressionen nach Land · ${esc(h.searchDate ?? "")}`,
          `<div class="scroll"><table><thead><tr><th>Land</th><th class="num">Impressionen</th><th class="num">Klicks</th><th class="num">Ø Pos.</th></tr></thead><tbody>${h.topCountries
            .map((c) => `<tr><td class="ep">${esc(c.key)}</td><td class="num">${grp(c.impressions)}</td><td class="num muted">${grp(c.clicks)}</td><td class="num muted">${c.position.toFixed(1)}</td></tr>`)
            .join("")}</tbody></table></div>`,
        )
      : ""
  }

  <h2>Sprachen · ${inv.languages.locales.length} SEO-Locales</h2>
  <div class="note" style="background:#141b27;border-color:#222d3d;color:#a9b9cc">
    <b>${grp(inv.languages.localizableBasePaths)}</b> lokalisierbare Basis-Pfade × ${inv.languages.locales.length} Sprachen
    = <b>${grp(inv.languages.localizedVariants)}</b> lokalisierte URL-Varianten (via hreflang).
  </div>
  <div>${langChips}</div>
</div></body></html>`;
}

function section(title: string, body: string): string {
  return `<h2>${title}</h2>${body}`;
}

function moverTable(title: string, movers: MoversResult["gains"], cls: string): string {
  const rows = movers.length
    ? movers
        .map(
          (m) => `<tr><td class="ep">${shortUrl(m.page)}</td>
          <td class="num muted">${m.from.toFixed(1)}→${m.to.toFixed(1)}</td>
          <td class="num ${cls}">${m.delta > 0 ? "+" : ""}${m.delta.toFixed(1)}</td></tr>`,
        )
        .join("")
    : `<tr><td colspan="3" style="text-align:center;color:#8b97a7;padding:16px">—</td></tr>`;
  return `<div><h3>${title}</h3><div class="scroll"><table><thead><tr><th>Seite</th><th class="num">Pos.</th><th class="num">Δ</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
}

function revenueTable(title: string, rows: RevenueRow[], isPage: boolean): string {
  const body = rows.length
    ? rows
        .map(
          (r) => `<tr><td class="${isPage ? "ep" : ""}">${isPage ? shortUrl(r.key) : esc(r.key)}</td>
          <td class="num ok">${eur(r.earnings)}</td><td class="num muted">${grp(r.pageViews)}</td></tr>`,
        )
        .join("")
    : `<tr><td colspan="3" style="text-align:center;color:#8b97a7;padding:16px">—</td></tr>`;
  return `<div><h3>${title}</h3><div class="scroll"><table><thead><tr><th>${isPage ? "Seite" : "Land"}</th><th class="num">Umsatz</th><th class="num">Views</th></tr></thead><tbody>${body}</tbody></table></div></div>`;
}
