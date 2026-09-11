#!/usr/bin/env node
// ─────────────────────────────────────────────────────────────────────────────
// Tagesgenaue Aufruf-Analyse aus den nginx-Zugriffslogs.
//
// WARUM DIESES SKRIPT: die App-Telemetrie (view_stats / page_stats / dim_stats /
// api_stats) ist ein KUMULATIVER Zähler — additives UPSERT plus first_seen/last_seen,
// keine Tages-Buckets. Damit lässt sich "wie viele Aufrufe gab es gestern?" aus der
// Datenbank grundsätzlich nicht beantworten. Die einzige tagesgenaue Quelle ist der
// datumsgestempelte nginx-Zugriffslog (deploy/nginx.conf → /logs/nginx/access-$log_date.log,
// per Volume gemountet auf ./logs/nginx/access-YYYY-MM-DD.log).
//
// Erwartetes Format (log_format app_main, deploy/nginx.conf):
//   $time_iso8601 $remote_addr "$method $uri$wv_log_query $proto" status= bytes= rt= ut= us= uaddr= host= agent=""
// Referer werden bewusst NICHT geloggt (Datenschutz). Query-Strings stehen seit Ende August
// im Log, aber geschwärzt: sobald einer ort-, positions- oder zugangsbezogene Parameter trägt
// (q, place, lat, lon, token …), schreibt nginx nur `?<redacted>` ($wv_log_query-Map). Dieses
// Skript schneidet die Query ohnehin überall ab und wertet nur Pfade aus — eine Quellen- oder
// Suchbegriff-Analyse ist daraus also nicht möglich, wohl aber Pfade, Status, Latenz, Geräte.
//
// Gepackte Tage: deploy/logs-retain.sh packt ältere Logs mit gzip an Ort und Stelle zu
// access-YYYY-MM-DD.log.gz; ohne Dateiargument sucht das Skript beide Formen.
//
// AUFRUF:
//   node scripts/analyse-aufrufe.mjs                     # gestern, ./logs/nginx/access-<gestern>.log
//   node scripts/analyse-aufrufe.mjs --tag=2026-08-18    # anderer Tag
//   node scripts/analyse-aufrufe.mjs pfad/zur/access.log [weitere ...]   # explizite Dateien (.gz ok)
//   ... --json            maschinenlesbarer Report statt Text
//   ... --top=40          Länge der Top-Listen (Standard 20)
//   ... --mit-bots        Bots in Seiten-/Kategorie-Ranking einrechnen (Standard: nur Menschen)
//
// PRIVATSPHÄRE: IP-Adressen werden nur gehasht zur Unique-Schätzung gezählt und niemals
// ausgegeben oder gespeichert. User-Agents erscheinen ausschließlich in der Bot-Liste.
// ─────────────────────────────────────────────────────────────────────────────
import { createReadStream, existsSync, statSync } from "node:fs";
import { createInterface } from "node:readline";
import { createGunzip } from "node:zlib";
import { createHash } from "node:crypto";
import { basename } from "node:path";

// ── Argumente ────────────────────────────────────────────────────────────────
const argv = process.argv.slice(2);
const flag = (name) => argv.find((a) => a === `--${name}` || a.startsWith(`--${name}=`));
const flagValue = (name, fallback) => {
  const hit = flag(name);
  if (!hit) return fallback;
  const [, v] = hit.split("=");
  return v ?? fallback;
};
const asJson = Boolean(flag("json"));
const includeBots = Boolean(flag("mit-bots"));
const TOP = Math.max(1, Math.min(500, Number(flagValue("top", 20)) || 20));
const files = argv.filter((a) => !a.startsWith("--"));

/** Gestern in UTC — der Logname wird von nginx aus $time_iso8601 (Serverzeit=UTC) gebildet. */
function yesterdayIso() {
  const d = new Date(Date.now() - 86_400_000);
  return d.toISOString().slice(0, 10);
}
const tag = flagValue("tag", yesterdayIso());

const sources = files.length
  ? files
  : [`logs/nginx/access-${tag}.log`, `logs/nginx/access-${tag}.log.gz`].filter((p) => existsSync(p));

