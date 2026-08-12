import { describe, it, expect } from "vitest";
import { auditLdBlock, auditLdBlocks, supportLevelOf } from "./structured-data-audit";

const codes = (i: ReturnType<typeof auditLdBlock>) => i.map((x) => x.code);

const cleanFaq = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [{ "@type": "Question", name: "Q?", acceptedAnswer: { "@type": "Answer", text: "A." } }],
};
const cleanBreadcrumb = {
  "@type": "BreadcrumbList",
  itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: "https://weathervio.com/" }],
};

describe("auditLdBlock — clean blocks pass", () => {
  it("a well-formed FAQPage + BreadcrumbList have no issues", () => {
    expect(auditLdBlock(cleanFaq)).toEqual([]);
    expect(auditLdBlock(cleanBreadcrumb)).toEqual([]);
  });
});

describe("auditLdBlock — catches malformed / over-claimed blocks", () => {
  it("flags a missing @type", () => {
    expect(codes(auditLdBlock({ name: "x" }))).toContain("MISSING_TYPE");
  });
  it("flags a missing required property", () => {
    expect(codes(auditLdBlock({ "@type": "FAQPage" }))).toContain("MISSING_REQUIRED");
  });
  it("flags an undefined value anywhere in the tree", () => {
    expect(codes(auditLdBlock({ "@type": "WebPage", name: "x", primaryImageOfPage: { "@type": "ImageObject", url: undefined } }))).toContain("UNDEFINED_VALUE");
  });
  it("flags an empty URL", () => {
    expect(codes(auditLdBlock({ "@type": "ImageObject", url: "" }))).toContain("EMPTY_URL");
  });
  it("flags a relative URL as a warning", () => {
    expect(codes(auditLdBlock({ "@type": "ImageObject", url: "/og/x.png" }))).toContain("RELATIVE_LD_URL");
  });
  it("flags fabricated E-E-A-T (ratings/reviews we don't collect)", () => {
    expect(codes(auditLdBlock({ "@type": "WebApplication", name: "x", aggregateRating: { ratingValue: 5 } }))).toContain("FABRICATED_EEAT");
  });
  it("flags a non-last breadcrumb crumb missing `item` (GSC 'Field item is missing')", () => {
    // The exact fuji-rock-festival shape: a first "Home" crumb with no item.
    const bc = {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home" },
        { "@type": "ListItem", position: 2, name: "Japan", item: "https://weathervio.com/country/japan" },
        { "@type": "ListItem", position: 3, name: "Fuji Rock Festival 2027 weather", item: "https://weathervio.com/event-weather/fuji-rock-festival" },
      ],
    };
    expect(codes(auditLdBlock(bc))).toContain("BREADCRUMB_MISSING_ITEM");
  });
  it("does NOT flag the LAST breadcrumb crumb having no `item` (valid per Google)", () => {
    const bc = {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://weathervio.com/" },
        { "@type": "ListItem", position: 2, name: "Current page" },
      ],
    };
    expect(codes(auditLdBlock(bc))).not.toContain("BREADCRUMB_MISSING_ITEM");
  });
});

describe("auditLdBlocks + supportLevelOf", () => {
  it("audits a whole graph and concatenates issues", () => {
    const issues = auditLdBlocks([cleanFaq, { "@type": "ImageObject", url: "" }]);
    expect(codes(issues)).toContain("EMPTY_URL");
  });
  it("classifies @types by Google support level", () => {
    expect(supportLevelOf("FAQPage")).toBe("google-rich-result");
    expect(supportLevelOf("City")).toBe("semantic-only");
    expect(supportLevelOf("WebApplication")).toBe("conditional");
    expect(supportLevelOf("SomethingUnknown")).toBe("semantic-only");
  });
});
