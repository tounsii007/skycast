// CAP 1.2 (OASIS Common Alerting Protocol) parser — the universal shape behind
// DWD, ECCC, MetService and the WMO Alert Hub. Regex-based (no XML dep), matching
// the existing /api/warnings Meteoalarm parser's style, and namespace-agnostic so
// it reads both bare (<event>) and prefixed (<cap:event>) documents.
//
// A CAP <alert> carries one or more <info> blocks (typically one per language);
// each <info> carries one or more <area> blocks with geometry. We pick the English
// <info> when present (our titles classify off English event text), and collect the
// geometry from its <area> blocks for point-in-area matching.
import type { CapArea } from "./match";
import { parseCircle, parsePolygon } from "./match";
import type { Severity } from "../alerts";

export interface CapAlert {
  identifier: string;
  /** CAP <event> free text (English when an en info block exists). */
  event: string;
  /** CAP severity word, lower-cased: extreme | severe | moderate | minor | unknown. */
  severityRaw: string;
  /** Mapped app tier (Extreme/Severe→warning, Moderate→watch, else advisory). */
  severity: Severity;
  headline: string;
  /** Joined areaDesc of all <area> blocks. */
  areaDesc: string;
  onset: number; // epoch ms, NaN when absent
  expires: number; // epoch ms, NaN when absent
  /** Combined geometry of every <area> in the chosen <info> block. */
  area: CapArea;
  /** xml:lang of the chosen info block (e.g. "en", "en-CA", "de"). */
  lang: string;
}

/** Build a namespace-agnostic matcher for `<tag>…</tag>` (optionally `cap:`). */
const tagRe = (tag: string, flags = "i") =>
  new RegExp(`<(?:[a-z0-9]+:)?${tag}[^>]*>([\\s\\S]*?)</(?:[a-z0-9]+:)?${tag}>`, flags);

/** First captured group of `tag` in `xml`, trimmed; "" when absent. */
function one(xml: string, tag: string): string {
  const m = xml.match(tagRe(tag));
  return m ? decode(m[1].trim()) : "";
}

/** All captured bodies of `tag` in `xml`. */
function many(xml: string, tag: string): string[] {
  const out: string[] = [];
  const re = tagRe(tag, "gi");
  let m: RegExpExecArray | null;
  while ((m = re.exec(xml))) out.push(m[1].trim());
  return out;
}

/** Minimal XML entity decode for the text fields we surface. */
function decode(s: string): string {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

export function severityTier(raw: string): Severity {
  const t = raw.toLowerCase();
  if (t === "extreme" || t === "severe") return "warning";
  if (t === "moderate") return "watch";
  return "advisory";
}

/** Language of an <info> block, lower-cased ("" when absent). CAP 1.2 carries it as
 *  a <language> CHILD element (e.g. <language>en-US</language>); some feeds instead
 *  put xml:lang on the <info> open tag, so fall back to that. */
function infoLang(infoBlock: string, fullDoc: string): string {
  const el = one(infoBlock, "language");
  if (el) return el.toLowerCase();
  // Fallback: xml:lang on the matching open tag (located in the full doc, since the
  // captured body excludes the opening tag's attributes).
  const head = fullDoc.slice(0, fullDoc.indexOf(infoBlock));
  const open = head.lastIndexOf("<");
  const tag = fullDoc.slice(open, fullDoc.indexOf(">", open) + 1);
  const m = tag.match(/xml:lang="([^"]+)"/i);
  return m ? m[1].toLowerCase() : "";
}

/** Parse the <area> blocks of an info block into combined CAP geometry + areaDesc. */
function parseAreas(infoBlock: string): { area: CapArea; areaDesc: string } {
  const polygons: CapArea["polygons"] = [];
  const circles: CapArea["circles"] = [];
  const descs: string[] = [];
  for (const areaBlock of many(infoBlock, "area")) {
    const d = one(areaBlock, "areaDesc");
    if (d) descs.push(d);
    for (const p of many(areaBlock, "polygon")) {
      const ring = parsePolygon(p);
      if (ring.length >= 3) polygons.push(ring);
    }
    for (const c of many(areaBlock, "circle")) {
      const circle = parseCircle(c);
      if (circle) circles.push(circle);
    }
  }
  return { area: { polygons, circles }, areaDesc: descs.join("; ") };
}

/** Choose the info block to surface: the English one if present, else the first. */
function pickInfo(doc: string): { block: string; lang: string } | null {
  const blocks = many(doc, "info");
  if (blocks.length === 0) return null;
  for (const b of blocks) {
    const lang = infoLang(b, doc);
    if (lang.startsWith("en")) return { block: b, lang };
  }
  return { block: blocks[0], lang: infoLang(blocks[0], doc) };
}

/** Parse one CAP <alert> document (its identifier shared by all its info blocks). */
function parseOneAlert(doc: string): CapAlert | null {
  const picked = pickInfo(doc);
  if (!picked) return null;
  const info = picked.block;
  const event = one(info, "event");
  const severityRaw = one(info, "severity").toLowerCase();
  const { area, areaDesc } = parseAreas(info);
  return {
    identifier: one(doc, "identifier") || one(info, "headline") || event,
    event,
    severityRaw,
    severity: severityTier(severityRaw),
    headline: one(info, "headline"),
    areaDesc,
    onset: Date.parse(one(info, "onset") || one(info, "effective")),
    expires: Date.parse(one(info, "expires")),
    area,
    lang: picked.lang,
  };
}

/** Parse a CAP document or a feed of concatenated CAP <alert> blocks. Returns one
 *  CapAlert per <alert>; a document with no <alert> wrapper is parsed as a single
 *  alert (some sources serve a bare <info> set). Never throws — malformed input → []. */
export function parseCapAlerts(xml: string): CapAlert[] {
  try {
    const blocks = many(xml, "alert");
    const docs = blocks.length > 0 ? blocks.map((b) => `<alert>${b}</alert>`) : [xml];
    const out: CapAlert[] = [];
    for (const d of docs) {
      const a = parseOneAlert(d);
      if (a && a.event) out.push(a);
    }
    return out;
  } catch {
    return [];
  }
}