if (!sources.length) {
  console.error(`Keine Logdatei gefunden für ${tag}.`);
  console.error(`Erwartet: logs/nginx/access-${tag}.log (auf dem VPS: ./logs/nginx/ im Compose-Verzeichnis)`);
  console.error(`Alternativ: node scripts/analyse-aufrufe.mjs <datei> [...]`);
  process.exit(2);
}
for (const f of sources) {
  if (!existsSync(f)) {
    console.error(`Datei nicht gefunden: ${f}`);
    process.exit(2);
  }
}

// ── Parser ───────────────────────────────────────────────────────────────────
// ut/us/uaddr können bei Upstream-Retries Kommalisten sein ("0.01, 0.20"), deshalb
// werden sie faul gematcht und erst am nächsten Schlüsselwort verankert.
const LINE = new RegExp(
  '^(?<ts>\\S+) (?<ip>\\S+) "(?<method>[^ "]*) (?<uri>[^ "]*) (?<proto>[^"]*)" ' +
    "status=(?<status>\\d+) bytes=(?<bytes>\\d+) rt=(?<rt>\\S+) ut=(?<ut>.*?) us=(?<us>.*?) " +
    'uaddr=(?<uaddr>.*?) host=(?<host>\\S+) agent="(?<agent>.*)"$',
);

const BOT_UA = /bot|crawl|spider|slurp|bingpreview|headless|lighthouse|preview|monitor|uptime|curl|wget|python-requests|okhttp|scanner/i;
const TABLET_UA = /ipad|tablet|playbook|silk|(android(?!.*mobile))/i;
const MOBILE_UA = /mobi|iphone|ipod|android.*mobile|windows phone|blackberry|opera mini/i;

/** Grobe Geräteklasse — bewusst identisch zu web/src/lib/analytics-dims.ts (deviceFromUa),
 *  ergänzt um Monitoring-/CLI-Agents, die im Rohlog auftauchen, im Beacon aber nie ankommen. */
function deviceFromUa(ua) {
  if (!ua || ua === "-") return "unbekannt";
  if (BOT_UA.test(ua)) return "bot";
  if (TABLET_UA.test(ua)) return "tablet";
  if (MOBILE_UA.test(ua)) return "mobile";
  return "desktop";
}

/** Bot-Familie für die Crawler-Aufstellung (Googlebot, Bingbot, …). */
function botFamily(ua) {
  const s = (ua || "").toLowerCase();
  for (const [name, re] of [
    ["Googlebot", /googlebot|google-inspectiontool|storebot-google/],
    ["Bingbot", /bingbot|bingpreview|adidxbot/],
    ["Yandex", /yandex/],
    ["DuckDuckGo", /duckduck/],
    ["Applebot", /applebot/],
    ["Baidu", /baiduspider/],
    ["Ahrefs", /ahrefs/],
    ["Semrush", /semrush/],
    ["MJ12/Majestic", /mj12|majestic/],
    ["Bytespider", /bytespider|bytedance/],
    ["PetalBot", /petalbot/],
    ["Facebook", /facebookexternalhit|meta-external/],
    ["OpenAI", /gptbot|oai-searchbot|chatgpt-user/],
    ["Anthropic", /claudebot|anthropic/],
    ["Perplexity", /perplexity/],
    ["Common Crawl", /ccbot/],
    ["Monitoring/Uptime", /uptime|monitor|pingdom|statuscake|betterstack/],
    ["CLI/Skripte", /curl|wget|python-requests|okhttp|go-http-client|libwww/],
    ["Scanner/Exploit", /nmap|nikto|sqlmap|masscan|zgrab|scanner/],
  ]) {
    if (re.test(s)) return name;
  }
  return "sonstige Bots";
}

const LOCALES = new Set([
  "en", "de", "es", "fr", "it", "pt", "nl", "pl", "ru", "uk", "ro", "el", "sk", "sv", "fi",
  "nb", "bg", "hr", "lv", "et", "ca", "is", "tr", "ar", "cs", "hu", "da", "sl", "lt", "fa",
  "ja", "zh", "ko", "vi",
]);

