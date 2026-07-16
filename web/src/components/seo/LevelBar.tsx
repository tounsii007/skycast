"use client";

import { m as motion } from "framer-motion";
import { tint } from "@/lib/colors";

/**
 * A 4-segment level meter that fills up to `level` (0–3) in `color`, segments
 * growing in on mount. The decorative companion to the low/normal/high/very-high
 * status pills — used on the air-quality, pollen and weather-fact cards.
 */
export function LevelBar({ level, color }: { level: 0 | 1 | 2 | 3; color: string }) {
  return (
    <div className="mt-2 flex gap-1" aria-hidden="true">
      {[0, 1, 2, 3].map((i) => {
        const on = i <= level;
        return (
          <motion.span
            key={i}
            className="h-1.5 flex-1 origin-left rounded-full"
            style={{ background: on ? color : "rgba(255,255,255,0.08)", boxShadow: on && i === level ? `0 0 8px ${tint(color, 60)}` : "none" }}
            initial={{ scaleX: 0, opacity: 0.3 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ delay: i * 0.07, duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
          />
        );
      })}
    </div>
  );
}
