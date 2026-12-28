import { readFile, writeFile } from "node:fs/promises";
import http from "node:http";
import https from "node:https";
import { parseArgs } from "node:util";

const { values } = parseArgs({ options: {
  origin: { type: "string" },
  output: { type: "string" },
  "local-ca": { type: "string" },
  baseline: { type: "boolean" },
  matrix: { type: "boolean" },
}, strict: true });

const origin = new URL(values.origin ?? "https://weathervio.com");
const local = ["127.0.0.1", "localhost", "[::1]"].includes(origin.hostname);
if (!["https:", "http:"].includes(origin.protocol) || origin.username || origin.password
    || ((values.matrix || values["local-ca"]) && !local) || (!local && origin.protocol !== "https:")) {
  throw new Error("Full matrices and local CA bundles require a loopback origin. Remote checks require HTTPS.");
}

const policy = JSON.parse(await readFile(new URL("../web/src/lib/seo/crawler-policy.json", import.meta.url), "utf8"));
const ca = values["local-ca"] ? await readFile(values["local-ca"]) : undefined;
const browser = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36";
const blocked = new Set(["training", "collect", "blocked_audit"]);
const result = {
  origin: origin.origin,
  startedAt: new Date().toISOString(),
  mode: values.baseline ? "baseline" : "candidate",
  identity: "simulated user agents, with the socket address of this test runner",
  checks: [],
  crawlers: [],
};

function request(path, { ua = browser, read = false, prefix, extraHeaders = {} } = {}) {
  const url = new URL(path, origin);
  return new Promise((resolve, reject) => {
    const transport = origin.protocol === "https:" ? https : http;
    const began = performance.now();
    const req = transport.get(new URL(url.pathname + url.search, origin), {
      ca, signal: AbortSignal.timeout(local ? 60_000 : 25_000),
      headers: { "user-agent": ua, ...extraHeaders },
    }, (response) => {
      const elapsedMs = Math.round(performance.now() - began);
      const base = {
        status: response.statusCode, contentType: response.headers["content-type"] ?? "",
        cache: response.headers["x-cache-status"] ?? null, retryAfter: response.headers["retry-after"] ?? null,
        location: response.headers.location ?? null, elapsedMs,
      };
      if (!read) {
        response.destroy();
        resolve({ ...base, body: "" });
        return;
      }
      const chunks = [];
      let size = 0;
      response.on("data", (chunk) => {
        size += chunk.length;
        chunks.push(chunk);
        if (prefix && size >= prefix) {
          resolve({ ...base, body: Buffer.concat(chunks).subarray(0, prefix).toString("utf8") });
          response.destroy();
          return;
        }
        if (size > 8_000_000) {
          response.destroy(new Error("Body exceeds smoke-test size limit"));
        }
      });
      response.on("error", reject);
      response.on("end", () => resolve({ ...base, body: Buffer.concat(chunks).toString("utf8") }));
    });
    req.on("error", reject);
  });
}

function note(name, ok, data = {}) {
  result.checks.push({ name, ok, ...data });
}

async function check(name, path, predicate, options) {
  try {
    const { body, ...response } = await request(path, options);
    const ok = predicate(response, body);
    note(name, ok, { path, ...response });
    return { ...response, body };
  } catch (error) {
    note(name, false, { path, error: error.message });
    return { body: "" };
  }
}

function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w:-]+)=["']([^"']*)["']/g)]
    .map(([, key, value]) => [key.toLowerCase(), value.replaceAll("&amp;", "&")]));
}

function inspect(html) {
  const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] ?? "";
  const tags = [...head.matchAll(/<(?:meta|link)\b[^>]+>/gi)].map(([tag]) => attributes(tag));
  const canonical = tags.find((tag) => tag.rel === "canonical")?.href;
  const meta = Object.fromEntries(tags.filter((tag) => tag.property || tag.name)
    .map((tag) => [tag.property ?? tag.name, tag.content]));
  return {
    canonical, meta, lang: attributes(html.match(/<html\b[^>]+>/i)?.[0] ?? "").lang,
    alternates: tags.filter((tag) => tag.rel === "alternate" && tag.hreflang).map((tag) => tag.hreflang),
  };
}

function robotsAllows(raw, agent, path) {
  const groups = raw.split(/\r?\n\s*\r?\n/).map((chunk) => ({
    names: [...chunk.matchAll(/^user-agent:[ \t]*(.+)$/gim)].map(([, name]) => name.trim().toLowerCase()),
    rules: [...chunk.matchAll(/^(allow|disallow):[ \t]*(\S+)[ \t]*$/gim)],
  }));
  const exact = groups.filter((group) => group.names.includes(agent.toLowerCase()));
  const applicable = exact.length ? exact : groups.filter((group) => group.names.includes("*"));
  let best = -1;
  let allowed = true;
  for (const [, type, rule] of applicable.flatMap((group) => group.rules)) {
    const pattern = rule.replace(/[^\w/$*-]/g, "\\$&").replaceAll("*", ".*");
    const length = rule.replace(/[\*$]/g, "").length;
    if (new RegExp("^" + pattern).test(path) && (length > best || (length === best && type.toLowerCase() === "allow"))) {
      best = length;
      allowed = type.toLowerCase() === "allow";
    }
  }
  return allowed;
}

