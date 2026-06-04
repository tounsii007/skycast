# Rendering performance

This document covers the canvas-animation hot paths in Skycast, the fixes
applied to them, how the adaptive particle throttle works, and how the work was
verified.

## Hot paths

Two `<canvas>` render loops dominate the app's frame budget. Everything else
(React render, data fetching, MapLibre tile work) is comparatively cheap and
event-driven.

1. **Wind-particle flow** — `src/components/map/WeatherCanvas.tsx`.
   A `requestAnimationFrame` loop that advects a few hundred to a few thousand
   particles through a bilinearly-sampled wind field and strokes a short "comet"
   segment per particle every frame. This is the single most expensive thing the
   app does while the map's **wind** layer is active. The temperature/cloud
   field on the same canvas is *not* in the rAF loop — it redraws only on map
   `move`/`resize` (coalesced through a single rAF via `scheduleField`).

2. **Background precipitation** — `src/components/backgrounds/WeatherBackground.tsx`.
   A full-viewport ambient rain/snow canvas behind the UI, also rAF-driven.

Per frame, the wind loop's cost is roughly proportional to the **particle
count**, and each particle does: one wind-field sample, one `map.project()`, and
one stroked line segment. Particle count is therefore the knob worth tuning, and
it is exactly what the adaptive budget controls.

## Fixes applied

### 1. Device-pixel-ratio (DPR) cap

A naive canvas sizes its backing store to `clientWidth * devicePixelRatio`.
On a 3x phone or a HiDPI laptop that is **4–9x** the pixels (and fill cost) of a
1x display, which is where the worst jank lived.

Both canvases now cap DPR at 2:

- `WeatherCanvas.sizeCanvas()` — `Math.min(2, window.devicePixelRatio || 1)`.
- `WeatherBackground` — `Math.min(window.devicePixelRatio || 1, 2)`.

The cap is also folded into the wind particle budget: `areaCount()` divides the
viewport area by the (capped) DPR, so a HiDPI canvas does not also pay full
particle cost on top of the larger backing store.

### 2. Visibility / offscreen gating

The heaviest loop must not run when nothing can observe it.

- **Backgrounded tab:** both canvases listen for `visibilitychange` and
  `cancelAnimationFrame` when `document.hidden`, resuming on return. (Without
  this, a hidden tab keeps burning a full frame budget and battery.)
- **Scrolled out of view:** `WeatherCanvas` additionally uses an
  `IntersectionObserver` on the canvas element; when the map scrolls out of the
  viewport (`intersectionRatio === 0`) the wind loop stops, and it restarts when
  it scrolls back in.
- **Reduced motion:** when `prefers-reduced-motion: reduce` is set, the wind
  layer renders a short *static* streak snapshot (a handful of steps) instead of
  the continuous animation, and never starts the rAF chain.

`startWind()` is idempotent — it cancels any in-flight frame before scheduling a
new one, so visibility, intersection, layer-switch, and data-refresh events can
all call it freely without ever stacking two rAF chains (a classic source of
"animation runs at 2x speed after tabbing back" bugs).

### 3. Allocation reductions (steady-state ~zero alloc)

The original hot loop allocated heavily per frame; sustained allocation forces
GC pauses that show up as periodic frame drops. The loop was reworked to reuse
buffers so steady-state allocation is essentially zero:

- **Speed→color lookup table.** Stroke color is quantized into fixed 2 km/h
  buckets and the `rgb(...)` string for each bucket is precomputed once into
  `SPEED_LUT`. `speedColor()` is now a clamp + array index — no per-call array
  or string allocation (previously ~2400 string allocations/frame). The loop
  also only assigns `ctx.strokeStyle` when the bucketed color actually changes.
- **Typed-array wind field.** Per-grid-point wind `u`/`v` components are
  precomputed into flat `Float32Array`s (`uBuf`/`vBuf`) whenever `points`
  changes, so the per-particle sample does no trig and no allocation.
- **Reused output tuples.** `sampleUV()` writes its bilinear result into a
  shared `uvOut` tuple and returns a boolean; `project()` writes into a shared
  `projOut` object instead of returning the fresh object MapLibre hands back.
- **One projection per particle.** Each particle carries its previous screen
  point (`p.sx`/`p.sy`); a step projects only the *new* position and draws the
  segment back to the carried point — one `map.project()` per particle per
  frame instead of two.
