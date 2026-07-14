// <NoSnippet> — a tiny, intentional wrapper that marks content Google may NOT use as a
// search snippet (data-nosnippet). Centralizing it keeps the attribute from being sprinkled
// ad-hoc: use it ONLY for chrome that shouldn't headline a result — consent/cookie notices,
// ad + upgrade prompts, login/location nudges, repeated status lines, footer boilerplate.
// NEVER wrap the main forecast, insights, data provenance, or key FAQ answers in it.
import type { ReactNode } from "react";

export function NoSnippet({ children, as: As = "div", className }: { children: ReactNode; as?: "div" | "span" | "p" | "aside"; className?: string }) {
  return (
    <As data-nosnippet className={className}>
      {children}
    </As>
  );
}