const robots = await check("robots.txt", "/robots.txt", (r, body) => r.status === 200 && body.includes("Sitemap: "), { read: true });
const sample = new Set(["Googlebot", "Bingbot", "Applebot", "OAI-SearchBot", "GPTBot", "Claude-SearchBot",
  "Claude-User", "CCBot", "FacebookBot", "Amzn-SearchBot", "ExaSearchBot", "Twitterbot", "Google-Extended",
  "Applebot-Extended", "AhrefsBot", "AhrefsSiteAudit"]);
let simulated = 0;
for (const bot of policy.bots) {
  for (const name of [bot.name, ...(bot.aliases ?? [])]) {
    if (!values.matrix && !sample.has(name)) continue;
    const expected = blocked.has(bot.category) ? 403 : 200;
    const publicAllowed = robotsAllows(robots.body, name, "/about");
    const photoAllowed = robotsAllows(robots.body, name, "/api/photo/de/berlin");
    const robotsPass = Boolean(robots.body) && publicAllowed === (expected === 200)
      && !robotsAllows(robots.body, name, "/api/v1/forecast")
      && !robotsAllows(robots.body, name, "/de/search?q=test")
      && (!publicAllowed || robotsAllows(robots.body, name, "/search"))
      && (values.baseline || photoAllowed === publicAllowed);
    let status = null;
    let error = null;
    if (!bot.repOnly && (values.matrix || sample.has(name))) {
      try {
        const ua = name.startsWith("Claude-") ? `${name}/1.0 (+claudebot@anthropic.com)` : `${name}/1.0`;
        status = (await request("/about", { ua })).status;
        if (values.matrix && expected === 200) {
          // All simulated agents share the runner's socket IP. Let its claim bucket refill.
          if (++simulated > 10) await new Promise((resolve) => setTimeout(resolve, 1050));
        }
      } catch (caught) {
        error = caught.message;
      }
    }
    const matchesCandidate = robotsPass && (bot.repOnly || status === expected);
    result.crawlers.push({ name, category: bot.category, repOnly: Boolean(bot.repOnly), publicAllowed, photoAllowed,
      expectedStatus: bot.repOnly ? null : expected, status, robotsPass, matchesCandidate, error });
  }
}
note("crawler policy matrix", Boolean(robots.body) && (values.baseline || result.crawlers.every((row) => row.matchesCandidate)));

for (const path of ["/api/v1/places/top", "/api/v1/seo/search", "/api/v1/push/subscriptions",
  "/api/v1/stats/api", "/api/v1/om/forecast", "/api/v1/ext/data", "/api/v1/llm/anthropic",
  "/api/v1/hero-images/de/berlin"]) {
  // A GET without parameters is a safe baseline probe. It does not open a paid provider request.
  await check("internal endpoint", path, (r) => values.baseline ? [400, 401, 403, 404, 405, 503].includes(r.status) : r.status === 404);
}

const sitemap = await check("XML sitemap index", "/sitemap.xml", (r, body) => r.status === 200 && /<sitemapindex\b/.test(body), { read: true });
let sitemapBody = sitemap.body;
for (let depth = 1; depth <= 3 && /<sitemapindex\b/.test(sitemapBody); depth++) {
  const location = sitemapBody.match(/<loc>(.*?)<\/loc>/)?.[1];
  if (!location) { note("XML child location", false); break; }
  const child = await check(`XML sitemap depth ${depth}`, location, (r, body) =>
    r.status === 200 && /<(sitemapindex|urlset)\b/.test(body), { read: true });
  sitemapBody = child.body;
}
note("XML leaf sitemap", /<urlset\b/.test(sitemapBody) && /<loc>https?:/.test(sitemapBody));
for (const family of ["travel", "mountains"]) {
  const child = [...sitemap.body.matchAll(/<loc>(.*?)<\/loc>/g)]
    .map(([, location]) => location).find((location) => new URL(location).pathname.includes(`/${family}-`));
  if (child) await check(`XML ${family} leaf`, child, (r, body) =>
    r.status === 200 && /<urlset\b/.test(body) && /<loc>https?:/.test(body), { read: true, prefix: 64_000 });
  else note(`XML ${family} leaf`, false);
}

