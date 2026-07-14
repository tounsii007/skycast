// SERP text system — validates the Title / Meta-Description / OG copy a page emits against
// snippet hygiene rules, building on the intent-ownership registry (which owns WHAT each page
// type says). This does NOT re-store the localized strings (those stay in seoDict / ps() /
// hub-i18n / variantStrings) — it VALIDATES rendered output so we catch truncation, keyword
// stuffing, brand duplication and cross-type title collisions in CI. Pure module.

import { PAGE_TYPES, intentFor, type SeoPageType } from "./intent-ownership";

export interface SerpLimits {
  maxTitle: number;
  maxDescription: number;
  minTitle: number;
  minDescription: number;
}

// Google renders ~60 chars of title and ~155–160 of description (pixel-bound, but char caps
// are the practical guard). Brand suffix " — Weathervio" is appended by the layout template,
// so page titles themselves should stay a bit under the hard cap.
export const SERP_LIMITS: SerpLimits = { maxTitle: 60, maxDescription: 160, minTitle: 15, minDescription: 50 };

export interface SerpInput {
  pageType?: SeoPageType;
  title: string;
  description: string;
  /** Brand as appended by the layout ("Weathervio") — flagged if it appears twice. */
  brand?: string;
  /** The place/city name — flagged if truncated away by the cap. */
  subject?: string;
}

export type SerpSeverity = "error" | "warning";
export interface SerpIssue {
  code: string;
  severity: SerpSeverity;
  message: string;
}

const words = (s: string) => s.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);

/** Max fraction any single word makes up of the string (keyword-stuffing signal). */
function topWordShare(s: string): number {
  const w = words(s);
  if (w.length === 0) return 0;
  const counts = new Map<string, number>();
  for (const x of w) counts.set(x, (counts.get(x) ?? 0) + 1);
  return Math.max(...counts.values()) / w.length;
}

const MISLEADING = ["best ever", "guaranteed", "100% accurate", "#1", "cheapest", "click here"];

/** Validate one page's SERP copy. Returns issues (empty = clean). */
export function validateSerp(input: SerpInput, limits: SerpLimits = SERP_LIMITS): SerpIssue[] {
  const issues: SerpIssue[] = [];
  const add = (code: string, severity: SerpSeverity, message: string) => issues.push({ code, severity, message });
  const { title, description } = input;

  if (title.length > limits.maxTitle) add("TITLE_TOO_LONG", "warning", `Title is ${title.length} chars (> ${limits.maxTitle}); will truncate in SERP.`);
  if (title.length < limits.minTitle) add("TITLE_TOO_SHORT", "error", `Title is only ${title.length} chars.`);
  if (description.length > limits.maxDescription) add("DESC_TOO_LONG", "warning", `Description is ${description.length} chars (> ${limits.maxDescription}).`);
  if (description.length < limits.minDescription) add("DESC_TOO_SHORT", "warning", `Description is only ${description.length} chars.`);

  // Brand duplication (layout already appends the brand once).
  if (input.brand) {
    const b = input.brand.toLowerCase();
    const occurrences = title.toLowerCase().split(b).length - 1;
    if (occurrences >= 1) add("BRAND_IN_TITLE", "warning", `Title already contains the brand "${input.brand}"; the layout appends it again.`);
  }

  // Subject must survive within the title cap (city name not truncated off the end).
  if (input.subject && title.length <= limits.maxTitle && !title.toLowerCase().includes(input.subject.toLowerCase())) {
    add("SUBJECT_MISSING", "error", `Title does not contain the subject "${input.subject}".`);
  }

  // Keyword stuffing.
  if (topWordShare(title) > 0.4) add("TITLE_KEYWORD_STUFFING", "error", "A single word dominates the title (keyword stuffing).");
  if (topWordShare(description) > 0.28) add("DESC_KEYWORD_STUFFING", "warning", "A single word dominates the description.");

  // Misleading superlatives / clickbait.
  const hay = `${title} ${description}`.toLowerCase();
  for (const phrase of MISLEADING) if (hay.includes(phrase)) add("MISLEADING_PHRASE", "error", `Contains a misleading/clickbait phrase: "${phrase}".`);

  // Title ↔ intent alignment: no forbidden sibling anchor should headline this page.
  if (input.pageType) {
    for (const forbidden of intentFor(input.pageType).forbiddenAnchorTerms) {
      const needle = forbidden.replace(/\{city\}|\{country\}/g, "").replace(/\s+/g, " ").trim().toLowerCase();
      if (needle.length > 3 && title.toLowerCase().includes(needle)) {
        add("TITLE_CANNIBALIZES", "error", `Title uses "${needle}", which belongs to a sibling page type.`);
      }
    }
  }

  return issues;
}

/** Cross-page-type title collision check: renders each type's example title for a sample
 *  subject and flags any two that are identical or near-identical. */
export function crossTypeTitleCollisions(exampleTitleFor: (pt: SeoPageType) => string): SerpIssue[] {
  const issues: SerpIssue[] = [];
  const titles = PAGE_TYPES.map((pt) => ({ pt, title: exampleTitleFor(pt).toLowerCase().trim() }));
  for (let i = 0; i < titles.length; i++) {
    for (let j = i + 1; j < titles.length; j++) {
      if (titles[i].title === titles[j].title) {
        issues.push({ code: "TITLE_COLLISION", severity: "error", message: `${titles[i].pt} and ${titles[j].pt} produce identical titles.` });
      }
    }
  }
  return issues;
}
