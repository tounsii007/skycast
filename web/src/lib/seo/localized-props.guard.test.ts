import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

/**
 * ── A component that defaults to English localizes nothing when you forget the prop ──────────
 *
 * FaqList and NearbyCityLink both carry a full 34-language dictionary and both declare
 * `lang = "en"` as a DEFAULT. A call site that omits it therefore renders English — silently,
 * with no type error, on a page whose every other word is translated.
 *
 * Measured live on 04.09.2026 by holding three scripts against each other (de / ja / ar) and
 * keeping only the strings that were byte-identical in all three:
 *
 *   "Frequently asked questions"   5 of 63 FaqList call sites — beach, ski, best-time,
 *                                  climate-risk and climate-change
 *   "Nearby city weather"          both NearbyCityLink call sites on the event pages
 *
 * The FAQ heading was the visible half. The worse half was invisible: NearbyCityLink also
 * defaults `prefix = ""`, so /de/event-weather/oktoberfest shipped a section reading
 * "Nearby weather" whose links pointed at /weather/germany/schwanthalerhohe and /country/germany
 * — the ENGLISH pages. A localized leaf was fanning crawlers out of its own language tree, which
 * is the same defect airportBreadcrumbLd's `prefix` comment documents one file over.
 *
 * This guard is a text scan and not a type: making `lang` required would be stronger, but
 * `heading` is a legitimate alternative for FaqList, and "exactly one of two props" is not worth
 * encoding in the type when a scan says it in four lines.
 */

const SRC = resolve(process.cwd(), "src");

function sources(dir: string, out: string[] = []): string[] {
  for (const n of readdirSync(dir)) {
    if (n === "node_modules" || n === ".next") continue;
    const p = join(dir, n);
    if (statSync(p).isDirectory()) sources(p, out);
    else if ((n.endsWith(".tsx") || n.endsWith(".ts")) && !n.includes(".test.")) out.push(p);
  }
  return out;
}

/** Every `<Name … >` occurrence, whitespace collapsed so a multi-line tag reads as one string. */
function tags(name: string): Array<{ file: string; tag: string }> {
  // A word-boundary escape written inside a TEMPLATE LITERAL is read as the BACKSPACE control
  // character, not as a boundary. The first version of this scan was built that way, searched
  // for a name followed by that control character, matched nothing, and reported it as "no
  // call sites" — which is what the first assertion below exists to catch. Concatenation and
  // a negative lookahead avoid the escape altogether; typography.guard.test.ts forbids the raw
  // character even in a comment, and caught this file writing one while explaining it.
  // sites" — which the first assertion below is here to catch. Built by concatenation so the
  // escape survives being read, copied and re-pasted.
  const rx = new RegExp("<" + name + "(?![A-Za-z0-9])[^>]*?/?>", "gs");
  const hits: Array<{ file: string; tag: string }> = [];
  for (const f of sources(SRC)) {
    // The component's own definition file names itself; it is not a call site.
    if (f.includes(`${name}.tsx`)) continue;
    const text = readFileSync(f, "utf8");
    if (!text.includes(`<${name}`)) continue;
    for (const m of text.matchAll(rx)) {
      // A bare `<Name>` with no attribute is PROSE — the doc comments in NearbyAirports.tsx
      // and nearby-i18n.ts name the component that way. Every real call carries at least
      // lat/lon or faqs, so an "=" is what separates a call site from a mention.
      if (!m[0].includes("=")) continue;
      hits.push({ file: f.slice(SRC.length + 1), tag: m[0].split(/\s+/).join(" ") });
    }
  }
  return hits;
}

describe("components that default to English are always told the language", () => {
  it("finds the call sites at all, so an empty scan cannot pass silently", () => {
    expect(tags("FaqList").length).toBeGreaterThan(40);
    expect(tags("NearbyCityLink").length).toBeGreaterThan(0);
  });

  it("every <FaqList> is given a lang or an explicit heading", () => {
    const bad = tags("FaqList").filter((h) => !/\blang=|\bheading=/.test(h.tag));
    expect(bad.map((b) => `${b.file}: ${b.tag}`)).toEqual([]);
  });

  it("every <NearbyCityLink> is given BOTH the language and the prefix", () => {
    // Without `prefix` the strip still renders — in the page's language — but links out of it.
    // That is the half no proofreader catches, so it is asserted separately from the text.
    const bad = tags("NearbyCityLink").filter((h) => !/\blang=/.test(h.tag) || !/\bprefix=/.test(h.tag));
    expect(bad.map((b) => `${b.file}: ${b.tag}`)).toEqual([]);
  });
});
