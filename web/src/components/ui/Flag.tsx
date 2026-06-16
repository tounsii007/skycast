"use client";

import { useState } from "react";

/**
 * Renders a real country flag as an image (flagcdn, keyless SVG) instead of an
 * emoji — Windows/Chrome do not ship flag-emoji glyphs and would otherwise show
 * the bare ISO code ("DE", "FR"). Falls back to the ISO code if the image fails
 * (e.g. offline). Size scales with the surrounding font-size via `em`.
 */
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
  const [failed, setFailed] = useState(false);

  if (cc.length !== 2 || failed) {
    return (
      <span
        role={label ? "img" : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        className={`inline-grid place-items-center rounded-[3px] bg-white/10 text-[0.62em] font-semibold uppercase tracking-tight text-ink-soft ${className}`}
        style={{ width: "1.36em", height: "1.02em" }}
      >
        {cc.toUpperCase() || "🏳"}
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      // Same-origin flag proxy (folded into the tile proxy) → flagcdn, so img-src
      // stays 'self'. cc is validated to be a 2-letter code above.
      src={`/api/tiles/flag/${cc}.svg`}
      alt={label ?? ""}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`inline-block shrink-0 rounded-[3px] object-cover align-middle ring-1 ring-white/15 ${className}`}
      style={{ width: "1.36em", height: "1.02em" }}
    />
  );
}
