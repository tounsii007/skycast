/**
 * Ahrefs Web Analytics — the SINGLE source of truth for the site key and the origin.
 *
 * Pure module (no React, no "use client") so both the server component that emits the tag
 * and any future client code can read it. Mirrors lib/ads/adConfig.ts, deliberately: the two
 * are the same kind of thing (a third-party measurement tag identified by a public key), and
 * the reasoning below is the reasoning that file already settled for the AdSense publisher id.
 *
 * WHY THE KEY CARRIES A REAL DEFAULT INSTEAD OF BEING ENV-ONLY.
 *  1. It is not a secret. It ships in the HTML of every page as `data-key`, which is the whole
 *     point of it — it tells Ahrefs which project a page view belongs to. Treating it as a
 *     credential would buy nothing and cost a deployment step.
 *  2. NEXT_PUBLIC_* is inlined at BUILD time (the image is built from docker-compose build args,
 *     see Dockerfile). An env var missing from the builder's shell is gone for the life of the
 *     image, and the failure is SILENT: no tag in the HTML, no data in Ahrefs, and nothing
 *     anywhere saying why. That exact failure mode is documented in adConfig for the publisher id.
 *  3. The env var still wins when set, so a fork, a staging property or a second Ahrefs project
 *     can override it without touching code.
 *
 * NO CONSENT GATE, and that is a decision, not an oversight. Ahrefs Web Analytics is cookieless:
 * it sets no cookie, uses no local storage and builds no cross-site identifier, so it is not the
 * kind of processing the CMP in RootDocument gates (that one governs Google's AD storage via
 * Consent Mode v2). If that ever stops being true — Ahrefs adding a cookie, or the site adding a
 * legal basis that requires opt-in for all analytics — this tag has to move behind the CMP with
 * the ad loader, and this comment is the reminder that the current placement rests on that fact.
 *
 * CSP: the origin below must stay listed in `script-src` AND `connect-src` in web/next.config.ts
 * (the loader is fetched from it, then beacons page views back to it). A missing entry does not
 * degrade the tag, it deletes it — same failure the ad origins have, see the note there.
 */

const clean = (v: string | undefined): string => (v ?? "").trim();

/**
 * Weathervio's Ahrefs Web Analytics site key, from the project's
 * Settings -> Web Analytics -> Installationsanleitung ("data-key").
 *
 * Transcribed from the Ahrefs UI on 2026-08-30. If Ahrefs' "Installation überprüfen" reports
 * the tag as not found after a deploy, this string is the first thing to re-check — a single
 * wrong character produces exactly that symptom, silently, with a perfectly valid-looking tag
 * in the page.
 */
const DEFAULT_AHREFS_ANALYTICS_KEY = "irwhLkzHXwK+xlymkF7eFw";

/** Site key. Env override, else the key above. */
export const AHREFS_ANALYTICS_KEY =
  clean(process.env.NEXT_PUBLIC_WEATHERVIO_AHREFS_ANALYTICS_KEY) || DEFAULT_AHREFS_ANALYTICS_KEY;

/** Loader host — also the beacon host. Kept as a constant so the CSP entry and the tag agree. */
export const AHREFS_ANALYTICS_ORIGIN = "https://analytics.ahrefs.com";

/** The loader URL Ahrefs' own installation snippet uses. */
export const AHREFS_ANALYTICS_SRC = `${AHREFS_ANALYTICS_ORIGIN}/analytics.js`;
