import type { Metadata } from "next";
import { RootDocument } from "@/components/shell/RootDocument";
import { NotFoundView } from "@/components/seo/NotFoundView";
import { PAGE_EN_DICT } from "@/lib/i18n-shell";
import { ROOT_METADATA } from "@/lib/seo/root-metadata";

// The 404 for URLs that match NO route at all (/nonsense, a stale deep link, a crawler
// probing paths). Those requests never enter a route group, so they have no root layout —
// which is exactly the gap `global-not-found` fills: it renders the WHOLE document itself.
//
// It exists because of the two-root-layout split (see components/shell/RootDocument). With a
// single root layout Next rendered app/not-found.tsx inside it; with two, Next would fall
// back to its built-in bare `<html><body>` shell, and NotFoundView would then throw —
// useLocale() has no LocaleProvider above it there. Rendering RootDocument gives this page
// the same Providers/AppShell as any other, so the branded 404 keeps working.
//
// This file BYPASSES normal rendering, so it has to bring its own global styles and fonts —
// RootDocument imports both, which is the other reason to render it here rather than
// hand-rolling a second document. Requires experimental.globalNotFound in next.config.ts.
//
// No `robots` override: Next injects <meta name="robots" content="noindex"> automatically on
// anything returning 404, and a second one would only be a contradictory duplicate.
export const metadata: Metadata = {
  // metadataBase has to be repeated here. "Bypasses normal rendering" includes the root
  // layouts, so this route inherits NOTHING from ROOT_METADATA — and without it Next resolves
  // the inherited OG/Twitter image URLs against http://localhost:3000 and warns once per build
  // worker. Taken from ROOT_METADATA rather than rebuilt so the origin cannot drift.
  metadataBase: ROOT_METADATA.metadataBase,
  title: "Page not found — Weathervio",
};

export default function GlobalNotFound() {
  // English shell: an unmatched URL has no route segment to read a language from. The client
  // NotFoundView still localizes itself to the visitor's app language after mount.
  return (
    <RootDocument lang="en" dir="ltr" dict={PAGE_EN_DICT}>
      <NotFoundView />
    </RootDocument>
  );
}