- **Gradient cache.** The temperature/cloud field caches one radial gradient per
  distinct color for a given radius and translates the canvas to each point,
  rather than building a gradient per grid point per redraw.

### 4. Adaptive particle budget

Rather than ship one fixed particle count and hope it suits every device, the
wind loop measures its own frame time and continuously tunes the count to hold a
frame-time target. See the next section.

## How the adaptive throttle works

The control logic lives in two **pure, side-effect-free** helpers in
`src/lib/perf.ts` so it can be unit-tested without a browser:

```ts
emaFrameMs(prev, sampleMs, alpha = 0.1): number
adaptiveParticleBudget(current, frameMs, opts): number
```

`opts` is `{ target, min, max, shrink?, grow?, growSlack? }`
(defaults: `shrink = 0.92`, `grow = 1.04`, `growSlack = 0.75`).

**Measure.** Every frame, `WeatherCanvas`'s `loop(now)` computes `dtMs` between
frames and folds it into an exponential moving average:
`emaMs = emaFrameMs(emaMs, dtMs, 0.1)`. The EMA smooths out one-off spikes (a
GC pause, a janky scroll) so the controller reacts to sustained load, not noise.

**Throttle.** Roughly every 30 frames (a cheap cadence that avoids resizing the
particle array each frame), the loop calls `adaptiveParticleBudget(currentCount,
emaMs, { target: 24, min: 500, max: areaCeiling })`. The decision is a simple
proportional controller with a dead-band:

- **frameMs > target → SHRINK:** multiply the budget by `shrink` (0.92), backing
  off ~8% because the device is over budget.
- **frameMs < target * growSlack → GROW:** multiply by `grow` (1.04), reclaiming
  ~4% because there is comfortable head-room. The asymmetry (shrink faster than
  grow) makes it back off quickly under load but ramp back up gently.
- **target * growSlack ≤ frameMs ≤ target → HOLD:** the dead-band between 18 ms
  and 24 ms. No change — this is what keeps the budget **stable at the target**
  instead of oscillating around it.

The result is always clamped to `[min, max]` and rounded to an integer count.
A non-finite or non-positive `frameMs` (the first frame, or a paused tab
resuming with a huge/garbage `dt`) returns the current budget unchanged, so one
bad sample can never collapse the budget.

The integer the controller returns is converted to a `perfScale` ratio
(clamped 0.25–1.0) stored in a ref, which `targetCount()` multiplies against the
area-derived ceiling. `applyBudget()` then grows (reseeding new particles) or
shrinks (truncating the array) the live particle set toward that target. Because
`perfScale` is a ref it **persists across data refreshes**, so a slow device
that has throttled down stays throttled when fresh weather data re-seeds the
field. The target frame time is 24 ms (~40 fps), deliberately below 60 fps to
leave the main thread head-room for MapLibre and React on weaker devices.

## How it was verified

- **Unit test:** `src/lib/perf.test.ts` (node env, no jsdom) exercises the real
  exported API and proves the measure-and-throttle contract: the budget
  **shrinks** when `frameMs` exceeds the target, **grows** when it is well under
  target, **holds** in the dead-band and **stably** at exactly the target,
  **never leaves** `[min, max]` across hundreds of frames, ignores garbage
  samples, honors custom `shrink`/`grow`/`growSlack` overrides, and composes
  end-to-end (`emaFrameMs` → `adaptiveParticleBudget`) so a sustained slow EMA
  drives the budget down to the floor.
- **Full suite:** `npx vitest run` — the new test plus the existing component
  and library suites all pass.

**Why unit-tested rather than measured live:** the adaptive loop is driven by
`requestAnimationFrame` and real wall-clock frame deltas. The headless test
environment (jsdom/node) has no real frame clock or compositor — rAF does not
tick on a true display cadence and `HTMLCanvasElement.getContext('2d')` is not
implemented — so there is no meaningful live FPS to assert against. The control
*math* is the part that needs guarding against regression, and it was
deliberately extracted into pure functions precisely so it can be verified
deterministically by unit test instead of via a flaky live-FPS measurement. The
imperative loop in `WeatherCanvas` is a thin wiring layer (measure → call helper
→ resize array) over those tested primitives.
