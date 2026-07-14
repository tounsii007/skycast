import { ImageResponse } from "next/og";
export const dynamic = "force-dynamic"; // on-demand: satori-Bildgenerierung nicht beim Build prerendern
import { brandIconElement } from "@/lib/seo/brand-icon";

// Raster 512×512 PWA icon (manifest `icons`) — install splash / high-DPI launchers.
export const contentType = "image/png";

export function GET(): ImageResponse {
  return new ImageResponse(brandIconElement(512), {
    width: 512,
    height: 512,
    headers: { "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
