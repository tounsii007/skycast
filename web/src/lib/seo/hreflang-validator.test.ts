import { describe, it, expect } from "vitest";
import { pathHreflang, selfHreflang, localizedHreflang, SEO_LANGS } from "./i18n-seo";
import {
  validateCluster,
  checkReciprocity,
  expectedHreflangPolicy,
  auditRoute,
  type HreflangIssue,
} from "./hreflang-validator";

const SITE = "https://weathervio.com";
const codes = (issues: HreflangIssue[]) => issues.map((i) => i.code);
const errors = (issues: HreflangIssue[]) => issues.filter((i) => i.severity === "error");

describe("validateCluster — the site's real cluster builders are clean", () => {
  it("a fully-localized city cluster (pathHreflang) has no issues", () => {
    const path = "/weather/germany/berlin";
    const cluster = pathHreflang(path, SITE);
    const issues = validateCluster(cluster, { canonical: `${SITE}${path}`, siteUrl: SITE, policy: "fully-localized" });
    expect(issues).toEqual([]);
  });

  it("an english-only leaf (selfHreflang) has no issues", () => {
    const canonical = `${SITE}/airport-weather/eddf`;
    const cluster = selfHreflang(canonical, SITE);
    expect(validateCluster(cluster, { canonical, siteUrl: SITE, policy: "english-only" })).toEqual([]);
  });

  it("a regional-localized hub (localizedHreflang, subset) has no issues", () => {
    const path = "/ski-weather";
    const hasLocale = (l: string) => ["de", "fr", "it"].includes(l);
    const cluster = localizedHreflang(path, SITE, hasLocale);
    expect(validateCluster(cluster, { canonical: `${SITE}${path}`, siteUrl: SITE, policy: "regional-localized" })).toEqual([]);
  });

  it("the /<lang>/ member of a city cluster is also self-canonical-consistent", () => {
    const path = "/weather/germany/berlin";
    const cluster = pathHreflang(path, SITE);
    // The German page's canonical is the /de/ URL, which must be inside the same cluster.
    const issues = validateCluster(cluster, { canonical: `${SITE}/de${path}`, siteUrl: SITE, policy: "fully-localized" });
    expect(issues).toEqual([]);
  });
});

describe("validateCluster — catches real misconfigurations", () => {
  const path = "/faq/germany/berlin";

  it("flags an EN-only page that wrongly used pathHreflang (extra locales)", () => {
    const cluster = pathHreflang(path, SITE); // WRONG helper for an english-only page
    const issues = validateCluster(cluster, { canonical: `${SITE}${path}`, siteUrl: SITE, policy: "english-only" });
    expect(codes(issues)).toContain("EXTRA_LOCALES_FOR_EN_ONLY");
  });

  it("flags a fully-localized page missing locales", () => {
    const cluster = localizedHreflang(path, SITE, (l) => l === "de"); // only de → incomplete
    const issues = validateCluster(cluster, { canonical: `${SITE}${path}`, siteUrl: SITE, policy: "fully-localized" });
    expect(codes(issues)).toContain("INCOMPLETE_LOCALES");
  });

  it("flags x-default ≠ en", () => {
    const cluster = { "x-default": `${SITE}/de/x`, en: `${SITE}/x` };
    const issues = validateCluster(cluster, { canonical: `${SITE}/x`, siteUrl: SITE, policy: "english-only" });
    expect(codes(issues)).toContain("X_DEFAULT_NE_EN");
  });

  it("flags relative, non-https, wrong-origin, and query-param URLs", () => {
    const rel = validateCluster({ "x-default": "/x", en: "/x" }, { canonical: "/x", siteUrl: SITE, policy: "english-only" });
    expect(codes(rel)).toContain("RELATIVE_URL");

    const http = validateCluster({ "x-default": "http://weathervio.com/x", en: "http://weathervio.com/x" }, { canonical: "http://weathervio.com/x", siteUrl: SITE, policy: "english-only" });
    expect(codes(http)).toContain("NOT_HTTPS");

    const origin = validateCluster({ "x-default": "https://evil.com/x", en: "https://evil.com/x" }, { canonical: "https://evil.com/x", siteUrl: SITE, policy: "english-only" });
    expect(codes(origin)).toContain("WRONG_ORIGIN");

    const q = validateCluster({ "x-default": `${SITE}/x?utm=1`, en: `${SITE}/x?utm=1` }, { canonical: `${SITE}/x?utm=1`, siteUrl: SITE, policy: "english-only" });
    expect(codes(q)).toContain("URL_PARAMS");
  });

  it("flags a canonical that is not advertised in its own cluster", () => {
    const cluster = pathHreflang("/weather/germany/berlin", SITE);
    const issues = validateCluster(cluster, { canonical: `${SITE}/weather/germany/munich`, siteUrl: SITE, policy: "fully-localized" });
    expect(codes(issues)).toContain("CANONICAL_NOT_IN_CLUSTER");
  });

  it("flags a noindex page that advertises localized alternates", () => {
    const cluster = pathHreflang("/aviation/germany/frankfurt", SITE);
    const issues = validateCluster(cluster, { canonical: `${SITE}/aviation/germany/frankfurt`, siteUrl: SITE, policy: "non-indexable", robotsNoindex: true });
    expect(codes(issues)).toContain("NOINDEX_IN_CLUSTER");
  });

  it("flags an indexable page with no cluster at all", () => {
    const issues = validateCluster(null, { canonical: `${SITE}/x`, siteUrl: SITE, policy: "fully-localized" });
    expect(codes(issues)).toContain("EMPTY_CLUSTER");
  });
});

