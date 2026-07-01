import { renderAppShot } from "@/lib/seo/og-appshot";

// Branded PWA install-promo screenshots for the web manifest.
//   /og/shot?f=wide   → 1280×720 (form_factor "wide")
//   /og/shot          → 720×1280 (form_factor "narrow", default)
export function GET(req: Request): Response {
  const wide = new URL(req.url).searchParams.get("f") === "wide";
  return renderAppShot(wide);
}
