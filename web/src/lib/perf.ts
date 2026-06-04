// Pure, side-effect-free helpers for adaptive frame-time budgeting.
//
// These have NO DOM / timer / rAF dependencies on purpose: they take measured
// numbers in and return numbers out, so they are trivially unit-testable and
// can drive the imperative render loops (e.g. the wind-particle canvas) without
// pulling any browser globals into the math.

export interface BudgetOptions {
  /** Target frame time in ms (e.g. 16.7 for 60fps, 24 for ~40fps). */
  target: number;
  /** Hard floor for the budget — never shrink below this. */
  min: number;
  /** Hard ceiling for the budget — never grow above this. */
  max: number;
  /** Multiplicative step when shrinking (frame too slow). Default 0.92. */
  shrink?: number;
  /** Multiplicative step when growing (frame comfortably fast). Default 1.04. */
  grow?: number;
  /**
   * Fraction below `target` a frame must be before we grow, to avoid thrashing
   * around the target. Default 0.75 (i.e. grow only when frameMs < target*0.75).
   */
  growSlack?: number;
}

/**
 * Compute the next particle (work) budget from the current budget and the most
 * recent measured frame time.
 *
 * - Shrinks toward `min` when `frameMs` exceeds `target` (device is struggling).
 * - Grows toward `max` when `frameMs` is comfortably under target (head-room).
 * - Holds steady inside the dead-band between `target*growSlack` and `target`.
 *
 * The result is always clamped to [min, max] and rounded to an integer count.
 * Non-finite or non-positive `frameMs` (e.g. the very first frame, or a paused
 * tab resuming) returns the current budget unchanged so a single bad sample
 * never collapses the budget.
 */
export function adaptiveParticleBudget(
  current: number,
  frameMs: number,
  opts: BudgetOptions,
): number {
  const { target, min, max } = opts;
  const shrink = opts.shrink ?? 0.92;
  const grow = opts.grow ?? 1.04;
  const growSlack = opts.growSlack ?? 0.75;

  const clamp = (v: number) => Math.max(min, Math.min(max, Math.round(v)));

  // Guard: ignore garbage samples (first frame, NaN, negative dt on resume).
  if (!Number.isFinite(frameMs) || frameMs <= 0) return clamp(current);

  let next = current;
  if (frameMs > target) {
    // Over budget → back off.
    next = current * shrink;
  } else if (frameMs < target * growSlack) {
    // Comfortable head-room → grow back toward the ceiling.
    next = current * grow;
  }
  return clamp(next);
}

/**
 * Exponential moving average of frame time. Pure: caller owns the running
 * `prev` value. `alpha` is the smoothing factor (0..1); higher reacts faster.
 * The first valid sample (prev <= 0 or non-finite) seeds the average.
 */
export function emaFrameMs(prev: number, sampleMs: number, alpha = 0.1): number {
  if (!Number.isFinite(sampleMs) || sampleMs <= 0) return prev;
  if (!Number.isFinite(prev) || prev <= 0) return sampleMs;
  return prev + alpha * (sampleMs - prev);
}
