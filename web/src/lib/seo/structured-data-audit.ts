// Structured-data (JSON-LD) audit. The site emits many schema.org objects (jsonld.ts); this
// classifies each @type by how much Google actually does with it, and validates that a block
// is well-formed (no undefined/empty values, no fabricated fields, required props present,
// URLs absolute). Runs in CI over the real builders' output so a malformed or over-claimed
// block is caught before it ships. Pure module.

export type SupportLevel = "google-rich-result" | "semantic-only" | "conditional";

/** How much Google typically does with each @type (guides where we invest + what we expect). */
export const SUPPORT_LEVEL: Record<string, SupportLevel> = {
  FAQPage: "google-rich-result",
  BreadcrumbList: "google-rich-result",
  Dataset: "google-rich-result",
  Event: "google-rich-result",
  Festival: "google-rich-result",
  Organization: "google-rich-result",
  WebSite: "google-rich-result", // sitelinks search box
  WebApplication: "conditional",
  SpeakableSpecification: "conditional",
  City: "semantic-only",
  Place: "semantic-only",
  Country: "semantic-only",
  Airport: "semantic-only",
  WebPage: "semantic-only",
  CollectionPage: "semantic-only",
  ItemList: "conditional",
  ImageObject: "semantic-only",
};

export type LdSeverity = "error" | "warning";
export interface LdIssue {
  code: string;
  severity: LdSeverity;
  message: string;
  path?: string;
}

const isAbsUrl = (v: unknown) => typeof v === "string" && /^https?:\/\//i.test(v);

// Minimum required properties per @type (subset — the ones whose absence breaks the result).
const REQUIRED: Record<string, string[]> = {
  FAQPage: ["mainEntity"],
  BreadcrumbList: ["itemListElement"],
  Dataset: ["name", "description"],
  Event: ["name", "startDate"],
  Festival: ["name", "startDate"],
  ImageObject: ["url"],
  WebApplication: ["name"],
  ItemList: ["itemListElement"],
};

/** Recursively assert there are no `undefined` values and no empty-string URLs. */
function deepCheck(obj: unknown, add: (code: string, sev: LdSeverity, msg: string, path?: string) => void, path = "$") {
  if (obj === undefined) return add("UNDEFINED_VALUE", "error", `undefined value at ${path}`, path);
  if (obj === null || typeof obj !== "object") return;
  if (Array.isArray(obj)) {
    obj.forEach((v, i) => deepCheck(v, add, `${path}[${i}]`));
    return;
  }
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    const p = `${path}.${k}`;
    if (v === undefined) add("UNDEFINED_VALUE", "error", `undefined value at ${p}`, p);
    if ((k === "url" || k === "image" || k === "logo" || k === "contentUrl") && typeof v === "string" && v.trim() === "")
      add("EMPTY_URL", "error", `empty URL at ${p}`, p);
    if ((k === "url" || k === "contentUrl") && typeof v === "string" && v.trim() !== "" && !isAbsUrl(v))
      add("RELATIVE_LD_URL", "warning", `non-absolute URL at ${p}: "${v}"`, p);
    deepCheck(v, add, p);
  }
}

// Fields that would fabricate E-E-A-T if present without being real.
const FABRICATION_KEYS = ["aggregateRating", "review", "ratingValue", "reviewCount"];

/** Audit one JSON-LD block. Returns issues (empty = clean). */
export function auditLdBlock(block: unknown): LdIssue[] {
  const issues: LdIssue[] = [];
  const add = (code: string, severity: LdSeverity, message: string, path?: string) => issues.push({ code, severity, message, path });

  if (!block || typeof block !== "object") {
    add("NOT_AN_OBJECT", "error", "JSON-LD block is not an object.");
    return issues;
  }
  const o = block as Record<string, unknown>;
  const type = (o["@type"] as string) ?? "";
  if (!type) add("MISSING_TYPE", "error", "JSON-LD block has no @type.");

  // Required props for known types.
  for (const req of REQUIRED[type] ?? []) {
    if (o[req] == null) add("MISSING_REQUIRED", "error", `${type} is missing required property "${req}".`, `$.${req}`);
  }

  // BreadcrumbList: Google requires `item` on every ListItem except the last. A missing
  // `item` on a non-last crumb triggers GSC's "Field 'item' is missing (in 'itemListElement')".
  if (type === "BreadcrumbList" && Array.isArray(o.itemListElement)) {
    const els = o.itemListElement as Array<Record<string, unknown>>;
    els.forEach((el, i) => {
      const isLast = i === els.length - 1;
      const item = el?.item;
      const hasItem = typeof item === "string" ? item.trim() !== "" : item != null;
      if (!isLast && !hasItem)
        add("BREADCRUMB_MISSING_ITEM", "error", `BreadcrumbList crumb ${i + 1} (non-last) is missing "item".`, `$.itemListElement[${i}].item`);
    });
  }

  // No undefined / empty / relative URLs anywhere.
  deepCheck(o, add);

  // No fabricated ratings/reviews (we don't collect them).
  for (const k of FABRICATION_KEYS) if (k in o) add("FABRICATED_EEAT", "error", `Contains "${k}" — fabricated E-E-A-T signal.`, `$.${k}`);

  // JSON-serializable (no functions / circular).
  try {
    JSON.stringify(o);
  } catch {
    add("NOT_SERIALIZABLE", "error", "JSON-LD block is not JSON-serializable.");
  }

  return issues;
}

/** Audit a list of blocks (a page's full JSON-LD graph). */
export function auditLdBlocks(blocks: unknown[]): LdIssue[] {
  return blocks.flatMap((b) => auditLdBlock(b));
}

/** The support level for a @type (defaults to semantic-only for unknown types). */
export function supportLevelOf(type: string): SupportLevel {
  return SUPPORT_LEVEL[type] ?? "semantic-only";
}
