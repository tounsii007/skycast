import { NextResponse } from "next/server";
import { LOCALES } from "@/i18n/config";
import { SITE, cityPath, countryPath } from "@/lib/seo";
import { SECTIONS } from "@/components/shell/nav";
import { CITIES } from "@/lib/cities";
import { allCountries, placesForIdRange } from "@/lib/db";

// Child sitemaps referenced by /sitemap.xml:
//   static.xml               — locale homes, indexable sections, flagships, country hubs
//   places-{lo}..{hi}.xml    — one primary-key range of the place store, 3 locale URLs each
export const revalidate = 86400;

// App-utility pages are noindex (settings, saved locations) — keep them out here too.
const INDEXABLE_SECTIONS = Object.values(SECTIONS).filter(
  (s) => s !== SECTIONS.settings && s !== SECTIONS.locations
);

// Trust / E-E-A-T pages (same slug across all locales) — discoverable for the domain's
// trust signals. Low priority: they aren't ranking targets, they build authority.
const TRUST_PAGES = ["ueber-uns", "datenschutz", "impressum"];

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

type Entry = { loc: string; changefreq: string; priority: number };

function urlset(entries: Entry[], lastmod: string): string {
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    entries
      .map(
        (e) =>
          `<url><loc>${esc(e.loc)}</loc><lastmod>${lastmod}</lastmod>` +
          `<changefreq>${e.changefreq}</changefreq><priority>${e.priority}</priority></url>`
      )
      .join("\n") +
    `\n</urlset>\n`
  );
}

function placePriority(population: number): number {
  if (population >= 100000) return 0.8;
  if (population >= 10000) return 0.7;
  if (population >= 1000) return 0.6;
  if (population >= 1) return 0.5;
  return 0.4;
}

async function staticEntries(): Promise<Entry[]> {
  const entries: Entry[] = [];
  const countries = await allCountries();
  for (const l of LOCALES) {
    entries.push({ loc: `${SITE}/${l}`, changefreq: "hourly", priority: 1 });
    for (const slug of INDEXABLE_SECTIONS) {
      entries.push({ loc: `${SITE}/${l}/${slug}`, changefreq: "daily", priority: 0.7 });
    }
    for (const slug of TRUST_PAGES) {
      entries.push({ loc: `${SITE}/${l}/${slug}`, changefreq: "monthly", priority: 0.3 });
    }
    for (const c of CITIES) {
      entries.push({ loc: `${SITE}${cityPath(l, c.countrySlug, c.slug)}`, changefreq: "hourly", priority: 0.9 });
      // Per-place trend pages (flagships only; the long tail is crawled via city-page links).
      entries.push({ loc: `${SITE}/${l}/${SECTIONS.forecast14}/${c.countrySlug}/${c.slug}`, changefreq: "daily", priority: 0.7 });
    }
    for (const c of countries) {
      entries.push({ loc: `${SITE}${countryPath(l, c.slug)}`, changefreq: "daily", priority: 0.6 });
    }
  }
  return entries;
}

async function placeEntries(lo: number, hi: number): Promise<Entry[]> {
  const places = await placesForIdRange(lo, hi);
  const entries: Entry[] = [];
  const seen = new Set<string>();
  for (const p of places) {
    if (!p.slug || !p.countrySlug) continue;
    const key = `${p.countrySlug}/${p.slug}`;
    if (seen.has(key)) continue; // same-named places fold onto one URL
    seen.add(key);
    const priority = placePriority(p.population);
    for (const l of LOCALES) {
      entries.push({ loc: `${SITE}${cityPath(l, p.countrySlug, p.slug)}`, changefreq: "daily", priority });
    }
  }
  return entries;
}

// Per-city AIR QUALITY pages (luftqualitaet/<country>/<city>). The section is indexable
// for substantial places (same gate as the weather pages), and placesForIdRange already
// filters to the indexable set + population threshold, so no noindex URL is ever listed.
// One URL per place per locale, over the same keyset ranges as places-*.xml.
// NOTE: only air-quality has per-city pages — airport, climate, best-weather, news and
// event page types don't exist in this app yet, so no sitemap is emitted for them (a
// sitemap must never list non-existent URLs).
async function airQualityEntries(lo: number, hi: number): Promise<Entry[]> {
  const places = await placesForIdRange(lo, hi);
  const entries: Entry[] = [];
  const seen = new Set<string>();
  for (const p of places) {
    if (!p.slug || !p.countrySlug) continue;
    const key = `${p.countrySlug}/${p.slug}`;
    if (seen.has(key)) continue;
    seen.add(key);
    for (const l of LOCALES) {
      entries.push({ loc: `${SITE}/${l}/${SECTIONS.air}/${p.countrySlug}/${p.slug}`, changefreq: "daily", priority: 0.8 });
    }
  }
  return entries;
}

export async function GET(_req: Request, ctx: { params: Promise<{ file: string }> }) {
  const { file } = await ctx.params;
  const lastmod = new Date().toISOString().slice(0, 10);

  let entries: Entry[] | null = null;
  if (file === "static.xml") {
    entries = await staticEntries();
  } else {
    const mp = /^places-(-?\d+)\.\.(-?\d+)\.xml$/.exec(file);
    const ma = /^air-quality-(-?\d+)\.\.(-?\d+)\.xml$/.exec(file);
    if (mp) entries = await placeEntries(Number(mp[1]), Number(mp[2]));
    else if (ma) entries = await airQualityEntries(Number(ma[1]), Number(ma[2]));
  }
  if (!entries) return new NextResponse("Not found", { status: 404 });

  return new NextResponse(urlset(entries, lastmod), {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
