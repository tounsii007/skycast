import type { WeatherKind } from "./types";

// Per-condition gradient overlays layered over the city photo so the hero card reads
// as sunny/cloudy/rain/storm/snow/fog — matching the 6 mood variants in the brief.
export const SKIN: Record<WeatherKind, { overlay: string; glow: string; tint: string; bg: string }> = {
  clear: {
    overlay: "linear-gradient(120deg, rgba(2,8,23,0.35) 0%, rgba(249,115,22,0.28) 55%, rgba(250,204,21,0.30) 100%)",
    glow: "rgba(250,204,21,0.35)",
    tint: "from-warm/20",
    bg: "linear-gradient(135deg, #1e3a8a 0%, #2563eb 45%, #d97706 85%, #fbbf24 100%)",
  },
  cloudy: {
    overlay: "linear-gradient(120deg, rgba(2,8,23,0.55) 0%, rgba(15,30,50,0.55) 60%, rgba(71,85,105,0.45) 100%)",
    glow: "rgba(148,163,184,0.25)",
    tint: "from-slate-500/20",
    bg: "linear-gradient(135deg, #0f172a 0%, #334155 55%, #64748b 100%)",
  },
  rain: {
    overlay: "linear-gradient(120deg, rgba(2,8,23,0.6) 0%, rgba(8,47,73,0.55) 55%, rgba(14,116,144,0.4) 100%)",
    glow: "rgba(56,189,248,0.30)",
    tint: "from-cyan/20",
    bg: "linear-gradient(135deg, #082f49 0%, #0c4a6e 55%, #155e75 100%)",
  },
  storm: {
    overlay: "linear-gradient(120deg, rgba(2,8,23,0.65) 0%, rgba(46,16,101,0.55) 55%, rgba(139,92,246,0.42) 100%)",
    glow: "rgba(139,92,246,0.4)",
    tint: "from-storm/25",
    bg: "linear-gradient(135deg, #1e1b4b 0%, #2e1065 55%, #6d28d9 100%)",
  },
  snow: {
    overlay: "linear-gradient(120deg, rgba(2,8,23,0.5) 0%, rgba(30,58,95,0.5) 55%, rgba(186,230,253,0.32) 100%)",
    glow: "rgba(186,230,253,0.3)",
    tint: "from-sky-300/20",
    bg: "linear-gradient(135deg, #1e3a5f 0%, #3b6494 55%, #bae6fd 100%)",
  },
  fog: {
    overlay: "linear-gradient(120deg, rgba(2,8,23,0.55) 0%, rgba(51,65,85,0.55) 60%, rgba(148,163,184,0.4) 100%)",
    glow: "rgba(148,163,184,0.28)",
    tint: "from-slate-400/20",
    bg: "linear-gradient(135deg, #1e293b 0%, #475569 60%, #94a3b8 100%)",
  },
};
