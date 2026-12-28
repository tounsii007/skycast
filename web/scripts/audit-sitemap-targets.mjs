/**
 * Does every URL the sitemap advertises answer as a self-canonical, indexable 200?
 *
 * lib/seo/sitemap-gate enforces everything a STATIC rule can decide — the paths the proxy would
 * 301, in both their forms. It cannot decide the rest, and says so: a page's own `noindex` is not
 * always a function of its path. /climate-risk/<city> gates on `hasRiskData(brief)`, an upstream
 * projection fetch, so a million-city is noindex on the day the projection is unavailable and
 * indexable the day after. Predicting that would mean re-running the page.
 *
 * So that half is MEASURED. This walks the live sitemap index, samples each category, fetches
 * every sampled URL and reports the three verdicts Search Console would otherwise deliver weeks
 * later:
 *
 *   NOINDEX        the sitemap invites a crawl of a page that refuses to be indexed
 *   NON-CANONICAL  the page names a different URL as the one to index
 *   NOT-200        4xx / 5xx / timeout
 *
 * The output is a bug report about the DATA or the gate, never a list to paste into a deny-list:
 * suppressing Moscow because one projection fetch failed would hide the defect and go stale the
 * moment it healed.
 *
 *   node scripts/audit-sitemap-targets.mjs [--per-category=25] [--base=https://weathervio.com]
 *                                          [--category=climate-risk] [--out=report.tsv]
 *
 * Findings go to stdout; --out also writes the full TSV. Exit code 1 when anything was found, so
 * it can gate a release.
 */
const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, "").split("=");
    return [k, v ?? "true"];
  }),
);

const BASE = (args.base ?? "https://weathervio.com").replace(/\/$/, "");
const PER_CATEGORY = Number(args["per-category"] ?? 25);
const ONLY = args.category ?? null;
// Politeness: the crawl-log shows the production box answering cold ISR misses in 1–2 s, and this
// deliberately samples the long tail, which is all cold. Six at a time is well under what the
// Ahrefs audit itself was configured for (100 URL/min).
//
// ABER SECHS IST FUER EINEN GROSSEN DURCHLAUF ZU VIEL, gemessen am 10.10.2026: 36 Pollen-URLs
// mit sechs gleichzeitig ergaben 3 x HTTP 429 — die eigene Drossel (`limit_req zone=edge`,
// 30 r/s auf `$perip_key`). Googlebot haengt dort nicht drin, diese Sonde schon. Ein Lauf ueber
// alle Kategorien mit 40 Zielen je Kategorie produziert so Befunde, die nur die eigene Bremse
// sind. `--concurrency=3` fuer Abnahmelaeufe, die Vorgabe 6 bleibt fuer schnelle Stichproben.
const CONCURRENCY = Number(args.concurrency ?? 6);
// `spread` (Vorgabe) oder `tail` — Begruendung an `sample()`. Fuer eine ABNAHME ist `tail` die
// richtige Wahl: die Listen sind nach Einwohnerzahl sortiert, und der Kopf ist per Konstruktion
// indexierbar.
const SAMPLE_MODE = args.sample === "tail" ? "tail" : "spread";
const TIMEOUT_MS = 30_000;

async function get(url) {
  const r = await getOnce(url);
  // Eine Pause, die laenger ist als das Fenster der Drossel — danach ist die Antwort wieder eine
  // ueber die SEITE. Nur einmal: wer zweimal 429 bekommt, misst zu schnell, und das soll sichtbar
  // bleiben statt wegretried zu werden.
  if (r.status !== 429) return r;
  await new Promise((res) => setTimeout(res, 2500));
  return getOnce(url);
}

async function getOnce(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: ctrl.signal, redirect: "manual", headers: { "user-agent": "weathervio-sitemap-audit" } });
    const body = res.status >= 200 && res.status < 300 ? await res.text() : "";
    return { status: res.status, location: res.headers.get("location"), body };
  } catch {
    return { status: 0, location: null, body: "" };
  } finally {
    clearTimeout(timer);
  }
}

const locs = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

