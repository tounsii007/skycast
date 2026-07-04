import { brandSvg } from "@/lib/brand-svg";

// Favicon (/icon.svg) — served from the shared brand artwork so the tab icon, the PWA
// icons and the in-app logo can never drift apart. Scalable (viewBox only).
export const runtime = "edge";

export function GET() {
  return new Response(brandSvg(), {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
