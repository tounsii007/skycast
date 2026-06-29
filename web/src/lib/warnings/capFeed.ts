// Shared resolver for CAP feeds whose index lists items that LINK to standalone CAP
// XML documents (MetService NZ, WMO SWIC per-source feeds). Pattern: fetch the index
// → collect the linked .xml CAP URLs → fetch each (bounded) → parse → keep alerts that
// are active and whose geometry contains the user's point (name-match fallback when an
// alert carries no geometry). Some feeds instead INLINE the CAP <alert> blocks; those
// are parsed directly too.
import { parseCapAlerts, type CapAlert } from "./cap";
import { hasGeometry, pointInArea } from "./match";
import { cachedText } from "./http";
import { classifyWarnKind, finalize, iconFor, type Warn, type WarnCtx } from "./types";

/** Whole-word tokens ≥4 chars, diacritics stripped — for the no-geometry name fallback. */
const tokens = (s: string): string[] =>
  (s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 4);

/** Conservative name match used only when an alert has NO geometry: the place's city
 *  or region name must appear in the areaDesc. Keeps the no-false-positive contract. */
function nameMatches(areaDesc: string, ctx: WarnCtx): boolean {
  const hay = areaDesc.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const needles = [...tokens(ctx.name), ...tokens(ctx.admin1)];
  return needles.some((n) => hay.includes(n));
}

/** Collect linked CAP-XML URLs from an Atom/RSS index (href/url/link/id/guid → *.xml). */
function capLinks(feedXml: string, selfUrl: string): string[] {
  const urls = new Set<string>();
  const add = (u?: string) => {
    if (u && /^https?:\/\/\S+\.xml(\?\S*)?$/i.test(u) && u !== selfUrl) urls.add(u);
  };
  for (const re of [
    /(?:href|url)="([^"]+)"/gi,
    /<link>([^<]+)<\/link>/gi,
    /<id>([^<]+)<\/id>/gi,
    /<guid[^>]*>([^<]+)<\/guid>/gi,
  ]) {
    let m: RegExpExecArray | null;
    while ((m = re.exec(feedXml))) add(m[1].trim());
  }
  return [...urls];
}

/** Turn an active, point-matched CapAlert into the route's Warn shape. */
function toWarn(a: CapAlert, source: string): Warn {
  const text = `${a.event} ${a.headline}`;
  return {
    id: a.identifier,
    severity: a.severity,
    icon: iconFor(text),
    title: a.headline || a.event,
    detail: a.areaDesc,
    source,
    kind: classifyWarnKind(text),
    area: a.areaDesc,
  };
}

/** Keep a CAP alert if it is not expired AND covers the user's point (geometry), or —
 *  when it has no geometry — its areaDesc names the user's place. */
function matches(a: CapAlert, ctx: WarnCtx, now: number): boolean {
  if (Number.isFinite(a.expires) && a.expires < now) return false;
  return hasGeometry(a.area) ? pointInArea(ctx.lat, ctx.lon, a.area) : nameMatches(a.areaDesc, ctx);
}

export interface CapFeedOpts {
  source: string;
  /** Max linked CAP docs to dereference per request (bounds fan-out + output). */
  max?: number;
  ttlMs?: number;
}

/** Resolve a CAP index feed to the warnings covering the user's point. */
export async function resolveCapFeed(
  feedUrl: string,
  ctx: WarnCtx,
  opts: CapFeedOpts,
): Promise<Warn[]> {
  if (!Number.isFinite(ctx.lat) || !Number.isFinite(ctx.lon)) return [];
  const feed = await cachedText(feedUrl, {
    signal: ctx.signal,
    ttlMs: opts.ttlMs,
    accept: "application/atom+xml, application/rss+xml, application/xml",
  });
  const now = Date.now();
  const out: Warn[] = [];
  const seen = new Set<string>();

  // Path A: alerts inlined directly in the feed.
  for (const a of parseCapAlerts(feed)) {
    if (matches(a, ctx, now) && !seen.has(a.identifier)) {
      seen.add(a.identifier);
      out.push(toWarn(a, opts.source));
    }
  }

  // Path B: dereference linked CAP documents (bounded fan-out).
  const links = capLinks(feed, feedUrl).slice(0, opts.max ?? 12);
  const docs = await Promise.all(
    links.map((u) =>
      cachedText(u, { signal: ctx.signal, ttlMs: opts.ttlMs, accept: "application/xml" }).catch(
        () => "",
      ),
    ),
  );
  for (const doc of docs) {
    for (const a of parseCapAlerts(doc)) {
      if (matches(a, ctx, now) && !seen.has(a.identifier)) {
        seen.add(a.identifier);
        out.push(toWarn(a, opts.source));
      }
    }
  }
  return finalize(out);
}
