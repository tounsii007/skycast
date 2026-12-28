// Single source of truth for the app version, imported by both server code
// (root layout meta tag, API route headers) and client code (sidebar footer).
// Keep it in sync with package.json's "version".
//
// CONVENTION: bump APP_VERSION (and package.json) on EVERY change. NO version part
// may exceed 99 — when the patch would hit 100 it rolls into the minor (…1.0.99 →
// 1.1.0), and a full minor rolls into the major. Patch for fixes/copy, minor for
// features, major for breaking redesigns.
export const APP_VERSION = "1.41.91";

/** Short display form, e.g. "v0.3.0". */
export const APP_VERSION_LABEL = `v${APP_VERSION}`;
