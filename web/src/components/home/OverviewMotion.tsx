"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { useSmallViewport } from "@/lib/use-small-viewport";

/**
 * Stills the homepage overview on phone-sized screens.
 *
 * The board carries three INDEPENDENT animation systems, and killing one leaves the other two
 * running — which is why this wrapper exists instead of a single CSS rule:
 *
 *  1. CSS — Tailwind `animate-*` / `transition-*` plus the keyframes in globals.css (the skeleton
 *     shimmer, `.gauge-radar` sweep on the Copilot score, `.animate-float`, the card-edge effects).
 *     Handled by the `[data-still="1"]` media query in globals.css — no JavaScript, so it is
 *     already in force on the FIRST paint, before this component has hydrated.
 *  2. framer-motion — CurrentHero's entrance, TenDay's staggered rows, the animated counters in
 *     Metrics (`animate()` over a motion value) and MetricViz's grow-in. These animate INLINE
 *     STYLES from a rAF loop; a CSS media query cannot touch them. `reducedMotion="always"` is
 *     framer's own switch: transform/opacity animations snap to their final value and every
 *     `useReducedMotion()` in the subtree reads true, which is what MetricViz's `useGrowIn`
 *     already keys off. Nested inside AppShell's `reducedMotion="user"`, so it overrides only
 *     for this subtree — /hourly-weather shares DashboardGate and must not be affected.
 *  3. rAF driven by hand — audited, and there is none left on the board: the four
 *     `requestAnimationFrame` calls in CurrentHero, Metrics, WorldMetros and WeatherAlertsOptIn
 *     are one-shot post-hydration scheduling (clock tick, random re-roll, push-support probe),
 *     not motion. The one real case, MetricViz's `useGrowIn`, is covered by (2).
 *
 * NOT covered, deliberately: the app-wide `WeatherBackground` behind every page (AppShell). It is
 * shell chrome rather than an element of this page, and stilling it only here would leave the
 * backdrop drifting on every other view — an inconsistency, not a fix. It already honours
 * `prefers-reduced-motion`.
 *
 * The CSS half keys off `data-still="1"`, which HomeBody puts on the board's OWN root element —
 * this component adds no DOM of its own (MotionConfig is context only), so the grid it wraps keeps
 * exactly the box tree it had. The attribute is unconditional; the media query decides.
 */
export function OverviewMotion({ children }: { children: ReactNode }) {
  const small = useSmallViewport();
  return <MotionConfig reducedMotion={small ? "always" : "user"}>{children}</MotionConfig>;
}
