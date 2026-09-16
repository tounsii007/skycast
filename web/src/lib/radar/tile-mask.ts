// DWD and FMI paint a translucent grey "no coverage" mask outside their radar range. Over a city
// map that reads as fog over half of Europe, so the tile proxy turns exactly that colour transparent
// (the radar's own classes never use it — checked against both legends). Server only.
export function clearMaskPixels(rgba: Uint8Array | Buffer, mask: readonly [number, number, number, number]): number {
  let cleared = 0;
  for (let i = 0; i + 3 < rgba.length; i += 4) {
    if (rgba[i + 3] === mask[3] && rgba[i] === mask[0] && rgba[i + 1] === mask[1] && rgba[i + 2] === mask[2]) {
      rgba[i] = 0;
      rgba[i + 1] = 0;
      rgba[i + 2] = 0;
      rgba[i + 3] = 0;
      cleared++;
    }
  }
  return cleared;
}

/** Decode a PNG tile, clear the mask colour, re-encode. Returns the input untouched when there is
 *  nothing to clear (most tiles inside coverage) so we don't pay a re-encode. */
export async function stripCoverageMask(png: Buffer, mask: readonly [number, number, number, number]): Promise<Buffer> {
  const sharp = (await import("sharp")).default;
  const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  if (info.channels !== 4) return png;
  if (clearMaskPixels(data, mask) === 0) return png;
  return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png({ compressionLevel: 9, palette: false }).toBuffer();
}
