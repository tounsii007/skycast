# 0005 — CSS-variable design system, dark-first with a light theme

- Status: accepted (backfilled for the dark system; extended 2026-07 by the
  light theme decision)
- Date: 2026-07-02

## Context

The visual identity is a dark, glassmorphic "weather intelligence" look:
translucent panels over an animated `WeatherBackground`, weather-reactive
accent (`--accent-now`), WCAG-AA contrast pinned by `src/test/contrast.test.ts`
against worst-case bright backdrops (temperature-heatmap yellow). All tokens
live as CSS variables in a single `@theme` block in `globals.css`; components
consume `--color-*` tokens (with a known tail of hardcoded dark literals).

Shipping dark-only was the right initial scope, but for an SEO mass-market
product a large share of first-time visitors arrive in bright surroundings with
OS-level light preference — a reach and bounce-rate liability.

## Decision

- Keep the token system as the single theming seam: every surface/ink/border
  color is a CSS variable defined once in `globals.css`.
- Introduce a **light theme as a variable override block** under
  `html[data-theme="light"]` — components do not branch on theme; they keep
  consuming the same tokens. Highlight/shadow literals used by the glass
  utilities move into variables so the material reads correctly on both themes.
- Theme selection: `dark | light | system`, default **dark** (brand identity
  preserved for existing users), persisted in `localStorage["weathervio.theme"]`,
  applied by a pre-hydration inline script (no flash), toggled from the TopBar.
- Contrast obligations extend to the light palette: the pinned ratios in
  `contrast.test.ts` gain light-theme counterparts as the palette lands.

## Consequences

- Light mode becomes a palette problem, not a component rewrite; the remaining
  hardcoded dark literals get burned down incrementally toward the tokens.
- Every new component must use tokens — a hardcoded hex is now a bug on one of
  the two themes, which the polish pass and contrast tests catch.
- `data-theme` on `<html>` + inline script means one extra render-blocking
  microtask, accepted to avoid theme flash; SSR HTML stays theme-neutral.
