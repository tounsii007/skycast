import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{ts,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Backgrounds — deep navy stack
        base: {
          900: "#020817",
          800: "#07111f",
          700: "#0b1628",
          600: "#0f1e32",
        },
        // Semantic accents
        primary: "#2563eb",
        cyan: "#38bdf8",
        sun: "#facc15",
        warm: "#f97316",
        good: "#22c55e",
        danger: "#ef4444",
        storm: "#8b5cf6",
        // Theme-aware text colours (flip with html[data-theme]); see globals.css.
        ink: {
          DEFAULT: "rgb(var(--ink) / <alpha-value>)",
          muted: "rgb(var(--ink-muted) / <alpha-value>)",
          faint: "rgb(var(--ink-faint) / <alpha-value>)",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "primary-grad": "linear-gradient(135deg, #2563eb 0%, #38bdf8 100%)",
        "sun-grad": "linear-gradient(135deg, #facc15 0%, #f97316 100%)",
        "aqi-grad": "linear-gradient(135deg, #22c55e 0%, #38bdf8 100%)",
      },
      boxShadow: {
        glass: "0 8px 32px rgba(2, 8, 23, 0.55)",
        glow: "0 0 0 1px rgba(56,189,248,0.25), 0 8px 40px rgba(37,99,235,0.25)",
        "glow-sun": "0 0 60px rgba(250, 204, 21, 0.35)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "sun-pulse": {
          "0%,100%": { transform: "scale(1)", filter: "drop-shadow(0 0 20px rgba(250,204,21,0.55))" },
          "50%": { transform: "scale(1.06)", filter: "drop-shadow(0 0 42px rgba(250,204,21,0.85))" },
        },
        "rain-fall": {
          "0%": { transform: "translateY(-100%)", opacity: "0" },
          "20%": { opacity: "0.7" },
          "100%": { transform: "translateY(120%)", opacity: "0" },
        },
        "snow-fall": {
          "0%": { transform: "translateY(-10%) translateX(0)", opacity: "0" },
          "30%": { opacity: "0.9" },
          "100%": { transform: "translateY(120%) translateX(14px)", opacity: "0" },
        },
        "lightning": {
          "0%,92%,100%": { opacity: "0" },
          "93%,97%": { opacity: "0.55" },
          "95%": { opacity: "0.15" },
        },
        "drift": {
          "0%": { transform: "translateX(-6%)" },
          "100%": { transform: "translateX(6%)" },
        },
        "shimmer": {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.6s cubic-bezier(0.22,1,0.36,1) both",
        "sun-pulse": "sun-pulse 4.5s ease-in-out infinite",
        "lightning": "lightning 6s linear infinite",
        "drift": "drift 24s ease-in-out infinite alternate",
        "shimmer": "shimmer 2.2s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
