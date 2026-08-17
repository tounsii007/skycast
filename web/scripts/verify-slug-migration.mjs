#!/usr/bin/env node
/**
 * Prove, against the running site, that a slug migration did what it promised.
 *
 * The forward run makes three claims at once, and each can fail independently:
 *   1. the NEW URL serves the page (the rename landed in `places`),
 *   2. the OLD URL still reaches it (the alias was written) — this is the one that turns a
 *      migration into 175,005 dead URLs if it silently didn't happen,
 *   3. the OLD URL says so with a 301 (the generated map reached the deployed proxy).
 * Claim 3 is the only one allowed to be missing: it needs a redeploy after regenerating the map,
 * so a "200 via alias" is reported as PENDING rather than a failure.
 *
 * Samples from places_slug_rewrite, biggest places first — those are the ones with something to
 * lose. Read-only: it issues GETs and touches nothing.
 *
 * Usage:  node scripts/verify-slug-migration.mjs [--base=https://weathervio.com] [--n=25]
 */
import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(__dirname, "..", "..");
const BASE = process.argv.find((a) => a.startsWith("--base="))?.split("=")[1] ?? "https://weathervio.com";
const N = +(process.argv.find((a) => a.startsWith("--n="))?.split("=")[1] || 25);

const psql = (sql) => execFileSync("docker",
  ["compose", "exec", "-T", "postgres", "psql", "-U", "skycast", "-d", "skycast",
   "-v", "ON_ERROR_STOP=1", "-q", "-t", "-A", "-F", "\t", "-c", sql],
  { cwd: REPO, encoding: "utf8", maxBuffer: 1 << 28 });

const names = new Intl.DisplayNames(["en"], { type: "region" });
const countrySlug = (cc) => {
  const en = names.of(cc.toUpperCase());
  return en.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
};

const rows = psql(`
  SELECT p.country_code, r.old_slug, r.new_slug, COALESCE(p.population,0)
    FROM places_slug_rewrite r JOIN places p ON p.id = r.place_id
   ORDER BY COALESCE(p.population,0) DESC LIMIT ${N}`)
  .split("\n").filter(Boolean).map((l) => {
    const [cc, oldSlug, newSlug, pop] = l.split("\t");
    return { cc, oldSlug, newSlug, pop: +pop };
  });

if (!rows.length) {
  console.log("places_slug_rewrite ist leer — es wurde noch nichts migriert.");
  process.exit(0);
}

let ok = 0, pending = 0, broken = 0;
for (const r of rows) {
  const cs = countrySlug(r.cc);
  const oldUrl = `${BASE}/weather/${cs}/${r.oldSlug}`;
  const newUrl = `${BASE}/weather/${cs}/${r.newSlug}`;
  const head = async (u, redirect) => {
    try { const res = await fetch(u, { redirect, headers: { "cache-control": "no-cache" } }); return res.status; }
    catch { return 0; }
  };
  const neu = await head(newUrl, "follow");
  const alt = await head(oldUrl, "manual");
  const label = `${r.cc}/${r.oldSlug} -> ${r.newSlug} (${r.pop})`;
  if (neu !== 200) { console.log(`KAPUTT  ${label}: neue URL ${neu}`); broken++; }
  else if (alt === 301 || alt === 308) { console.log(`OK      ${label}: alt ${alt}`); ok++; }
  else if (alt === 200) { console.log(`OFFEN   ${label}: alt 200 (Alias greift, 301-Map noch nicht deployt)`); pending++; }
  else { console.log(`KAPUTT  ${label}: alt ${alt} — weder Redirect noch Alias`); broken++; }
}
console.log(`\n${ok} umgeleitet · ${pending} nur per Alias · ${broken} kaputt (von ${rows.length})`);
process.exit(broken ? 1 : 0);
