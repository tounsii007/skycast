<?xml version="1.0" encoding="UTF-8"?>
<!--
  Human-friendly rendering for Weathervio's XML sitemaps. Crawlers ignore this stylesheet and read
  the raw <urlset>/<sitemapindex> as always; only BROWSERS apply it, turning the sitemap into a
  clean, styled table instead of Chrome's raw-source fallback (Chrome's built-in XML pretty-printer
  silently bails on large / node-heavy documents). Referenced from each sitemap via
  <?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>. Pure XSLT 1.0 + inline CSS (no scripts),
  so it needs no external resources and satisfies the site CSP (style-src 'unsafe-inline').
-->
<xsl:stylesheet version="1.0"
  xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
  xmlns:s="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:xhtml="http://www.w3.org/1999/xhtml"
  exclude-result-prefixes="s xhtml">
  <xsl:output method="html" encoding="UTF-8" indent="yes"
    doctype-system="about:legacy-compat" />

  <xsl:template match="/">
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content="noindex" />
        <title>Weathervio — XML Sitemap</title>
        <style>
          :root {
            --bg: #0b1220; --card: #111a2e; --line: #223049; --ink: #e8eefb;
            --soft: #9fb0cf; --dim: #6b7c9c; --brand: #38bdf8; --brand2: #22d3ee;
            --row: rgba(255,255,255,.02); --rowh: rgba(56,189,248,.08);
          }
          @media (prefers-color-scheme: light) {
            :root {
              --bg: #f5f8ff; --card: #ffffff; --line: #e2e8f5; --ink: #0f1b33;
              --soft: #47597b; --dim: #8494b3; --brand: #0284c7; --brand2: #0891b2;
              --row: rgba(2,8,23,.015); --rowh: rgba(2,132,199,.06);
            }
          }
          * { box-sizing: border-box; }
          body {
            margin: 0; background: var(--bg); color: var(--ink);
            font: 14px/1.5 ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif;
            -webkit-font-smoothing: antialiased;
          }
          .wrap { max-width: 1100px; margin: 0 auto; padding: 28px 20px 60px; }
          header {
            display: flex; align-items: baseline; flex-wrap: wrap; gap: 8px 14px;
            border-bottom: 1px solid var(--line); padding-bottom: 16px; margin-bottom: 20px;
          }
          h1 { font-size: 20px; margin: 0; letter-spacing: -.01em; }
          h1 .v { color: var(--brand); }
          .count {
            font-size: 12px; font-weight: 600; color: var(--brand2);
            background: var(--rowh); border: 1px solid var(--line); border-radius: 999px;
            padding: 3px 10px;
          }
          .lead { width: 100%; margin: 2px 0 0; color: var(--soft); font-size: 13px; }
          .lead a { color: var(--brand); }
          .card {
            background: var(--card); border: 1px solid var(--line); border-radius: 14px;
            overflow: hidden;
          }
          .scroll { overflow-x: auto; }
          table { width: 100%; border-collapse: collapse; }
          th, td {
            text-align: left; padding: 10px 14px; border-bottom: 1px solid var(--line);
            white-space: nowrap; font-variant-numeric: tabular-nums;
          }
          th {
            font-size: 11px; text-transform: uppercase; letter-spacing: .05em;
            color: var(--dim); font-weight: 700; position: sticky; top: 0; background: var(--card);
          }
          td.url { white-space: normal; word-break: break-word; }
          tr:nth-child(even) td { background: var(--row); }
          tbody tr:hover td { background: var(--rowh); }
          td:last-child, th:last-child { border-bottom: 1px solid var(--line); }
          a { color: var(--brand); text-decoration: none; }
          a:hover { text-decoration: underline; }
          .num { color: var(--soft); }
          .pill {
            display: inline-block; font-size: 11px; font-weight: 600; color: var(--soft);
            background: var(--row); border: 1px solid var(--line); border-radius: 999px; padding: 1px 8px;
          }
          footer { margin-top: 22px; color: var(--dim); font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="wrap">
          <xsl:apply-templates select="s:sitemapindex" />
          <xsl:apply-templates select="s:urlset" />
        </div>
      </body>
    </html>
  </xsl:template>

  <!-- ============ Sitemap index (list of child sitemaps) ============ -->
  <xsl:template match="s:sitemapindex">
    <header>
      <h1>Weather<span class="v">vio</span> — Sitemap Index</h1>
      <span class="count"><xsl:value-of select="count(s:sitemap)" /> sitemaps</span>
      <p class="lead">This is an XML sitemap index, meant for search engines. Each row links to a per-category URL sitemap.</p>
    </header>
    <div class="card scroll">
      <table>
        <thead>
          <tr><th>#</th><th>Sitemap</th><th>Last modified</th></tr>
        </thead>
        <tbody>
          <xsl:for-each select="s:sitemap">
            <tr>
              <td class="num"><xsl:value-of select="position()" /></td>
              <td class="url"><a href="{s:loc}"><xsl:value-of select="s:loc" /></a></td>
              <td class="num"><xsl:value-of select="substring(s:lastmod, 1, 10)" /></td>
            </tr>
          </xsl:for-each>
        </tbody>
      </table>
    </div>
    <footer>Generated by Weathervio · <a href="/sitemap.xml">/sitemap.xml</a></footer>
  </xsl:template>

  <!-- ============ URL set (list of page URLs) ============ -->
  <xsl:template match="s:urlset">
    <header>
      <h1>Weather<span class="v">vio</span> — URL Sitemap</h1>
      <span class="count"><xsl:value-of select="count(s:url)" /> URLs</span>
      <p class="lead">This is an XML sitemap, meant for search engines. <a href="/sitemap.xml">Back to the sitemap index</a>.</p>
    </header>
    <div class="card scroll">
      <table>
        <thead>
          <tr><th>#</th><th>URL</th><th>Last mod</th><th>Change</th><th>Priority</th><th>Languages</th></tr>
        </thead>
        <tbody>
          <xsl:for-each select="s:url">
            <tr>
              <td class="num"><xsl:value-of select="position()" /></td>
              <td class="url"><a href="{s:loc}"><xsl:value-of select="s:loc" /></a></td>
              <td class="num"><xsl:value-of select="substring(s:lastmod, 1, 10)" /></td>
              <td><span class="pill"><xsl:value-of select="s:changefreq" /></span></td>
              <td class="num"><xsl:value-of select="s:priority" /></td>
              <td class="num">
                <xsl:variable name="alts" select="count(xhtml:link)" />
                <xsl:choose>
                  <xsl:when test="$alts &gt; 0"><xsl:value-of select="$alts" /> hreflang</xsl:when>
                  <xsl:otherwise>—</xsl:otherwise>
                </xsl:choose>
              </td>
            </tr>
          </xsl:for-each>
        </tbody>
      </table>
    </div>
    <footer>Generated by Weathervio · <a href="/sitemap.xml">sitemap index</a></footer>
  </xsl:template>
</xsl:stylesheet>
