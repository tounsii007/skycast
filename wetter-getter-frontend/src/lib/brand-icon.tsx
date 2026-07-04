import { ImageResponse } from "next/og";
import { brandSvg } from "./brand-svg";

// Brand app icon rendered as PNG at any size (manifest 192/512, apple-touch 180). The
// artwork is the shared tropical-beach SVG (see brand-svg.ts); Satori rasterizes it via
// an <img> data-URI so gradients + clipPath render identically to the favicon. Full-bleed
// rounded tile — the maskable-safe zone keeps the palm/sun centred for "any maskable".
export function brandIcon(size: number): ImageResponse {
  const uri = `data:image/svg+xml;utf8,${encodeURIComponent(brandSvg(size))}`;
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img width={size} height={size} src={uri} alt="" />
      </div>
    ),
    { width: size, height: size }
  );
}
