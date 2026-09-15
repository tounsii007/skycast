/**
 * Round a trig-derived SVG coordinate before it becomes an attribute.
 *
 * A client component renders twice — once in Node for the SSR HTML, once in the browser to
 * hydrate — and React compares the SERIALISED attribute. `Math.sin` / `Math.cos` are not the same
 * function on both sides: V8 ships two implementations, and Node 25.9 (V8 14.1) and Chromium 149
 * disagreed in the last bit for 3.3 % of 200,000 inputs (measured 15.09.2026; `tanh` 15 %; sqrt,
 * exp, log, pow, atan2, asin, acos, hypot, cbrt identical). So an hour tick on the airport sun arc
 * came back as `cy="40.21624580712901"` from the server and `cy={40.216245807129006}` in the
 * browser, and the dashboard wind dial did the same before this helper existed.
 *
 * Three decimals removed every one of those differences and is far finer than any of our viewBoxes
 * can resolve. Needed only where sin/cos run DURING RENDER of a component that hydrates; server-only
 * components and canvas/animation loops never have their numbers compared.
 */
export function svgCoord(n: number): number {
  return Math.round(n * 1000) / 1000;
}
