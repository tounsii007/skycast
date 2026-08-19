// ROOT LAYOUT #1 — the un-prefixed English tree (the x-default SEO surface: /weather/…,
// /country/…, every app view, and the homepage).
//
// `(en)` is a ROUTE GROUP: it does not appear in any URL, so no route moved when this split
// was introduced. Its only job is to give this tree a root layout of its own, separate from
// the localized tree's (app/(intl)/[lang]/layout.tsx), so each can server-render the CORRECT
// `<html lang>`. See components/shell/RootDocument for the full rationale (and for what this
// replaced at the nginx edge).
import type { Metadata, Viewport } from "next";
import { RootDocument } from "@/components/shell/RootDocument";
import { ROOT_METADATA, ROOT_VIEWPORT } from "@/lib/seo/root-metadata";
import { PAGE_EN_DICT } from "@/lib/i18n-shell";

// Re-exported from lib/seo/root-metadata so both roots stay identical — see that file.
export const metadata: Metadata = ROOT_METADATA;
export const viewport: Viewport = ROOT_VIEWPORT;

export default function EnglishRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Static "en"/"ltr": this tree IS the English x-default. Nothing to resolve, so the whole
  // subtree stays statically renderable.
  return (
    <RootDocument lang="en" dir="ltr" dict={PAGE_EN_DICT}>
      {children}
    </RootDocument>
  );
}
