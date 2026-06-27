"use client";

import { Plane, PlaneTakeoff, PlaneLanding } from "lucide-react";

/**
 * Ambient flying-aircraft animation for airport / airfield place pages. Three
 * distinct lucide airframes (cruise / take-off / landing) drift across the
 * top-right of the hero on their own contrails, at different altitudes, speeds
 * and sizes. Purely decorative (aria-hidden, pointer-events-none) and paused
 * under prefers-reduced-motion. Keyframes live in globals.css (.weathervio-airplane).
 */
const PLANES = [
  { Icon: Plane, top: "14%", size: 26, dur: 15, delay: 0, opacity: 0.55, rotate: -45, trail: 96 },
  { Icon: PlaneTakeoff, top: "44%", size: 20, dur: 22, delay: 4, opacity: 0.34, rotate: -8, trail: 64 },
  { Icon: PlaneLanding, top: "70%", size: 23, dur: 27, delay: 9, opacity: 0.42, rotate: 6, trail: 80 },
] as const;

export function AirportPlanes({ accent = "#7cc4ff" }: { accent?: string }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 right-0 w-[75%] overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_28%)]"
    >
      {PLANES.map((p, i) => {
        const Icon = p.Icon;
        return (
          <span
            key={i}
            className="weathervio-airplane absolute left-0 flex items-center gap-0"
            style={{ top: p.top, opacity: p.opacity, color: accent, animationDuration: `${p.dur}s`, animationDelay: `${p.delay}s` }}
          >
            <span className="block h-px rounded-full" style={{ width: p.trail, background: `linear-gradient(to right, transparent, ${accent})` }} />
            <Icon style={{ width: p.size, height: p.size, transform: `rotate(${p.rotate}deg)`, filter: "drop-shadow(0 1px 4px rgba(124,196,255,0.35))" }} className="shrink-0" />
          </span>
        );
      })}
    </div>
  );
}