/**
 * The searchable markup: everything EXCEPT <script> blocks.
 *
 * Two traps, both of which produced confident false positives before they were understood:
 *
 *   Reading only up to </head> misses the tag entirely. React hoists <link rel="canonical"> and
 *   the robots <meta> into the head IN THE DOM, but in the streamed HTML they are emitted where
 *   the component sits — after </head>, in the body. Measured 31.08.2026: /climate/shanghai closes
 *   its head at byte 2.917 and carries its canonical much later. A head-only reader called 8 of 8
 *   sampled /climate pages "no canonical" when every one of them has one. Worse, it is not stable
 *   across builds — whether a given page flushes its head before or after the tag depends on the
 *   render, so the same check flips between releases and looks like a regression.
 *
 *   Searching the raw document instead is the other trap: the Next flight payload repeats the
 *   whole page as escaped JSON inside <script>, so any marker matches twice and a "noindex" that
 *   belongs to a different route can be read as this page's.
 *
 * Strip the scripts, keep the rest.
 */
const markup = (html) => html.replace(/<script[\s\S]*?<\/script>/gi, " ");

/** Same URL? The sitemap writes the root as ".../" and the canonical tag as "..." — one URL. */
const sameUrl = (a, b) => a.replace(/\/$/, "") === b.replace(/\/$/, "");

function verdictOf(url, res) {
  // 429 IST KEIN BEFUND UEBER DIE SEITE, sondern einer ueber den Abrufer: die eigene Drossel hat
  // abgewiesen, bevor irgendetwas gerendert wurde. Als NOT-200 gezaehlt verwandelt sich jede zu
  // schnelle Messung in eine Liste kaputter URLs. `get()` wiederholt sie einmal nach einer Pause;
  // bleibt es dabei, wird sie eigens ausgewiesen und NICHT zu den Befunden gezaehlt.
  if (res.status === 429) return "THROTTLED (429 — eigene Drossel, kein Seitenbefund)";
  if (res.status !== 200) return res.status === 0 ? "NOT-200 (timeout)" : `NOT-200 (${res.status}${res.location ? ` → ${res.location}` : ""})`;
  const h = markup(res.body);
  const robots = /<meta[^>]+name="robots"[^>]+content="([^"]*)"/i.exec(h)?.[1] ?? "";
  if (/\bnoindex\b/i.test(robots)) return `NOINDEX (${robots})`;
  const canonical = /<link[^>]+rel="canonical"[^>]+href="([^"]*)"/i.exec(h)?.[1] ?? "";
  if (!canonical) return "NO-CANONICAL (page names none)";
  if (!sameUrl(canonical, url)) return `NON-CANONICAL (→ ${canonical})`;
  return null;
}

/** Evenly spaced sample — the head of a chunk is the most-populous cities every time. */
/**
 * ── WARUM DIE GLEICHMAESSIGE SPREIZUNG EINE ABNAHME NICHT TRAEGT (10.10.2026) ────────────────
 *
 * Die Kategorielisten sind nach EINWOHNERZAHL absteigend gebaut. Eine gleichmaessig gespreizte
 * Stichprobe zieht ihre Punkte damit ueberwiegend aus dem Kopf — und der Kopf ist per
 * Konstruktion indexierbar, weil jede Bevoelkerungsschranke dort erfuellt ist. Sie misst also
 * genau den Teil, der nicht gefaehrdet ist.
 *
 * Gemessen an diesem Tag: `localized-ja-travel` meldete mit `spread` 40 von 40 sauber, waehrend
 * eine Prueffung der 22 getroffenen best-time-URLs 14 noindex ergab — dieselbe Kategorie, andere
 * Punkte. Der gruene Lauf war kein Nachweis, er war eine andere Frage.
 *
 *   spread  (Vorgabe)  gleichmaessig ueber die ganze Liste — gut fuer „faellt irgendwo etwas auf".
 *   tail               gleichmaessig ueber das LETZTE DRITTEL — die Abnahmefrage „steht eine
 *                      noindex-Seite drin", denn dort stehen die kleinen Orte, an denen jede
 *                      Schranke greift.
 *
 * Das letzte Drittel, nicht die letzten n: wer nur die allerletzten Eintraege nimmt, misst einen
 * einzigen Grenzfall mehrfach und erfaehrt nichts ueber das Band darueber, in dem die Schranken
 * tatsaechlich entscheiden.
 */
function sample(list, n, mode = "spread") {
  if (list.length <= n) return list;
  if (mode === "tail") {
    const from = Math.floor(list.length * (2 / 3));
    const tail = list.slice(from);
    if (tail.length <= n) return tail;
    const step = tail.length / n;
    return Array.from({ length: n }, (_, i) => tail[Math.floor(i * step)]);
  }
  const step = list.length / n;
  return Array.from({ length: n }, (_, i) => list[Math.floor(i * step)]);
}

