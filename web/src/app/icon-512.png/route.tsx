import { ImageResponse } from "next/og";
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
