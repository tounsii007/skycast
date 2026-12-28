import data from "./review-copy-data.json";

/** Small shared dictionary for product states, usable in server and client views. */
export type ReviewCopy = typeof data.en;
export const REVIEW_LOCALES = Object.keys(data);
export function reviewCopy(lang: string): ReviewCopy {
  const code = lang.toLowerCase().split(/[-_]/)[0];
  return data[code as keyof typeof data] ?? data.en;
}
