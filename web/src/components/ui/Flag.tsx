"use client";

import { useEffect, useState } from "react";

/**
 * Renders a real country flag as an image (Windows/Chrome ship no flag-emoji glyphs and
 * would otherwise show the bare ISO code). The flag SVGs are BUNDLED as static assets under
 * /public/flags/<cc>.svg, so every flag is served same-origin, instantly, and cached forever
 * — a page like /countries fires ~200 flags at once and, when they were proxied to flagcdn,
 * the upstream dropped some under that burst, leaving ISO-code placeholders. Static assets
 * have no upstream to overwhelm, so ALL flags resolve on open.
 *
 * Fallback chain: /flags/<cc>.svg (bundled) → the flagcdn proxy (covers any ISO code not in
 * the bundle) → the ISO code text. Size scales with the surrounding font via `em`.
 * (Regenerate the bundle with scripts/download-flags.mjs.)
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
  // 0 = bundled static asset, 1 = flagcdn proxy fallback, 2 = give up → ISO code text.
  const [stage, setStage] = useState(0);

  // Reset the fallback stage when the country changes (the same <Flag> instance is reused
  // across re-renders as a list re-sorts).
  useEffect(() => {
    setStage(0);
  }, [cc]);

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

  const src = stage === 0 ? `/flags/${cc}.svg` : `/api/tiles/flag/${cc}.svg`;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      // cc is validated to be a 2-letter code above. Bundled static first; on a miss (a code
      // not in the bundle) fall through to the same-origin flagcdn proxy, then the ISO code.
      key={stage}
      src={src}
      alt={label ?? ""}
      // Eager: the flags are now tiny same-origin static SVGs (~1 KB each), so loading the
      // whole list up front is cheap and every flag is present the moment the page opens —
      // no lazy pop-in as you scroll a long country/travel list.
      onError={() => setStage((s) => s + 1)}
      className={`inline-block shrink-0 rounded-[3px] object-cover align-middle ring-1 ring-white/15 ${className}`}
      style={{ width: "1.36em", height: "1.02em" }}
    />
  );
}