/** Kanonischer Seitenschlüssel — spiegelt normalizePagePath() der App, damit die Zahlen
 *  hier und im /api/views/pages-Dashboard dieselben Seiten meinen. */
function normalizePagePath(raw) {
  let p = (raw || "/").split("?")[0].split("#")[0].trim().toLowerCase();
  p = p.replace(/\/{2,}/g, "/");
  if (!p.startsWith("/")) p = "/" + p;
  const segs = p.split("/").filter(Boolean);
  if (segs.length && LOCALES.has(segs[0])) segs.shift();
  const path = "/" + segs.join("/");
  return (path === "/" ? "/" : path.replace(/\/+$/, "")).slice(0, 128);
}

/** Sprache = führendes Locale-Segment des ROHEN Pfads (sonst "en" = kanonisches Englisch). */
function langFromPath(raw) {
  const seg = (raw || "").split("?")[0].split("/").filter(Boolean)[0];
  return seg && LOCALES.has(seg) ? seg : "en";
}

/** Grobe Aufruf-Art: was hat der Request überhaupt geholt? */
function kindOf(uri) {
  const p = (uri || "").split("?")[0].toLowerCase();
  if (p.startsWith("/_next/static") || p.startsWith("/static/")) return "Build-Assets";
  if (/\.(?:js|css|woff2?|ttf|map)$/.test(p)) return "Build-Assets";
  if (/\.(?:png|jpe?g|webp|avif|svg|ico|gif)$/.test(p)) return "Bilder";
  if (p.startsWith("/api/tiles") || p.startsWith("/api/radar") || p.startsWith("/api/map")) return "Karten-Tiles";
  if (p.startsWith("/api/views") || p.startsWith("/api/vitals")) return "Telemetrie-Beacons";
  if (p.startsWith("/api/")) return "API";
  if (/^\/(?:robots\.txt|sitemap|manifest|sw\.js|favicon)/.test(p)) return "Crawler-/PWA-Dateien";
  return "Seiten (HTML)";
}

/** API-Endpunkt-Schlüssel: /api/weather/berlin → /api/weather/:param (sonst zersplittert die Liste). */
function apiKey(uri) {
  const segs = (uri || "").split("?")[0].split("/").filter(Boolean);
  return "/" + segs.slice(0, 3).join("/") + (segs.length > 3 ? "/…" : "");
}

// ── Akkumulatoren ────────────────────────────────────────────────────────────
const inc = (map, key, by = 1) => map.set(key, (map.get(key) ?? 0) + by);
const counter = () => new Map();

const stats = {
  lines: 0,
  parsed: 0,
  malformed: 0,
  bytes: 0,
  firstTs: null,
  lastTs: null,
  days: counter(),
  status: counter(),
  statusClass: counter(),
  method: counter(),
  host: counter(),
  device: counter(),
  kind: counter(),
  lang: counter(),
  hour: counter(),
  hourHuman: counter(),
  hourBot: counter(),
  pages: counter(),
  category: counter(),
  botFamilies: counter(),
  errors4xx: counter(),
  errors5xx: counter(),
  statusExamples: new Map(), // status → erste gesehene Zeile (gekürzt)
  ips: new Set(), // gehashte IPs, 8 Byte je Eintrag
  api: new Map(), // endpunkt → { hits, errs, ms[] }
  rtAll: [],
  slow: [], // langsamste Einzel-Requests
};

function bumpApi(key, ok, rt) {
  let e = stats.api.get(key);
  if (!e) stats.api.set(key, (e = { hits: 0, errs: 0, rt: [] }));
  e.hits++;
  if (!ok) e.errs++;
  if (Number.isFinite(rt)) e.rt.push(rt);
}

