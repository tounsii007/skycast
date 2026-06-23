// SERVER-ONLY resolver for the curated vertical lists (ski resorts, beaches) that
// back /ski/<resort> and /beach/<place>. Self-contained slugify (no dependency on
// the 234k world-places dataset) so the vertical pages stay lean.
import { SKI, BEACHES, type Destination } from "@/lib/travel-data";

export function curatedSlug(s: string): string {
  return s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’'.]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function index(list: Destination[]): Map<string, Destination> {
  const m = new Map<string, Destination>();
  for (const d of list) {
    const s = curatedSlug(d.name);
    if (!m.has(s)) m.set(s, d);
  }
  return m;
}

let skiIdx: Map<string, Destination> | null = null;
let beachIdx: Map<string, Destination> | null = null;

export function resolveSki(slug: string): Destination | null {
  skiIdx ??= index(SKI);
  return skiIdx.get(slug) ?? null;
}
export function resolveBeach(slug: string): Destination | null {
  beachIdx ??= index(BEACHES);
  return beachIdx.get(slug) ?? null;
}
export function skiSlugs(): string[] {
  skiIdx ??= index(SKI);
  return [...skiIdx.keys()];
}
export function beachSlugs(): string[] {
  beachIdx ??= index(BEACHES);
  return [...beachIdx.keys()];
}