const pages = [
  ["/weather/germany/berlin", "en"], ["/de/weather/germany/berlin", "de"], ["/fr/weather/germany/berlin", "fr"],
  ["/travel-weather", "en"], ["/best-time-to-visit", "en"], ["/beach-weather", "en"],
  ["/ski-weather", "en"], ["/mountains", "en"], ["/surf-spots", "en"],
  ["/best-time-to-visit/santorini", "en"], ["/beach-weather/waikiki", "en"],
  ["/ski-weather/chamonix", "en"], ["/mountains/zugspitze", "en"], ["/surf-spots/nazare", "en"],
];
let localizedHtml = "";
for (const [path, lang] of pages) {
  const page = await check(`public HTML ${lang}`, path, (r, html) => {
    const info = inspect(html);
    return r.status === 200 && info.canonical && new URL(info.canonical).pathname === path
      && info.lang?.split("-")[0] === lang && /<h1\b/i.test(html)
      && (!path.includes("/weather/germany/") || (info.alternates.includes("x-default") && info.alternates.includes("de")));
  }, { read: true });
  if (lang === "de") localizedHtml = page.body;
}
const previewPath = "/de/weather/germany/berlin";
const previewBots = policy.bots.filter((bot) => bot.category === "preview");
for (const bot of previewBots) {
  await check(`head metadata for ${bot.name}`, previewPath, (r, html) => {
    const { canonical, meta, lang } = inspect(html);
    return r.status === 200 && lang?.split("-")[0] === "de" && /^de[_-]/.test(meta["og:locale"])
      && meta["og:title"] && meta["og:description"]
      && meta["og:image"] && meta["twitter:card"] && meta["twitter:image"] && meta["og:url"] === canonical;
  }, { ua: bot.name, read: true });
}

const assets = [...localizedHtml.matchAll(/<(?:script|link)\b[^>]+>/gi)].map(([tag]) => attributes(tag));
for (const [extension, type] of [[".js", /javascript/], [".css", /text\/css/]]) {
  const asset = assets.map((tag) => tag.src ?? tag.href)
    .find((url) => url?.includes("/_next/static/") && new URL(url, origin).pathname.endsWith(extension));
  if (asset) await check(`asset ${extension}`, asset, (r) => r.status === 200 && type.test(r.contentType));
  else note(`asset ${extension}`, false);
}
const preview = inspect(localizedHtml);
for (const key of ["og:image", "twitter:image"]) {
  const asset = preview.meta[key];
  if (asset) await check(`localized ${key}`, asset, (r) => r.status === 200 && r.contentType.startsWith("image/"));
  else note(`localized ${key}`, false);
}
await check("public flag image", "/flags/de.svg", (r) => r.status === 200 && r.contentType.startsWith("image/"));
await check("English prefix redirect", "/en/weather/germany/berlin", (r) =>
  [301, 308].includes(r.status) && new URL(r.location, origin).pathname === "/weather/germany/berlin");
await check("crawlable search noindex", "/search", (r, html) =>
  r.status === 200 && inspect(html).meta.robots?.includes("noindex"), { read: true });
await check("llms resource", "/llms.txt", (r, body) => r.status === 200 && body.includes("Berlin") && body.includes("data sources"), { read: true });

if (values.matrix) {
  const cachePath = `${previewPath}?wv_crawler_smoke=${Date.now()}`;
  const first = await check("browser cache fill", cachePath, (r) => r.status === 200 && r.cache === "MISS",
    { read: true, extraHeaders: { referer: "https://chatgpt.com/" } });
  const second = await check("same cached HTML for search and previews", cachePath, (r, html) =>
    r.status === 200 && r.cache === "HIT" && inspect(html).canonical === inspect(first.body).canonical
    && Boolean(inspect(html).meta["og:image"]), { read: true, ua: "Twitterbot/1.0" });
  note("cache observation", second.cache === "HIT", { first: first.cache, second: second.cache });

  const fake = { ua: "Googlebot/2.1", extraHeaders: { "x-forwarded-for": "66.249.66.1", "x-real-ip": "66.249.66.1", cookie: "wv_ok=1" } };
  const denied = await check("forged Google identity cannot reach private provider relay", "/api/v1/om/forecast",
    (r) => r.status === 404, fake);
  const hits = [];
  for (let i = 0; i < 24; i++) hits.push(await request("/about", fake));
  note("forged Google identity is rate limited with Retry-After",
    denied.status === 404 && hits.some((r) => r.status === 200)
      && hits.some((r) => r.status === 429 && Number(r.retryAfter) > 0),
    { statuses: hits.map((r) => r.status), retryAfter: hits.find((r) => r.status === 429)?.retryAfter });
}
const serialized = JSON.stringify(result, null, 2) + "\n";
if (values.output) await writeFile(values.output, serialized);
else process.stdout.write(serialized);
if (result.checks.some((entry) => !entry.ok)) process.exitCode = 1;
