"use client";

import { useState } from "react";

/**
 * Renders a real country flag as an image (flagcdn, keyless SVG) instead of an
 * emoji — Windows/Chrome do not ship flag-emoji glyphs and would otherwise show
 * the bare ISO code ("DE", "FR"). Falls back to the ISO code if the image fails
 * (e.g. offline). Size scales with the surrounding font-size via `em`.
 */
export function Flag({ code, className = "" }: { code?: string; className?: string }) {
  const cc = (code || "").trim().toLowerCase();
  const [failed, setFailed] = useState(false);

  if (cc.length !== 2 || failed) {
    return (
      <span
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
      src={`https://flagcdn.com/${cc}.svg`}
      alt={cc.toUpperCase()}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`inline-block shrink-0 rounded-[3px] object-cover align-middle ring-1 ring-white/15 ${className}`}
      style={{ width: "1.36em", height: "1.02em" }}
    />
  );
}
