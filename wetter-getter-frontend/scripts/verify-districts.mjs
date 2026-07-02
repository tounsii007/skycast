// Broad district-coverage verification: checks well-known Ortsteile/Stadtbezirke of
// cities across Germany (big/mid/small, all regions) against the places DB by
// name-within-bbox. Exit 1 if coverage < 100% (lists the misses).
//   node scripts/verify-districts.mjs
import pg from "pg";
const p = new pg.Pool({ host:"localhost", port:5432, database:"skycast", user:"skycast", password:"skycast" });

// [city, lat, lon, radius°, districts…]
const SAMPLES = [
  ["Berlin", 52.52, 13.405, 0.45, ["Prenzlauer Berg","Kreuzberg","Neukölln","Moabit","Wedding","Charlottenburg","Spandau","Pankow","Marzahn","Köpenick"]],
  ["Hamburg", 53.55, 9.99, 0.45, ["Altona","Barmbek-Nord","Eimsbüttel","Wandsbek","Harburg","Bergedorf","Ottensen","Winterhude","Blankenese"]],
  ["München", 48.137, 11.575, 0.3, ["Schwabing","Pasing","Bogenhausen","Haidhausen","Moosach","Trudering"]],
  ["Köln", 50.94, 6.96, 0.3, ["Ehrenfeld","Nippes","Deutz","Kalk","Porz","Rodenkirchen","Lindenthal","Mülheim","Chorweiler","Sülz"]],
  ["Frankfurt", 50.11, 8.68, 0.25, ["Bahnhofsviertel","Sachsenhausen","Bockenheim","Bornheim","Höchst","Sindlingen","Zeilsheim","Nied","Unterliederbach"]],
  ["Stuttgart", 48.78, 9.18, 0.25, ["Bad Cannstatt","Degerloch","Vaihingen","Zuffenhausen","Feuerbach","Möhringen","Untertürkheim"]],
  ["Leipzig", 51.34, 12.37, 0.25, ["Connewitz","Gohlis","Plagwitz","Lindenau","Schleußig","Paunsdorf"]],
  ["Dresden", 51.05, 13.74, 0.25, ["Loschwitz","Blasewitz","Pieschen","Klotzsche","Striesen","Prohlis"]],
  ["Hannover", 52.37, 9.73, 0.25, ["Linden","List","Bothfeld","Ricklingen","Herrenhausen","Kirchrode"]],
  ["Nürnberg", 49.45, 11.08, 0.25, ["Gostenhof","Langwasser","Mögeldorf","Ziegelstein"]],
  ["Dortmund", 51.51, 7.47, 0.25, ["Hörde","Aplerbeck","Mengede","Brackel","Hombruch"]],
  ["Essen", 51.46, 7.01, 0.25, ["Rüttenscheid","Steele","Borbeck","Kettwig","Altenessen"]],
  ["Kiel", 54.32, 10.14, 0.25, ["Gaarden","Wik","Holtenau","Ellerbek","Elmschenhagen","Suchsdorf","Schilksee"]],
  ["Rostock", 54.09, 12.14, 0.25, ["Warnemünde","Reutershagen","Evershagen","Lütten Klein","Dierkow"]],
  ["Mainz", 50.0, 8.27, 0.2, ["Gonsenheim","Mombach","Hechtsheim","Bretzenheim","Finthen"]],
  ["Erfurt", 50.98, 11.03, 0.2, ["Gispersleben","Melchendorf","Bindersleben"]],
  ["Magdeburg", 52.13, 11.63, 0.2, ["Buckau","Sudenburg","Cracau","Rothensee"]],
  ["Potsdam", 52.4, 13.06, 0.2, ["Babelsberg","Bornstedt","Drewitz","Golm","Eiche"]],
  ["Saarbrücken", 49.24, 7.0, 0.2, ["Dudweiler","Burbach","Malstatt","Brebach"]],
  ["Marburg", 50.81, 8.77, 0.18, ["Cappel","Wehrda","Ockershausen","Moischt","Schröck","Wehrshausen","Michelbach","Elnhausen","Ginseldorf"]],
  ["Gießen", 50.58, 8.68, 0.15, ["Kleinlinden","Wieseck","Lützellinden","Rödgen"]],
  ["Tübingen", 48.52, 9.06, 0.15, ["Lustnau","Derendingen","Bebenhausen","Hirschau","Unterjesingen"]],
  ["Flensburg", 54.78, 9.44, 0.15, ["Mürwik","Weiche","Engelsby"]],
  ["Konstanz", 47.66, 9.18, 0.15, ["Petershausen","Wollmatingen","Dettingen","Litzelstetten","Allmannsdorf"]],
  ["Görlitz", 51.15, 14.99, 0.15, ["Rauschwalde","Weinhübel","Biesnitz","Königshufen"]],
  ["Passau", 48.57, 13.46, 0.15, ["Hacklberg","Grubweg","Heining","Innstadt"]],
  ["Bamberg", 49.89, 10.89, 0.15, ["Gaustadt","Wildensorg","Bug"]],
  ["Lüneburg", 53.25, 10.41, 0.15, ["Kaltenmoor","Oedeme","Ochtmissen","Häcklingen"]],
];