function record(m) {
  const g = m.groups;
  const status = Number(g.status);
  const bytes = Number(g.bytes);
  const rt = Number(g.rt);
  const uri = g.uri || "-";
  const ua = g.agent || "-";
  const device = deviceFromUa(ua);
  const isBot = device === "bot";
  const kind = kindOf(uri);
  const hour = g.ts.slice(11, 13);
  const day = g.ts.slice(0, 10);

  stats.parsed++;
  stats.bytes += Number.isFinite(bytes) ? bytes : 0;
  if (!stats.firstTs || g.ts < stats.firstTs) stats.firstTs = g.ts;
  if (!stats.lastTs || g.ts > stats.lastTs) stats.lastTs = g.ts;

  inc(stats.days, day);
  inc(stats.status, status);
  inc(stats.statusClass, `${Math.floor(status / 100)}xx`);
  inc(stats.method, g.method || "-");
  inc(stats.host, g.host || "-");
  inc(stats.device, device);
  inc(stats.kind, kind);
  inc(stats.hour, hour);
  inc(isBot ? stats.hourBot : stats.hourHuman, hour);
  if (isBot) inc(stats.botFamilies, botFamily(ua));

  // IP nur gehasht zählen — die Rohadresse verlässt diese Funktion nicht.
  if (g.ip && g.ip !== "-") {
    stats.ips.add(createHash("sha1").update(g.ip).digest("hex").slice(0, 16));
  }

  if (kind === "Seiten (HTML)" && (includeBots || !isBot)) {
    const page = normalizePagePath(uri);
    inc(stats.pages, page);
    inc(stats.category, page.split("/").filter(Boolean)[0] || "home");
    inc(stats.lang, langFromPath(uri));
  }

  if (uri.startsWith("/api/")) bumpApi(apiKey(uri), status < 500, rt);

  if (Number.isFinite(rt)) {
    stats.rtAll.push(rt);
    // Nur die 50 langsamsten behalten (Einfüge-Sortierung auf einer kurzen Liste).
    if (stats.slow.length < 50 || rt > stats.slow[stats.slow.length - 1].rt) {
      stats.slow.push({ rt, uri: uri.slice(0, 100), status, ts: g.ts });
      stats.slow.sort((a, b) => b.rt - a.rt);
      if (stats.slow.length > 50) stats.slow.length = 50;
    }
  }

  if (status >= 400) {
    const key = `${status} ${normalizePagePath(uri).slice(0, 80)}`;
    inc(status >= 500 ? stats.errors5xx : stats.errors4xx, key);
    if (!stats.statusExamples.has(status)) {
      stats.statusExamples.set(status, `${g.ts} ${g.method} ${uri.slice(0, 80)} host=${g.host} ${isBot ? "(Bot)" : ""}`.trim());
    }
  }
}

// ── Einlesen ─────────────────────────────────────────────────────────────────
async function readFile(path) {
  const raw = createReadStream(path);
  const stream = path.endsWith(".gz") ? raw.pipe(createGunzip()) : raw;
  const rl = createInterface({ input: stream, crlfDelay: Infinity });
  for await (const line of rl) {
    if (!line.trim()) continue;
    stats.lines++;
    const m = LINE.exec(line);
    if (m) record(m);
    else stats.malformed++;
  }
}

// ── Ausgabe ──────────────────────────────────────────────────────────────────
const nf = new Intl.NumberFormat("de-DE");
const n = (v) => nf.format(Math.round(v));
const pct = (part, total) => (total ? ((part / total) * 100).toFixed(1) : "0.0") + " %";
const ms = (s) => `${(s * 1000).toFixed(0)} ms`;
const top = (map, k = TOP) => [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, k);

function quantile(sorted, q) {
  if (!sorted.length) return 0;
  const i = Math.min(sorted.length - 1, Math.max(0, Math.ceil(q * sorted.length) - 1));
  return sorted[i];
}

function table(title, rows, total, { unit = "Aufrufe", bar = true } = {}) {
  if (!rows.length) return;
  const max = rows.reduce((m, [, v]) => Math.max(m, v), 0) || 1;
  const w = rows.reduce((m, [k]) => Math.max(m, String(k).length), 0);
  console.log(`\n${title}`);
  console.log("─".repeat(Math.min(78, Math.max(title.length, 40))));
  for (const [k, v] of rows) {
    const barStr = bar ? "  " + "█".repeat(Math.round((v / max) * 24)) : "";
    console.log(`  ${String(k).padEnd(w)}  ${n(v).padStart(10)}  ${pct(v, total).padStart(7)}${barStr}`);
  }
  if (unit) console.log(`  (${unit})`);
}

