#!/usr/bin/env node
// Navigation / integration checks against a running dev or prod server.
//   node scripts/nav-test.mjs            (defaults to http://localhost:3055)
//   BASE=http://localhost:3000 node scripts/nav-test.mjs
// Verifies, across all views:
//   1. every view renders (HTTP 200),
//   2. the UI language matches the locale (de/en/fr) — i.e. navigating between views
//      keeps the same language,
//   3. the ACTIVE CITY persists into city-specific views (Pollen, Air quality, …) via
//      the ?lat/&lon/&name query the nav links carry — not always Berlin.

const BASE = process.env.BASE || "http://localhost:3055";
let pass = 0, fail = 0;
const fails = [];

async function get(path) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 25000);
  try {
    const res = await fetch(BASE + path, { signal: ctrl.signal });
    const body = await res.text();
    return { status: res.status, body };
  } finally { clearTimeout(t); }
}
function check(name, cond) {
  if (cond) { pass++; } else { fail++; fails.push(name); console.log("  ✗ " + name); }
}

const SECTIONS = ["14-tage-wetter", "wetterkarten", "regenradar", "luftqualitaet",
  "pollenflug", "unwetterwarnungen", "sonne-mond", "reise", "widgets", "orte", "einstellungen"];

// Sidebar nav word that only appears in the correct language (language-consistency probe).
const LANG_WORD = { de: "Übersicht", en: "Overview", fr: "Aperçu", es: "Resumen", it: "Panoramica", nl: "Overzicht", tr: "Genel Bakış", ru: "Обзор", el: "Επισκόπηση", sv: "Översikt", nb: "Oversikt", fi: "Yleiskatsaus", pl: "Przegląd", pt: "Visão geral" };
// en-us shares the en probe word — checked via 200s only (word-leak test would false-positive).
// Words that must NOT leak into a locale = every other locale's probe word.
const OTHER_WORDS = Object.fromEntries(
  Object.keys(LANG_WORD).map((l) => [l, Object.entries(LANG_WORD).filter(([k]) => k !== l).map(([, w]) => w)])
);