describe("checkReciprocity", () => {
  it("passes for a symmetric pathHreflang cluster (every page emits the same map)", () => {
    const path = "/weather/germany/berlin";
    const cluster = pathHreflang(path, SITE);
    // Every locale page of a city emits pathHreflang(samePath) → identical map → reciprocal.
    const issues = checkReciprocity(cluster, () => pathHreflang(path, SITE));
    expect(issues).toEqual([]);
  });

  it("flags a target that does not link back", () => {
    const cluster = pathHreflang("/weather/germany/berlin", SITE);
    // Simulate the /de/ page mistakenly emitting an english-only cluster (no back-link to en… actually en present) —
    // here return a cluster that omits the source entirely.
    const issues = checkReciprocity(cluster, (url) =>
      url.includes("/de/") ? { "x-default": `${SITE}/other`, en: `${SITE}/other` } : pathHreflang("/weather/germany/berlin", SITE),
    );
    expect(codes(issues)).toContain("RECIPROCITY_MISSING");
  });

  it("flags a target that emits no cluster", () => {
    const cluster = localizedHreflang("/ski-weather", SITE, (l) => l === "de");
    const issues = checkReciprocity(cluster, (url) => (url.includes("/de/") ? null : localizedHreflang("/ski-weather", SITE, (l) => l === "de")));
    expect(codes(issues)).toContain("TARGET_MISSING_CLUSTER");
  });
});

describe("expectedHreflangPolicy — maps intent canonical policy", () => {
  it("self → fully-localized, consolidate → regional-localized, noindex → non-indexable", () => {
    expect(expectedHreflangPolicy("self")).toBe("fully-localized");
    expect(expectedHreflangPolicy("consolidate")).toBe("regional-localized");
    expect(expectedHreflangPolicy("noindex")).toBe("non-indexable");
  });
});

describe("auditRoute — end to end", () => {
  it("clean city route: 0 issues incl. reciprocity", () => {
    const path = "/weather/france/paris";
    const cluster = pathHreflang(path, SITE);
    const issues = auditRoute(
      cluster,
      { canonical: `${SITE}${path}`, siteUrl: SITE, policy: "fully-localized" },
      () => pathHreflang(path, SITE),
    );
    expect(errors(issues)).toEqual([]);
  });

  it("the site actually supports 33 SEO languages (sanity for INCOMPLETE_LOCALES)", () => {
    expect(SEO_LANGS.length).toBeGreaterThanOrEqual(30);
  });
});
