"use client";

import { useEffect, useState } from "react";

/**
 * Renders a real country flag as an image (flagcdn, keyless SVG via our same-origin
 * proxy) instead of an emoji — Windows/Chrome do not ship flag-emoji glyphs and would
 * otherwise show the bare ISO code ("DE", "FR"). Because a page like /travel fires dozens
 * of flag requests at once and the upstream occasionally drops one under that burst, the
 * image RETRIES a few times (staggered, cache-busted) before giving up — so flags resolve
 * for every country worldwide, not just the ones that won the first race. Falls back to the
 * ISO code only after the retries are exhausted. Size scales with the surrounding font via `em`.
 */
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
  const [tries, setTries] = useState(0);
  const [failed, setFailed] = useState(false);

  // Reset the retry state when the country changes (the same <Flag> instance is reused
  // across re-renders as a list re-sorts).
  useEffect(() => {
    setTries(0);
    setFailed(false);
  }, [cc]);

  if (cc.length !== 2 || failed) {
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

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      // Same-origin flag proxy (folded into the tile proxy) → flagcdn, so img-src stays
      // 'self'. cc is validated to be a 2-letter code above. The ?r= cache-buster forces a
      // genuine re-request on retry (a dropped fetch returns no-store, so it is never cached).
      src={`/api/tiles/flag/${cc}.svg${tries ? `?r=${tries}` : ""}`}
      alt={label ?? ""}
      loading="lazy"
      onError={() => {
        if (tries >= MAX_RETRIES) {
          setFailed(true);
          return;
        }
        const next = tries + 1;
        // Staggered backoff so a burst of failures doesn't immediately re-stampede.
        window.setTimeout(() => setTries(next), 250 * next);
      }}
      className={`inline-block shrink-0 rounded-[3px] object-cover align-middle ring-1 ring-white/15 ${className}`}
      style={{ width: "1.36em", height: "1.02em" }}
    />
  );
}
