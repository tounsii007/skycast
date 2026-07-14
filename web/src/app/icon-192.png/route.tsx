import { ImageResponse } from "next/og";
export const dynamic = "force-dynamic"; // on-demand: satori-Bildgenerierung nicht beim Build prerendern
import { brandIconElement } from "@/lib/seo/brand-icon";

// Raster 192×192 PWA icon (manifest `icons`). Older Android launchers and Windows
// prefer a real PNG over the SVG; served from a route handler (not the `app/icon`
// file convention, which is already the SVG). Long-cached — the mark is static.
export const contentType = "image/png";

export function GET(): ImageResponse {
  return new ImageResponse(brandIconElement(192), {
    width: 192,
    height: 192,
    headers: { "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