function report() {
  const total = stats.parsed;
  const bots = stats.device.get("bot") ?? 0;
  const humans = total - bots;
  const rt = stats.rtAll.slice().sort((a, b) => a - b);

  console.log("═".repeat(78));
  console.log(`AUFRUF-ANALYSE  ·  ${sources.map((s) => basename(s)).join(", ")}`);
  console.log("═".repeat(78));
  console.log(`  Zeitraum im Log      ${stats.firstTs ?? "—"}  →  ${stats.lastTs ?? "—"}`);
  console.log(`  Enthaltene Tage      ${[...stats.days.keys()].sort().join(", ") || "—"}`);
  console.log(`  Zeilen gelesen       ${n(stats.lines)}  (davon unlesbar: ${n(stats.malformed)})`);
  console.log(`  Aufrufe gesamt       ${n(total)}`);
  console.log(`  davon Menschen       ${n(humans)}  (${pct(humans, total)})`);
  console.log(`  davon Bots/Crawler   ${n(bots)}  (${pct(bots, total)})`);
  console.log(`  Eindeutige Clients   ~${n(stats.ips.size)}  (gehashte IPs, nur Schätzwert)`);
  console.log(`  Übertragen           ${(stats.bytes / 1024 / 1024).toFixed(1)} MB`);
  if (rt.length) {
    console.log(
      `  Antwortzeit          p50 ${ms(quantile(rt, 0.5))} · p90 ${ms(quantile(rt, 0.9))} · ` +
        `p95 ${ms(quantile(rt, 0.95))} · p99 ${ms(quantile(rt, 0.99))} · max ${ms(rt[rt.length - 1])}`,
    );
  }

  table("STATUS-KLASSEN", top(stats.statusClass), total);
  table("STATUS-CODES (Top)", top(stats.status), total);
  table("ART DES AUFRUFS", top(stats.kind), total);
  table("HOSTS", top(stats.host), total);
  table("GERÄTEKLASSE", top(stats.device), total);
  table("METHODEN", top(stats.method), total);

  const hours = [...Array(24)].map((_, i) => String(i).padStart(2, "0"));
  const hourRows = hours.map((h) => [
    `${h}:00  M ${n(stats.hourHuman.get(h) ?? 0).padStart(7)}  B ${n(stats.hourBot.get(h) ?? 0).padStart(7)}`,
    stats.hour.get(h) ?? 0,
  ]);
  table("TAGESVERLAUF (UTC · M = Menschen, B = Bots)", hourRows, total, { unit: "Aufrufe/Stunde" });

  const pageTotal = [...stats.pages.values()].reduce((a, b) => a + b, 0);
  table(
    `TOP-SEITEN (HTML, ${includeBots ? "inkl." : "ohne"} Bots · Locale zusammengefasst)`,
    top(stats.pages),
    pageTotal,
  );
  table("KATEGORIEN", top(stats.category), pageTotal);
  table("SPRACHE DER SEITENAUFRUFE", top(stats.lang), pageTotal);

  const apiRows = [...stats.api.entries()].sort((a, b) => b[1].hits - a[1].hits).slice(0, TOP);
  if (apiRows.length) {
    console.log("\nAPI-ENDPUNKTE");
    console.log("─".repeat(78));
    const w = apiRows.reduce((m, [k]) => Math.max(m, k.length), 0);
    for (const [k, e] of apiRows) {
      const s = e.rt.slice().sort((a, b) => a - b);
      console.log(
        `  ${k.padEnd(w)}  ${n(e.hits).padStart(9)}  Fehler ${pct(e.errs, e.hits).padStart(7)}  ` +
          `p50 ${ms(quantile(s, 0.5)).padStart(8)}  p95 ${ms(quantile(s, 0.95)).padStart(8)}`,
      );
    }
  }

  const total5xx = [...stats.errors5xx.values()].reduce((a, b) => a + b, 0);
  const total4xx = [...stats.errors4xx.values()].reduce((a, b) => a + b, 0);
  table(`SERVERFEHLER 5xx (${n(total5xx)} gesamt)`, top(stats.errors5xx), total5xx || 1);
  table(`CLIENTFEHLER 4xx (${n(total4xx)} gesamt)`, top(stats.errors4xx), total4xx || 1);

  if (stats.statusExamples.size) {
    console.log("\nERSTES BEISPIEL JE FEHLERSTATUS");
    console.log("─".repeat(78));
    for (const [status, line] of [...stats.statusExamples.entries()].sort((a, b) => a[0] - b[0])) {
      console.log(`  ${status}  ${line}`);
    }
  }

  if (bots) table("CRAWLER-FAMILIEN", top(stats.botFamilies), bots);

  if (stats.slow.length) {
    console.log("\nLANGSAMSTE EINZEL-AUFRUFE");
    console.log("─".repeat(78));
    for (const s of stats.slow.slice(0, Math.min(TOP, 15))) {
      console.log(`  ${ms(s.rt).padStart(9)}  ${String(s.status)}  ${s.ts}  ${s.uri}`);
    }
  }

  console.log("\nHINWEIS: nginx loggt bewusst keine Query-Strings und keinen Referer.");
  console.log("Eine Quellen-/Suchbegriff-Auswertung ist aus diesem Log daher nicht möglich.");
}

