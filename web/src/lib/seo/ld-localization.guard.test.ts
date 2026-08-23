import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

// Every structured-data label the crawler reads has a VISIBLE twin on the page, and Google
// draws the JSON-LD one (the breadcrumb path in the result, the WebPage name). For years the
// two drifted apart in exactly one direction: the visible trail localized, the JSON-LD stayed
// English — "Home > Germany > Hesse" under lang="de", "Osaka Air Quality" under lang="ja",
// "Energía eólica para Zaragoza, Spain" from a localized template fed countryName().
//
// It is invisible in review (each call site looks reasonable on its own) and invisible at
// runtime (the page renders fine), so it needs a source-level gate. This scans the LD builder
// call sites on every LOCALIZED surface and rejects a `name:` that can only ever be English.
//
// English-only routes live under app/(en)/ and are excluded — a literal is correct there.

const ROOT = join(process.cwd(), "src");
const SCAN = ["components/seo", "lib/seo", join("app", "(intl)")];
const BUILDERS = ["trailLd", "webPageLd", "itemListLd", "collectionPageLd", "regionHubLd", "breadcrumbLd", "airportBreadcrumbLd", "countryBreadcrumbLd", "datasetLd"];

/** Words that give an English literal away. Deliberately small: a false positive here is a
 *  broken build, so it only lists words that appear in our own page headings. */
const ENGLISH = /\b(Weather|Forecast|Home|Climate|Airport|Quality|History|Outdoor|Extremes|Pollen|Solar|Warnings|Board|Cities|Beaches|Mountains|Index)\b/;

/** Deliberate exceptions, each with a reason. */
const ALLOWED = new Set([
  "spot.name", // a surf break's proper name — used raw in that view's localized copy too
  "SITE_NAME", // the brand
]);

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else if ((p.endsWith(".ts") || p.endsWith(".tsx")) && !p.includes(".test.")) out.push(p);
  }
  return out;
}

/** The source text of every `builder(...)` call, brace-matched so nested objects survive. */
function callsOf(src: string, fn: string): string[] {
  const out: string[] = [];
  let i = src.indexOf(`${fn}(`);
  while (i >= 0) {
    let depth = 0;
    let k = i + fn.length;
    for (; k < src.length; k++) {
      if (src[k] === "(") depth++;
      else if (src[k] === ")" && --depth === 0) break;
    }
    out.push(src.slice(i, k + 1));
    i = src.indexOf(`${fn}(`, k + 1);
  }
  return out;
}

/** The full value expression after a `key:` — brace/paren/quote aware. A naive /[^,\n]+/
 *  stops at the FIRST comma and would read `p("h1", { city, country: countryName(cc) })` as
 *  just `p("h1"`, i.e. see nothing at all. */
function valuesOf(call: string, key: RegExp): string[] {
  const out: string[] = [];
  for (const m of call.matchAll(key)) {
    let depth = 0;
    let quote = "";
    let k = m.index + m[0].length;
    const start = k;
    for (; k < call.length; k++) {
      const ch = call[k];
      if (quote) {
        if (ch === "\\") k++;
        else if (ch === quote) quote = "";
        continue;
      }
      if (ch === '"' || ch === "'" || ch === "`") quote = ch;
      else if ("([{".includes(ch)) depth++;
      else if (")]}".includes(ch)) {
        if (depth === 0) break;
        depth--;
      } else if (ch === "," && depth === 0) break;
    }
    out.push(call.slice(start, k).trim());
  }
  return out;
}

describe("JSON-LD labels on localized surfaces are localized", () => {
  const files = SCAN.flatMap((d) => walk(join(ROOT, d)));

  it("scans a meaningful number of files (the walker still finds the views)", () => {
    expect(files.length).toBeGreaterThan(50);
  });

  // The other half of the same problem: a field that is simply never filled. webPageLd has
  // taken an optional description since it was written and 55 of 58 call sites skipped it,
  // on pages whose localized description was sitting in the same function.
  //
  // eventGraphLd builds its own WebPage node with its own optional `webPageDescription`, which
  // is why gating webPageLd alone missed it: both /event-weather call sites skipped the field
  // and 722 built pages shipped a WebPage node that said nothing about the page. A builder that
  // emits a WebPage belongs in this list the day it is written.
  const WEBPAGE_BUILDERS: Array<[fn: string, field: string]> = [
    ["webPageLd", "description"],
    ["eventGraphLd", "webPageDescription"],
  ];

  it.each(WEBPAGE_BUILDERS)("every %s call states what the page is about", (fn, field) => {
    const bare: string[] = [];
    for (const file of files) {
      const src = readFileSync(file, "utf8");
      for (const call of callsOf(src, fn)) {
        if (!call.includes(field)) bare.push(relative(ROOT, file).split(sep).join("/"));
      }
    }
    expect(bare, `${fn} without a ${field}: ` + bare.join(", ")).toEqual([]);
  });

  it.each(BUILDERS)("%s call sites pass no English-only name", (fn) => {
    const offenders: string[] = [];
    for (const file of files) {
      const src = readFileSync(file, "utf8");
      for (const call of callsOf(src, fn)) {
        for (const value of valuesOf(call, /\b(?:name|listName|homeLabel|hubLabel|regionName|description|spatialPlace):\s*/g)) {
          if (ALLOWED.has(value)) continue;
          const isLiteral = value.startsWith('"') || value.startsWith("`");
          // `localizedCity(city.name, lang)` contains "city.name" but is exactly the fix.
          const wrapped = /\blocalized[A-Z]\w*\(/.test(value);
          const bad = value.includes("countryName(") || (!wrapped && /\bcity\.name\b/.test(value)) || (isLiteral && ENGLISH.test(value));
          if (bad) offenders.push(`${relative(ROOT, file).split(sep).join("/")}: ${value.slice(0, 80)}`);
        }
      }
    }
    expect(offenders, `English JSON-LD labels:\n${offenders.join("\n")}`).toEqual([]);
  });
});
