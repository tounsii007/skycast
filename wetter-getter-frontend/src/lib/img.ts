// Cap a Wikimedia Commons image to a thumbnail width so the hero LCP payload stays small
// WITHOUT depending on the Next image optimizer. Wikimedia heroes are served `unoptimized`
// (the optimizer would fetch full-res cross-origin and can hit Wikimedia rate limits — see
// the image-perf notes), so instead we request a width-capped THUMBNAIL directly from
// Wikimedia (deterministic /thumb/ URL). Non-Wikimedia or unknown-shape URLs are returned
// untouched, so it is always safe to wrap any hero `src` in this.
export function capWikimediaWidth(url: string, px = 1280): string {
  if (!url || !url.includes("upload.wikimedia.org/wikipedia/commons/")) return url;
  // Already a thumbnail (…/thumb/x/yy/Name.ext/NNNpx-Name.ext[.png]) → renormalize the width.
  const thumb = url.match(/^(.*\/commons\/thumb\/.+?\/)(\d+)px-(.+)$/);
  if (thumb) return `${thumb[1]}${px}px-${thumb[3]}`;
  // Full-res raster file (…/commons/x/yy/Name.jpg) → build the thumbnail URL. Only raster
  // extensions (an SVG thumb needs a trailing .png and is excluded by the photo guard anyway).
  const full = url.match(
    /^(https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/)([0-9a-fA-F]\/[0-9a-fA-F]{2})\/([^/?#]+\.(?:jpe?g|png|webp|gif))$/i,
  );
  if (full) return `${full[1]}thumb/${full[2]}/${full[3]}/${px}px-${full[3]}`;
  return url; // unknown shape → leave untouched (safe)
}
