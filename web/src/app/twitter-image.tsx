// Twitter shares the same branded 1200×630 card as Open Graph. Re-exporting the
// default render fn plus its metadata (alt/size/contentType) keeps a single
// source of truth — Next wires the twitter:image meta tags from this file.
export { default, alt, size, contentType } from "./opengraph-image";
