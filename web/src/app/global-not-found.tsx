import type { Metadata } from "next";
import { GlobalNotFoundDocument } from "@/components/seo/GlobalNotFoundDocument";
import { SITE_URL } from "@/lib/site";
import { APP_VERSION } from "@/lib/version";

// A routing-level 404 bypasses the normal layouts. Its document owns its styles
// and has no dependency on weather, application providers or navigation context.
// Next automatically supplies noindex for the 404 response.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "404 · Weathervio",
  other: { version: APP_VERSION },
};

export default function GlobalNotFound() {
  // A complete static fallback is localized progressively without hiding its links.
  return <GlobalNotFoundDocument />;
}
