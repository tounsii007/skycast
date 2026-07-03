// End-to-end accuracy tests for the "detect my location" chain — the EXACT flow a real
// user triggers on open: browser GPS coords → /api/revgeo (nearest real place + parent
// city) → dashboard URL (what GeolocateOnLoad navigates to) → SSR hero shows the place.
//
// Each fixture simulates a user STANDING somewhere (GPS coords slightly off the DB
// centroid, like a real fix) and asserts:
//   1. /api/revgeo resolves the RIGHT place (name within the accepted set + country), and
//   2. the dashboard page for that detection RENDERS the expected strings — e.g. a user in
//      Zouila must see "Zouila" AND "Mahdia" (the parent city is attached server-side by
//      parentCityForCoords even when revgeo returns no parent for a big district).
//
// Needs the dev server (BASE_URL, default http://localhost:3055) and the places DB.
//   node scripts/verify-revgeo.mjs
const BASE = process.env.BASE_URL || "http://localhost:3055";

// [label, lat, lon, { names: accepted revgeo names, cc, parent?: required revgeo parent,
//   page: strings the dashboard HTML must contain }]
const FIXTURES = [
  // The two user-reported scenarios:
  ["User steht in Rafraf (TN)", 37.1910, 10.1830, {
    names: ["Rafrāf", "رفراف", "Rafraf"], cc: "TN", page: ["Rafr"],
  }],
  ["User steht in Zouila, Mahdia (TN)", 35.5010, 11.0610, {
    names: ["Zouila"], cc: "TN", page: ["Zouila", "Mahdia"], // district AND its city
  }],
  // Curated quarter (in neither GeoNames nor OSM as a place; seed-curated-places.mjs),
  // pop 0 → only findable through revgeo tier 0 ("standing in it").
  ["User steht in Borj Erras, Mahdia (TN)", 35.5068, 11.0795, {
    names: ["Borj Erras"], cc: "TN", parent: "Mahdia", page: ["Borj Erras", "Mahdia"],
  }],
  // District→parent attachment (the German reference case). Coords = Wehrda proper —
  // a fix 1 km further south correctly resolves to the even-nearer Biegenhausen quarter
  // since revgeo tier 0 ("standing in it") went live.
  ["User steht in Wehrda (Marburg)", 50.8380, 8.7555, {
    names: ["Wehrda"], cc: "DE", parent: "Marburg an der Lahn", page: ["Wehrda", "Marburg an der Lahn"],
  }],
  // City centers resolve to the city itself:
  ["User steht in Marburg-Mitte", 50.8090, 8.7707, { names: ["Marburg an der Lahn"], cc: "DE", page: ["Marburg an der Lahn"] }],
  ["User steht in München-Zentrum", 48.1374, 11.5755, { names: ["München"], cc: "DE", page: ["München"] }],
  // Tunisia convention: self-standing towns show their GOVERNORATE (cleaned name) —
  // "Chebba, Mahdia, Tunesien" — NOT the nearest big city and NOT "… Governorate".
  ["User steht in Chebba (TN)", 35.2372, 11.1150, {
    names: ["Chebba"], cc: "TN", parent: "Mahdia", page: ["Chebba", "Mahdia"], absent: ["Governorate"],
  }],
  ["User steht in Teboulba (TN)", 35.6402, 10.9673, {
    names: ["Teboulba"], cc: "TN", parent: "Monastir", page: ["Teboulba", "Monastir"], absent: ["Governorate"],
  }],
  // Coastal suburb (Monastir beach strip) → the actual suburb, right country:
  ["User steht in Skanès (Monastir)", 35.7643, 10.8113, { names: ["Skanes", "Skanès"], cc: "TN", page: ["Skan"] }],
  // Country-fix regression (was labelled IT before v2.2.90/96):
  ["User steht in Borj Cedria (TN)", 36.6965, 10.3857, { names: ["Borj Cedria", "برج السدرية"], cc: "TN", page: ["Borj Cedria"] }],
];

let fail = 0, pass = 0;
const ok = (label, cond, detail) => {
  if (cond) { pass++; console.log(`  ✓ ${label}`); }
  else { fail++; console.log(`  ✗ ${label} — ${detail}`); }
};

for (const [label, lat, lon, exp] of FIXTURES) {
  console.log(`\n${label} (${lat}, ${lon})`);
  let place = null;
  try {
    const r = await fetch(`${BASE}/api/revgeo?lat=${lat}&lon=${lon}`);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    place = (await r.json())?.place ?? null;
  } catch (e) {
    ok("revgeo antwortet", false, String(e));
    continue;
  }
  ok("revgeo findet einen Ort", !!place, "place=null");
  if (!place) continue;
  ok(`Ort = ${exp.names[0]}`, exp.names.includes(place.name), `bekam '${place.name}'`);
  ok(`Land = ${exp.cc}`, place.countryCode === exp.cc, `bekam '${place.countryCode}'`);
  if (exp.parent) ok(`Parent = ${exp.parent}`, place.parent === exp.parent, `bekam '${place.parent}'`);

  // 2) The dashboard the client navigates to after detection (placeToDashboardUrl).
  const qs = new URLSearchParams({ lat: String(place.lat), lon: String(place.lon), name: place.name, cc: place.countryCode });
  if (place.parent) qs.set("parent", place.parent);
  try {
    const r = await fetch(`${BASE}/de?${qs}`);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const html = await r.text();
    for (const s of exp.page) ok(`Dashboard zeigt „${s}"`, html.includes(s), "fehlt im HTML");
    for (const s of exp.absent ?? []) ok(`Dashboard zeigt NICHT „${s}"`, !html.includes(s), "taucht im HTML auf");
  } catch (e) {
    ok("Dashboard rendert", false, String(e));
  }
}

// Negative check: mid-ocean coords must NOT invent a place.
console.log(`\nUser steht mitten im Atlantik (0, -30)`);
try {
  const r = await fetch(`${BASE}/api/revgeo?lat=0&lon=-30`);
  const p = (await r.json())?.place ?? null;
  ok("kein erfundener Ort im Ozean", p === null, `bekam '${p?.name}'`);
} catch (e) { ok("revgeo antwortet", false, String(e)); }

console.log(`\n${pass} bestanden, ${fail} fehlgeschlagen`);
process.exit(fail ? 1 : 0);