function jsonReport() {
  const rt = stats.rtAll.slice().sort((a, b) => a - b);
  const obj = (map) => Object.fromEntries([...map.entries()].sort((a, b) => b[1] - a[1]));
  return {
    quelle: sources,
    tag,
    zeitraum: { von: stats.firstTs, bis: stats.lastTs, tage: [...stats.days.keys()].sort() },
    zeilen: { gelesen: stats.lines, ausgewertet: stats.parsed, unlesbar: stats.malformed },
    gesamt: {
      aufrufe: stats.parsed,
      bots: stats.device.get("bot") ?? 0,
      menschen: stats.parsed - (stats.device.get("bot") ?? 0),
      eindeutigeClients: stats.ips.size,
      bytes: stats.bytes,
    },
    latenzSekunden: rt.length
      ? { p50: quantile(rt, 0.5), p90: quantile(rt, 0.9), p95: quantile(rt, 0.95), p99: quantile(rt, 0.99), max: rt[rt.length - 1] }
      : null,
    statusKlassen: obj(stats.statusClass),
    statusCodes: obj(stats.status),
    art: obj(stats.kind),
    hosts: obj(stats.host),
    geraete: obj(stats.device),
    methoden: obj(stats.method),
    stunden: Object.fromEntries([...Array(24)].map((_, i) => {
      const h = String(i).padStart(2, "0");
      return [h, { gesamt: stats.hour.get(h) ?? 0, menschen: stats.hourHuman.get(h) ?? 0, bots: stats.hourBot.get(h) ?? 0 }];
    })),
    seiten: Object.fromEntries(top(stats.pages, 5000)),
    kategorien: obj(stats.category),
    sprachen: obj(stats.lang),
    api: Object.fromEntries([...stats.api.entries()].map(([k, e]) => {
      const s = e.rt.slice().sort((a, b) => a - b);
      return [k, { aufrufe: e.hits, fehler: e.errs, p50: quantile(s, 0.5), p95: quantile(s, 0.95) }];
    })),
    fehler: { "5xx": obj(stats.errors5xx), "4xx": obj(stats.errors4xx) },
    crawler: obj(stats.botFamilies),
    langsamste: stats.slow.slice(0, 25),
  };
}

// ── Lauf ─────────────────────────────────────────────────────────────────────
for (const f of sources) {
  if (!asJson) console.error(`… lese ${f} (${(statSync(f).size / 1024 / 1024).toFixed(1)} MB)`);
  await readFile(f);
}

if (!stats.parsed) {
  console.error(`Keine auswertbare Zeile gefunden (${n(stats.lines)} Zeilen gelesen).`);
  console.error("Passt das Logformat? Erwartet wird 'log_format app_main' aus deploy/nginx.conf.");
  process.exit(1);
}

if (asJson) console.log(JSON.stringify(jsonReport(), null, 2));
else report();