async function run() {
  console.log(`nav-test against ${BASE}\n`);

  // 1 + 2: every view returns 200, is in the right language, has a heading, and shows no
  // error boundary — for each locale.
  const ERR = ["Application error:", "Internal Server Error", "__next_error__", "runtime-error"];
  for (const locale of Object.keys(LANG_WORD)) {
    for (const path of [`/${locale}`, ...SECTIONS.map((s) => `/${locale}/${s}`)]) {
      const { status, body } = await get(path);
      check(`200  ${path}`, status === 200);
      check(`lang(${locale}) ${path}`, body.includes(LANG_WORD[locale]));
      check(`no-leak(${locale}) ${path}`, !OTHER_WORDS[locale].some((w) => body.includes(">" + w + "<")));
      check(`heading ${path}`, /<h1[\s>]/.test(body));
      check(`no-error ${path}`, !ERR.some((e) => body.includes(e)));
    }
  }

  // 3: active-city persistence — a city-specific view with the location query must show
  // that city's name in its heading, not the Berlin default.
  const paris = "lat=48.8566&lon=2.3522&name=Paris&cc=FR";
  for (const s of ["luftqualitaet", "pollenflug", "14-tage-wetter", "sonne-mond", "reise"]) {
    const { body } = await get(`/de/${s}?${paris}`);
    check(`city-persist ${s} → Paris`, body.includes("Paris") && !/·\s*Berlin/.test(body.split("</h1>")[0] || ""));
  }
  // Default (no query) still shows the home city.
  {
    const { body } = await get(`/de/luftqualitaet`);
    check("default → Berlin", body.includes("Berlin"));
  }
  // City weather page keeps the locale + shows the city.
  {
    const { status, body } = await get(`/en/weather/germany/koln`);
    check("200 en city (koln)", status === 200);
    check("en city heading English", /Weather in K[oö]ln today/.test(body));
  }

  // 4: Geolocation on app open — reverse-geocode the user's real coords, live conditions,
  //    and the dashboard reflecting the detected city in its hero.
  const MARBURG = "lat=50.8021&lon=8.7666";
  {
    const { status, body } = await get(`/api/revgeo?${MARBURG}`);
    check("200 /api/revgeo", status === 200);
    check("revgeo → Marburg an der Lahn", body.includes("Marburg an der Lahn"));
    check("revgeo → timezone Berlin", body.includes("Europe/Berlin"));
  }
  {
    const { status, body } = await get(`/api/current?${MARBURG}&locale=de`);
    check("200 /api/current", status === 200);
    check("current has temp+condition", /"temp":/.test(body) && /"condition":/.test(body));
  }
  {
    // Bad coords must not 500 — graceful 400/empty.
    const { status } = await get(`/api/revgeo?lat=abc&lon=xyz`);
    check("revgeo bad-coords not 5xx", status < 500);
  }
  {
    const { status, body } = await get(`/de?${MARBURG}&name=Marburg%20an%20der%20Lahn&cc=DE`);
    check("200 dashboard w/ geo params", status === 200);
    check("dashboard hero → Marburg", body.includes("Marburg an der Lahn"));
  }

  // 5: Substring search — long/compound names findable by any part of the name.
  {
    const j = async (q) => JSON.parse((await get(`/api/search?q=${encodeURIComponent(q)}`)).body).results.map((r) => r.name);
    const amMain = await j("am main");
    check("search 'am main' → Frankfurt am Main", amMain.includes("Frankfurt am Main"));
    check("search 'am main' → Hanau am Main", amMain.includes("Hanau am Main"));
    const lahn = await j("an der lahn");
    check("search 'an der lahn' → Marburg an der Lahn", lahn.includes("Marburg an der Lahn"));
    check("search 'an der lahn' → Limburg an der Lahn", lahn.includes("Limburg an der Lahn"));
    const berlin = await j("berlin");
    check("search 'berlin' still ranks Berlin first", berlin[0] === "Berlin");
    // Accent/umlaut-insensitive: ASCII spelling finds the umlaut city, ranked first.
    check("search 'munchen' → München first", (await j("munchen"))[0] === "München");
    check("search 'koln' → Köln first", (await j("koln"))[0] === "Köln");
    check("search 'luneburg' → Lüneburg", (await j("luneburg")).includes("Lüneburg"));
    // City districts (Stadtteile) are searchable, not just standalone cities.
    check("search 'wieseck' → district found", (await j("wieseck")).includes("Wieseck"));
    // …and each district carries the city it belongs to (parent).
    const jp = async (q) => JSON.parse((await get(`/api/search?q=${encodeURIComponent(q)}`)).body).results;
    const wieseck = (await jp("wieseck"))[0];
    check("wieseck → parent Gießen", wieseck?.parent === "Gießen");
    const wehrda = (await jp("wehrda"))[0];
    check("wehrda → parent Marburg an der Lahn", wehrda?.parent === "Marburg an der Lahn");
    // Big cities have no parent — and München resolves to the metropolis, not a hamlet.
    const muc = (await jp("munchen"))[0];
    check("münchen → metropolis, no parent", muc?.name === "München" && !muc?.parent && (muc?.population ?? 0) > 1000000);
    // Searching a city also surfaces its districts, tagged with the city as parent.
    const gie = await jp("giessen");
    check("giessen → district Wieseck listed", gie.some((r) => r.name === "Wieseck" && r.parent === "Gießen"));
    const ber = await jp("berlin");
    check("berlin → own districts listed", ber.some((r) => r.parent === "Berlin"));
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  if (fail) { console.log("FAILED: " + fails.join(" | ")); process.exit(1); }
  console.log("ALL GOOD ✓");
}
run().catch((e) => { console.error("nav-test error:", e.message); process.exit(2); });
