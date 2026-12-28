/**
 * Guards for the Ahrefs Web Analytics tag.
 *
 * All three failures this file pins are SILENT: the page renders, nothing throws, no error
 * appears anywhere — and Ahrefs simply never receives a page view.
 *
 *  1. The tag has to be in the SERVED HTML with `src` and `data-key`. Ahrefs' "Installation
 *     überprüfen" fetches the page and looks for it; a tag that only exists after hydration
 *     reports as not installed (which is exactly what next/script does in the App Router —
 *     see the note in AhrefsAnalytics.tsx and in components/ads/AdSenseScript).
 *  2. The origin has to be in BOTH CSP directives. script-src alone is the half-failure that
 *     looks best and is worst: the loader runs, the install verifies, and every beacon is
 *     refused by connect-src.
 *  3. It has to be MOUNTED. The component can be perfect and still ship on zero pages.
 */
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { AhrefsAnalytics } from "./AhrefsAnalytics";
import { AHREFS_ANALYTICS_KEY, AHREFS_ANALYTICS_ORIGIN, AHREFS_ANALYTICS_SRC } from "@/lib/ahrefs-analytics";
import nextConfig from "../../../next.config";

const html = () => renderToStaticMarkup(<AhrefsAnalytics />);

describe("Ahrefs Web Analytics tag", () => {
  it("renders a plain async <script> the vendor's install check can read in the HTML", () => {
    const out = html();
    expect(out).toContain(`src="${AHREFS_ANALYTICS_SRC}"`);
    expect(out, "async keeps it off the critical path — and is what makes React hoist it into <head>")
      .toMatch(/<script[^>]*\basync\b/);
    expect(out, "no data-key means the page views land in no project at all")
      .toContain(`data-key="${AHREFS_ANALYTICS_KEY}"`);
  });

  it("carries a non-empty key", () => {
    // Not a format assertion — Ahrefs does not document one — just the empty/whitespace case,
    // which would render `data-key=""` and silently drop every page view.
    expect(AHREFS_ANALYTICS_KEY.trim()).not.toBe("");
  });

  it("warms the origin it talks to", () => {
    expect(html()).toContain(`href="${AHREFS_ANALYTICS_ORIGIN}"`);
  });
});

describe("Ahrefs Web Analytics: the CSP permits it", () => {
  /** The Content-Security-Policy the app actually sends, from next.config.ts itself. */
  const csp = async (): Promise<string> => {
    const rules = await nextConfig.headers!();
    const global = rules.find((r) => r.source === "/:path((?!embed/).*)"); // every route except the framable widget
    expect(global, "no global header rule in next.config.ts").toBeTruthy();
    const header = global!.headers.find((h) => h.key === "Content-Security-Policy");
    expect(header, "no CSP header").toBeTruthy();
    return header!.value;
  };

  /** The sources listed for one directive of a CSP string. */
  const directive = (policy: string, name: string): string[] => {
    const part = policy.split(";").map((s) => s.trim()).find((s) => s.startsWith(`${name} `));
    expect(part, `no ${name} directive`).toBeTruthy();
    return part!.split(/\s+/).slice(1);
  };

  it("allows the loader (script-src)", async () => {
    expect(directive(await csp(), "script-src")).toContain(AHREFS_ANALYTICS_ORIGIN);
  });

  it("allows the page-view beacon (connect-src)", async () => {
    // The half that is easy to forget and impossible to notice: without it the tag loads and
    // reports as installed, and every measurement it tries to send is blocked.
    expect(directive(await csp(), "connect-src")).toContain(AHREFS_ANALYTICS_ORIGIN);
  });

  it("blocks inline event-handler attributes as a defense-in-depth CSP rule", async () => {
    expect(directive(await csp(), "script-src-attr")).toEqual(["'none'"]);
  });
});

describe("Ahrefs Web Analytics: it is actually mounted", () => {
  it("RootDocument renders it, so it ships on both root layouts", () => {
    // Source-text guard rather than a render: RootDocument pulls in the whole client shell.
    // What matters here is only that the element is in the one document both trees render.
    const src = readFileSync(join(__dirname, "RootDocument.tsx"), "utf8");
    expect(src).toContain("<AhrefsAnalytics />");
    expect(src).toMatch(/import \{ AhrefsAnalytics \} from/);
  });
});
