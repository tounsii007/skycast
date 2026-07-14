import { ImageResponse } from "next/og";
export const dynamic = "force-dynamic"; // on-demand: satori-Bildgenerierung nicht beim Build prerendern
import { brandIconElement } from "@/lib/seo/brand-icon";

// Apple touch icon (Add-to-Home-Screen on iOS). iOS needs an opaque raster PNG; the
// Weathervio scene is shared with the raster manifest icons via brandIconElement so
// all three (apple 180, PWA 192/512) stay pixel-identical.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(brandIconElement(180), size);
}
