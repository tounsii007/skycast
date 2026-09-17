"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Renders a real country flag as an image (Windows/Chrome ship no flag-emoji glyphs and
 * would otherwise show the bare ISO code). The flag SVGs are BUNDLED as static assets under
 * /public/flags/<cc>.svg, so every flag is served same-origin, instantly, and cached forever
 * (next.config pins them `immutable`).
 *
 * A page like /countries fires ~250 flags at once. If a single load fails transiently (a
 * dropped connection under the burst, a service-worker fetch that races, a one-off 5xx), the
 * <img> would otherwise stay broken forever. So each stage RETRIES up to {@link MAX_RETRIES}
 * times with a short backoff and a cache-busting query (so a cached error isn't reused) before
 * falling through. The file exists and serves 200, so a retry all but always wins — no more
 * empty placeholders in the grid.
 *
 * Fallback chain: /flags/<cc>.svg (bundled, ×4) → /api/tiles/flag/<cc>.svg (flagcdn proxy, ×4)
 * → the ISO code text. Size scales with the surrounding font via `em`.
 * (Regenerate the bundle with scripts/download-flags.mjs.)
 */

/** Per-stage retry budget before falling through to the next source (user-requested: up to 4×). */
const MAX_RETRIES = 4;

export function Flag({
  code,
  className = "",
  label,
}: {
  code?: string;
  className?: string;
  /** Accessible name. Omit when the flag sits next to its country name (then it
   *  is decorative and hidden from assistive tech to avoid a redundant "DE"). */
  label?: string;
}) {
  const cc = (code || "").trim().toLowerCase();
  // 0 = bundled static asset, 1 = flagcdn proxy fallback, 2 = give up → ISO code text.
  const [load, setLoad] = useState({ cc, stage: 0, attempt: 0 });
  const current = load.cc === cc ? load : { cc, stage: 0, attempt: 0 };
  const { stage, attempt } = current;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // A country change derives a fresh stage synchronously during render. The effect only
  // cancels a retry belonging to the previous country.
  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
  }, [cc]);

  // Never leave a scheduled retry running after unmount.
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  if (cc.length !== 2 || stage >= 2) {
    return (
      <span
        role={label ? "img" : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        className={`inline-grid place-items-center rounded-[3px] bg-veil-strong text-[0.62em] font-semibold uppercase tracking-tight text-ink-soft ${className}`}
        style={{ width: "1.36em", height: "1.02em" }}
      >
        {cc.toUpperCase() || "🏳"}
      </span>
    );
  }

  const base = stage === 0 ? `/flags/${cc}.svg` : `/api/tiles/flag/${cc}.svg`;
  // First try uses the clean, immutable-cacheable URL; retries append a cache-buster so a cached
  // error / aborted response from the initial burst is not served back on the retry.
  const src = attempt === 0 ? base : `${base}?r=${attempt}`;

  const handleError = () => {
    if (timer.current) clearTimeout(timer.current);
    if (attempt < MAX_RETRIES) {
      // Small increasing backoff (150/300/450/600 ms) so a transient burst/5xx has time to clear
      // before we re-request; keyed remount below re-fires the load.
      const delay = 150 * (attempt + 1);
      timer.current = setTimeout(() => {
        setLoad((prev) => {
          const value = prev.cc === cc ? prev : { cc, stage: 0, attempt: 0 };
          return { ...value, attempt: value.attempt + 1 };
        });
      }, delay);
    } else {
      // Retries for this source exhausted → next fallback source with a fresh retry budget.
      setLoad({ cc, stage: stage + 1, attempt: 0 });
    }
  };

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      // Remount on every (stage, attempt) change so the browser re-attempts the load.
      key={`${cc}-${stage}-${attempt}`}
      src={src}
      // A decorative flag (no label) still carries a NON-empty alt: Bing Webmaster's
      // "<img> has no ALT attribute" rule counts alt="" as missing and flagged every page
      // with a flag list (17.09.2026, up to 60 per page). The ISO code is what the chip
      // fallback shows too, and aria-hidden keeps screen readers from announcing it next
      // to the country name, so accessibility is unchanged.
      alt={label ?? cc.toUpperCase()}
      aria-hidden={label ? undefined : true}
      // Lazy — NOT because the flags are expensive, but because React 19 emits a
      // <link rel="preload" as="image"> into <head> for every SSR-rendered <img> that is
      // neither loading="lazy" nor fetchPriority="low" (react-dom-server, case "img").
      // On /weather-countries that meant 248 preloads and 1.4 MB of flag data requested at
      // the priority meant for the LCP element, before the browser knew what the LCP element
      // was; /beach-weather did the same with 176. A flag that IS on screen still loads right
      // away — lazy only removes the head preload and skips the ones below the fold. The
      // median flag is 592 B, but the tail is heavy (sv.svg alone is 249 KB), so the ones
      // nobody scrolls to are exactly the ones worth not fetching.
      loading="lazy"
      decoding="async"
      onError={handleError}
      // One utility (globals.css `flag-img`) instead of the class string + inline size style:
      // /mountains draws 1.819 flags, and both rode into the HTML and the RSC payload each time.
      className={`flag-img ${className}`}
    />
  );
}
