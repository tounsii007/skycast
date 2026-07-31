// The curated source blurbs use an em-dash "X — Y" as a label/elaboration separator. Editorial
// preference is to avoid the dash entirely, so every blurb is normalized at DISPLAY time: the dash
// (and its surrounding spaces) becomes a comma. Doing it here — rather than re-editing thousands of
// source + translation entries across 33 languages — cleans the English original AND every
// localized dictionary in one place. Pure + synchronous, safe in server and client components.
export function tidyBlurb(s: string): string {
  return s
    .replace(/\s*[—–]\s*/g, ", ")
    .replace(/\s*,\s*,\s*/g, ", ")
    .replace(/\s{2,}/g, " ")
    .trim();
}