let totalWant = 0, totalHave = 0, fail = false;
for (const [city, lat, lon, r, orte] of SAMPLES) {
  const { rows } = await p.query(
    `SELECT DISTINCT name FROM places
      WHERE country_code='DE' AND name = ANY($5::text[])
        AND latitude BETWEEN $1::float8-$3::float8 AND $1::float8+$3::float8
        AND longitude BETWEEN $2::float8-$4::float8 AND $2::float8+$4::float8`,
    [lat, lon, r, r / Math.cos((lat * Math.PI) / 180), orte]
  );
  const have = new Set(rows.map((x) => x.name));
  totalWant += orte.length; totalHave += have.size;
  const missing = orte.filter((o) => !have.has(o));
  console.log(`${city.padEnd(12)} ${have.size}/${orte.length}${missing.length ? "  MISSING: " + missing.join(", ") : ""}`);
  if (missing.length) fail = true;
}
console.log(`\nTOTAL: ${totalHave}/${totalWant} (${((totalHave / totalWant) * 100).toFixed(1)}%)`);

// Administrative-unit coverage (Gemeindeverbände). Note: OSM prefixes Samtgemeinden
// ("Samtgemeinde X") but names RLP Verbandsgemeinden WITHOUT a prefix (Rhein-Selz,
// Wonnegau, …), so those are spot-checked by name instead of by pattern.
{
  const { rows } = await p.query(
    "SELECT count(DISTINCT name)::int c FROM places WHERE country_code='DE' AND name LIKE 'Samtgemeinde %'"
  );
  const ok = rows[0].c >= 60;
  console.log(`Samtgemeinden          ${rows[0].c} (min 60) ${ok ? "OK" : "MISSING"}`);
  if (!ok) fail = true;
}
{
  const vgs = ["Rhein-Selz", "Wonnegau", "Rhein-Mosel", "Gau-Algesheim", "Traben-Trarbach"];
  const { rows } = await p.query(
    "SELECT count(DISTINCT name)::int c FROM places WHERE country_code='DE' AND name = ANY($1::text[])",
    [vgs]
  );
  const ok = rows[0].c >= 4;
  console.log(`Verbandsgemeinden      ${rows[0].c}/${vgs.length} spot names ${ok ? "OK" : "MISSING"}`);
  if (!ok) fail = true;
}
{
  // Total boundary-relation rows imported (admin passes 7/8 + 9/10) — a coarse floor.
  const { rows } = await p.query(
    "SELECT count(*)::int c FROM places WHERE country_code='DE' AND id < -2000000000000"
  );
  const ok = rows[0].c >= 5000;
  console.log(`Boundary relations     ${rows[0].c} (min 5000) ${ok ? "OK" : "MISSING"}`);
  if (!ok) fail = true;
}

// European spot checks — only countries whose import batch is complete (extend as the
// queue finishes more countries).
const EU_SPOTS = [
  ["AT", ["Floridsdorf", "Hietzing", "Leopoldstadt", "Meidling"]],
  ["CH", ["Wipkingen", "Wiedikon", "Les Eaux-Vives", "Oerlikon"]],
  ["NL", ["Jordaan", "De Pijp", "Lombok", "Scheveningen"]],
  ["BE", ["Borgerhout", "Ixelles", "Sint-Andries", "Molenbeek"]],
  ["FR", ["Montmartre", "La Joliette", "Castellane", "Le Panier"]],
  ["IT", ["Trastevere", "Testaccio", "Navigli", "Vomero"]],
  // Worldwide (GeoNames PPLX + metro OSM passes)
  ["US", ["Tribeca", "Wicker Park", "Santa Monica"]],
  ["JP", ["Shibuya", "Shinjuku"]],
  ["GB", ["Hyde Park", "Soho"]],
  // Micro-states
  ["XK", ["Pristina", "Prizren", "Gjakovë", "Ferizaj", "Mitrovicë"]],
  ["AD", ["Andorra la Vella", "Encamp"]],
  ["LI", ["Vaduz", "Schaan", "Triesen"]],
  ["MC", ["Monte-Carlo", "La Condamine"]],
  ["SM", ["Serravalle", "Borgo Maggiore"]],
];
for (const [cc, names] of EU_SPOTS) {
  const { rows } = await p.query(
    "SELECT count(DISTINCT name)::int c FROM places WHERE name = ANY($1::text[])",
    [names]
  );
  const ok = rows[0].c === names.length;
  console.log(`EU ${cc}                  ${rows[0].c}/${names.length} ${ok ? "OK" : "MISSING"}`);
  if (!ok) fail = true;
}
await p.end();
process.exit(fail ? 1 : 0);
