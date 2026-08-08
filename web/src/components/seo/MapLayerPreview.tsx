"use client";

// Animated, layer-specific preview + colour-ramp legend for /weather-maps/<layer>. A page about
// a data overlay should SHOW that overlay: rain falls, wind drifts, clouds float, temperature
// shimmers. Marks use deterministic index-based positions (no hydration mismatch, no Math.random);
// motion is framer-motion `m`, reduced-motion aware. No text → no new translations.
import { m as motion, useReducedMotion } from "framer-motion";

type Motion = "fall" | "drift" | "float" | "shimmer";
const MOTION: Record<string, Motion> = { rain: "fall", lightning: "fall", wind: "drift", clouds: "float", temperature: "shimmer" };

// Legend gradient per layer (left = low/none, right = high/intense).
function legendGradient(layer: string, accent: string): string {
  if (layer === "temperature") return "linear-gradient(90deg, #4a76d6, #57c6c1 35%, #f2d54a 65%, #ff8f6b 85%, #d7473a)";
  return `linear-gradient(90deg, ${accent}12, ${accent})`;
}

const N = 12;

export function MapLayerPreview({ layer, accent }: { layer: string; accent: string }) {
  const reduce = useReducedMotion();
  const kind: Motion = MOTION[layer] ?? "float";
  const marks = Array.from({ length: N }, (_, i) => i);

  return (
    <div>
      <div
        className="relative h-40 overflow-hidden rounded-3xl ring-1 ring-veil-strong"
        style={{ background: `radial-gradient(120% 100% at 30% 0%, ${accent}26, transparent 60%), linear-gradient(160deg, ${accent}14, transparent)` }}
        aria-hidden="true"
      >
        {kind === "shimmer" ? (
          <motion.div
            className="absolute inset-0"
            style={{ background: `radial-gradient(60% 80% at 50% 50%, ${accent}40, transparent 70%)` }}
            {...(reduce ? {} : { animate: { opacity: [0.4, 0.85, 0.4], scale: [1, 1.08, 1] }, transition: { duration: 5, repeat: Infinity, ease: "easeInOut" } })}
          />
        ) : (
          marks.map((i) => {
            const p = (i + 0.5) / N; // 0..1 lane
            const dur = 2 + (i % 4) * 0.5;
            const delay = (i % 6) * 0.35;
            if (kind === "fall") {
              return (
                <motion.span
                  key={i}
                  className="absolute w-px rounded-full"
                  style={{ left: `${p * 100}%`, height: 18, background: `linear-gradient(${accent}, transparent)` }}
                  {...(reduce ? { style: { left: `${p * 100}%`, top: `${(i * 13) % 80}%`, height: 18, background: accent } } : { initial: { top: "-12%" }, animate: { top: "112%" }, transition: { duration: dur, delay, repeat: Infinity, ease: "linear" } })}
                />
              );
            }
            if (kind === "drift") {
              return (
                <motion.span
                  key={i}
                  className="absolute h-px rounded-full"
                  style={{ top: `${p * 100}%`, width: 26, background: `linear-gradient(90deg, transparent, ${accent})` }}
                  {...(reduce ? { style: { top: `${p * 100}%`, left: `${(i * 17) % 80}%`, width: 26, background: accent } } : { initial: { left: "-14%" }, animate: { left: "114%" }, transition: { duration: dur + 1, delay, repeat: Infinity, ease: "linear" } })}
                />
              );
            }
            // float (clouds)
            return (
              <motion.span
                key={i}
                className="absolute rounded-full blur-md"
                style={{ top: `${15 + (i % 4) * 22}%`, width: 46, height: 22, background: `${accent}40` }}
                {...(reduce ? { style: { top: `${15 + (i % 4) * 22}%`, left: `${(i * 19) % 85}%`, width: 46, height: 22, background: `${accent}40` } } : { initial: { left: "-18%" }, animate: { left: "118%" }, transition: { duration: 9 + (i % 5), delay: (i % 6) * 0.9, repeat: Infinity, ease: "linear" } })}
              />
            );
          })
        )}
        {layer === "lightning" && !reduce && (
          <motion.div
            className="absolute inset-0"
            style={{ background: `radial-gradient(50% 50% at 60% 30%, ${accent}, transparent 60%)` }}
            animate={{ opacity: [0, 0, 0.9, 0, 0.5, 0] }}
            transition={{ duration: 4, repeat: Infinity, times: [0, 0.6, 0.63, 0.7, 0.74, 1], ease: "linear" }}
          />
        )}
      </div>
      {/* Colour-ramp legend — the overlay's scale, low → high. */}
      <div className="mt-2 h-2.5 w-full rounded-full ring-1 ring-veil-strong" style={{ background: legendGradient(layer, accent) }} aria-hidden="true" />
    </div>
  );
}
