// Single source of truth for the app version, imported by both server code
// (root layout meta tag, API route headers) and client code (sidebar footer).
// Keep it in sync with package.json's "version".
//
// CONVENTION: bump APP_VERSION (and package.json) on EVERY change — patch for
// fixes/copy, minor for features, major for breaking redesigns.
export const APP_VERSION = "0.9.144";

/** Short display form, e.g. "v0.3.0". */
export const APP_VERSION_LABEL = `v${APP_VERSION}`;