async function mapLimit(items, limit, fn) {
  const out = [];
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (i < items.length) out.push(await fn(items[i++]));
    }),
  );
  return out;
}

const index = await get(`${BASE}/sitemap.xml`);
if (index.status !== 200) {
  console.error(`sitemap index: HTTP ${index.status}`);
  process.exit(2);
}

const chunks = locs(index.body);
const byCategory = new Map();
for (const c of chunks) {
  const name = (c.split("/sitemaps/")[1] ?? "").replace(/-\d+\.xml$/, "");
  if (ONLY && name !== ONLY) continue;
  if (!byCategory.has(name)) byCategory.set(name, []);
  byCategory.get(name).push(c);
}

console.log(`${BASE} — ${chunks.length} chunks in ${byCategory.size} categories, sampling ${PER_CATEGORY} URLs each (${SAMPLE_MODE})\n`);

const findings = [];
let checked = 0;
let throttledTotal = 0;

for (const [category, files] of [...byCategory].sort()) {
  // One chunk per category is enough for a sample and keeps the run to minutes; a category with a
  // systematic defect shows it in any chunk, and a per-chunk sweep is what --category is for.
  // `--all-chunks` hebt die Ein-Chunk-Regel auf, und fuer eine ABNAHME ist das noetig: ein
  // Defekt, der nur einen Teil der Orte trifft — eine Bevoelkerungsschranke, eine Datenluecke in
  // einer Region —, sitzt nicht gleichmaessig ueber den Chunks. Die Berg-Datenluecke vom
  // 10.10.2026 traf 36 von 1.550 Gipfeln, also 2,2 %; eine Stichprobe von 15 findet sie mit rund
  // einem Drittel Wahrscheinlichkeit. `cities` hat sieben Chunks.
  const picked = ONLY || args["all-chunks"] ? files : files.slice(0, 1);
  const urls = [];
  for (const f of picked) {
    const chunk = await get(f);
    if (chunk.status !== 200) {
      findings.push({ category, url: f, verdict: `CHUNK NOT-200 (${chunk.status})` });
      continue;
    }
    urls.push(...locs(chunk.body));
  }
  const picks = sample(urls, PER_CATEGORY, SAMPLE_MODE);
  const results = await mapLimit(picks, CONCURRENCY, async (u) => ({ url: u, verdict: verdictOf(u, await get(u)) }));
  checked += picks.length;
  // Die Gedrosselten ZUERST heraustrennen: sie sind keine Aussage ueber die Seite, sondern ueber
  // den Abrufer, und als Befund gezaehlt verwandeln sie einen zu schnellen Lauf in eine Liste
  // kaputter URLs. Gemeldet werden sie trotzdem — verschweigen waere die andere Haelfte des
  // Fehlers, denn ein Lauf mit vielen 429 hat diese Ziele NICHT geprueft.
  const throttled = results.filter((r) => r.verdict?.startsWith("THROTTLED"));
  const bad = results.filter((r) => r.verdict && !r.verdict.startsWith("THROTTLED"));
  throttledTotal += throttled.length;
  for (const b of bad) findings.push({ category, url: b.url, verdict: b.verdict });
  const flag = bad.length ? `${bad.length} FINDINGS` : "clean";
  const thr = throttled.length ? `  (${throttled.length} x 429 UNGEPRUEFT)` : "";
  console.log(`${category.padEnd(22)} ${String(picks.length).padStart(4)} checked   ${flag}${thr}`);
  for (const b of bad) console.log(`    ${b.verdict}\n      ${b.url}`);
}

console.log(`\n${checked} URLs checked, ${findings.length} findings${throttledTotal ? `, ${throttledTotal} UNGEPRUEFT (429 — mit --concurrency=2 wiederholen)` : ""}.`);

if (args.out) {
  const { writeFileSync } = await import("node:fs");
  writeFileSync(args.out, ["category\turl\tverdict", ...findings.map((f) => `${f.category}\t${f.url}\t${f.verdict}`)].join("\n"), "utf8");
  console.log(`report → ${args.out}`);
}

// Exit 1 auch bei Ungeprueften: ein Lauf, der einen Teil seiner Ziele nie gesehen hat, darf keine
// Freigabe erteilen — sonst ist die gruenste Antwort die, die am wenigsten geprueft hat.
process.exit(findings.length || throttledTotal ? 1 : 0);
