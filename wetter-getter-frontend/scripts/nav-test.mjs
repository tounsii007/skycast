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
const LANG_WORD = { de: "Übersicht", en: "Overview", fr: "Aperçu" };
const OTHER_WORDS = { de: ["Overview", "Aperçu"], en: ["Übersicht", "Aperçu"], fr: ["Übersicht", "Overview"] };

async function run() {
  console.log(`nav-test against ${BASE}\n`);

  // 1 + 2: every view returns 200 and is in the right language, for each locale.
  for (const locale of ["de", "en", "fr"]) {
    for (const path of [`/${locale}`, ...SECTIONS.map((s) => `/${locale}/${s}`)]) {
      const { status, body } = await get(path);
      check(`200  ${path}`, status === 200);
      check(`lang(${locale}) ${path}`, body.includes(LANG_WORD[locale]));
      check(`no-leak(${locale}) ${path}`, !OTHER_WORDS[locale].some((w) => body.includes(">" + w + "<")));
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

  console.log(`\n${pass} passed, ${fail} failed`);
  if (fail) { console.log("FAILED: " + fails.join(" | ")); process.exit(1); }
  console.log("ALL GOOD ✓");
}
run().catch((e) => { console.error("nav-test error:", e.message); process.exit(2); });
