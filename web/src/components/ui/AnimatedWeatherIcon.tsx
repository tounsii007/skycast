"use client";

import { useId } from "react";
import { m as motion, MotionConfig } from "framer-motion";
import { weatherKind } from "@/lib/weather-codes";
import { ICON } from "@/lib/colors";
import { svgCoord } from "@/lib/svg-coord";

interface Props {
  code: number;
  isDay?: boolean;
  /** Current temperature °C — drives the "hot sun" variant. */
  temp?: number;
  /** Wind speed km/h — adds drifting wind streaks when breezy. */
  windSpeed?: number;
  glow?: boolean;
  className?: string;
  /** Accessible description, e.g. the localized condition ("Bewölkt"). */
  label?: string;
}

const loop = (duration: number, delay = 0) =>
  ({ duration, delay, repeat: Infinity, ease: "easeInOut" }) as const;

/* ----------------------------- pieces ----------------------------- */

function Sun({ hot = false }: { hot?: boolean }) {
  const core = hot ? ICON.sunCoreHot : ICON.sunCore;
  const ray = hot ? ICON.sunRayHot : ICON.sunRay;
  return (
    <g>
      <motion.g
        stroke={ray}
        strokeWidth={3}
        strokeLinecap="round"
        style={{ transformBox: "fill-box", transformOrigin: "center" }}
        animate={{ rotate: 360 }}
        transition={{ duration: hot ? 16 : 26, repeat: Infinity, ease: "linear" }}
      >
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i * Math.PI) / 4;
          return (
            <line
              key={i}
              x1={svgCoord(32 + Math.cos(a) * 14)}
              y1={svgCoord(30 + Math.sin(a) * 14)}
              x2={svgCoord(32 + Math.cos(a) * 20)}
              y2={svgCoord(30 + Math.sin(a) * 20)}
            />
          );
        })}
      </motion.g>
      <motion.circle
        cx={32}
        cy={30}
        r={9.5}
        fill={core}
        style={{ transformBox: "fill-box", transformOrigin: "center", filter: `drop-shadow(0 0 9px ${core})` }}
        animate={{ scale: hot ? [1, 1.13, 1] : [1, 1.06, 1], opacity: [0.92, 1, 0.92] }}
        transition={loop(hot ? 1.3 : 2.6)}
      />
      {hot &&
        [0, 1, 2].map((i) => (
          <motion.path
            key={i}
            d={`M${22 + i * 9} 50 q3 -3 0 -6 q-3 -3 0 -6`}
            fill="none"
            stroke={ICON.sunRayHot}
            strokeWidth={2}
            strokeLinecap="round"
            animate={{ y: [2, -5, 2], opacity: [0, 0.85, 0] }}
            transition={loop(1.7, i * 0.3)}
          />
        ))}
    </g>
  );
}

function Moon() {
  return (
    <g>
      <motion.path
        d="M40 22 a13 13 0 1 0 0 22 a10 10 0 0 1 0 -22 z"
        fill={ICON.moon}
        // The glow lives in globals.css (.wx-moon), not inline: an inline style would outrank the
        // light-theme override, and the pale moon + blue halo vanish on a white card.
        className="wx-moon"
        animate={{ opacity: [0.9, 1, 0.9] }}
        transition={loop(4)}
      />
      {[[20, 22], [24, 38], [46, 18]].map(([x, y], i) => (
        <motion.circle
          key={i}
          cx={x}
          cy={y}
          r={1.4}
          fill={ICON.star}
          className="wx-star"
          animate={{ opacity: [0.2, 1, 0.2], scale: [0.8, 1.2, 0.8] }}
          transition={loop(2 + i * 0.6, i * 0.4)}
        />
      ))}
    </g>
  );
}

function Cloud({ gid, drift = true, y = 0 }: { gid: string; drift?: boolean; y?: number }) {
  return (
    <motion.g
      fill={`url(#${gid})`}
      animate={drift ? { x: [-1.5, 1.5, -1.5] } : undefined}
      transition={drift ? loop(6) : undefined}
      style={{ filter: "drop-shadow(0 4px 8px rgba(10,18,40,0.45))" }}
    >
      <ellipse cx={32} cy={36 + y} rx={17} ry={10.5} />
      <circle cx={23} cy={32 + y} r={8} />
      <circle cx={37} cy={30 + y} r={9.5} />
      <circle cx={44} cy={35 + y} r={7} />
    </motion.g>
  );
}

function Rain({ heavy = false }: { heavy?: boolean }) {
  const xs = heavy ? [22, 28, 34, 40, 46] : [25, 32, 39];
  return (
    <g>
      {xs.map((x, i) => (
        <motion.line
          key={i}
          x1={x}
          y1={46}
          x2={x - 2}
          y2={51}
          stroke={ICON.rain}
          strokeWidth={2.4}
          strokeLinecap="round"
          animate={{ y: [0, 11], opacity: [0, 1, 0] }}
          transition={{ duration: heavy ? 0.7 : 0.95, delay: i * 0.16, repeat: Infinity, ease: "easeIn" }}
        />
      ))}
    </g>
  );
}

function Snow({ heavy = false }: { heavy?: boolean }) {
  const xs = heavy ? [22, 28, 34, 40, 46] : [25, 32, 39];
  return (
    <g>
      {xs.map((x, i) => (
        <motion.circle
          key={i}
          cx={x}
          cy={47}
          r={heavy ? 2.1 : 1.9}
          fill={ICON.snow}
          className="wx-snow"
          animate={{ y: [0, 13], x: [0, 2.5, -2.5, 0], opacity: [0, 1, 1, 0] }}
          transition={{ duration: heavy ? 1.8 : 2.4, delay: i * (heavy ? 0.26 : 0.45), repeat: Infinity, ease: "linear" }}
        />
      ))}
    </g>
  );
}

// Sleet / freezing rain — a mix of falling rain streaks and snow grains, for the WMO
// freezing-drizzle / freezing-rain codes that otherwise looked like plain rain.
function Sleet() {
  return (
    <g>
      {[26, 38].map((x, i) => (
        <motion.line
          key={`r${i}`}
          x1={x}
          y1={46}
          x2={x - 2}
          y2={51}
          stroke={ICON.rain}
          strokeWidth={2.4}
          strokeLinecap="round"
          animate={{ y: [0, 11], opacity: [0, 1, 0] }}
          transition={{ duration: 0.9, delay: i * 0.3, repeat: Infinity, ease: "easeIn" }}
        />
      ))}
      {[32, 44].map((x, i) => (
        <motion.circle
          key={`s${i}`}
          cx={x}
          cy={47}
          r={1.7}
          fill={ICON.snow}
          className="wx-snow"
          animate={{ y: [0, 12], x: [0, 2, -2, 0], opacity: [0, 1, 1, 0] }}
          transition={{ duration: 2.2, delay: 0.2 + i * 0.5, repeat: Infinity, ease: "linear" }}
        />
      ))}
    </g>
  );
}

function Lightning() {
  return (
    <motion.path
      d="M33 43 l-7 10 h5 l-3 8 l11 -13 h-6 l4 -5 z"
      fill={ICON.bolt}
      style={{ filter: "drop-shadow(0 0 6px rgba(255,210,76,0.8))" }}
      animate={{ opacity: [0, 0, 1, 0.25, 1, 0, 0] }}
      transition={{ duration: 2.6, repeat: Infinity, times: [0, 0.45, 0.5, 0.55, 0.6, 0.7, 1] }}
    />
  );
}

function Fog() {
  return (
    <g stroke="currentColor" strokeWidth={3} strokeLinecap="round">
      {[34, 41, 48].map((y, i) => (
        <motion.line
          key={i}
          x1={16}
          y1={y}
          x2={48}
          y2={y}
          opacity={0.55}
          animate={{ x: [-3.5, 3.5, -3.5], opacity: [0.35, 0.7, 0.35] }}
          transition={loop(3 + i * 0.5, i * 0.3)}
        />
      ))}
    </g>
  );
}

function WindStreaks() {
  return (
    <g className="wx-wind" fill="none" stroke={ICON.wind} strokeWidth={2.6} strokeLinecap="round">
      {[[24, 18], [16, 30]].map(([x, y], i) => (
        <motion.path
          key={i}
          d={`M12 ${y} h${x} a4.5 4.5 0 1 0 -4.5 -4.5`}
          animate={{ x: [-4, 4, -4], opacity: [0.45, 0.95, 0.45] }}
          transition={loop(2.6 + i * 0.6, i * 0.3)}
        />
      ))}
    </g>
  );
}

/* --------------------------- component --------------------------- */

export function AnimatedWeatherIcon({
  code,
  isDay = true,
  temp,
  windSpeed,
  glow = false,
  className,
  label,
}: Props) {
  const kind = weatherKind(code);
  const gid = useId();
  const heavy = code === 65 || code === 82 || code === 99;
  const heavySnow = code === 75 || code === 86; // heavy snow / heavy snow showers
  const sleet = code === 56 || code === 57 || code === 66 || code === 67; // freezing drizzle / rain
  const hot = kind === "clear" && isDay && temp != null && temp >= 30;
  const windy = windSpeed != null && windSpeed >= 26 && kind !== "thunder";

  return (
    <MotionConfig reducedMotion="user">
    <svg
      viewBox="0 0 64 64"
      className={className}
      // With a label the icon is a named image (screen reader announces the condition);
      // without one it is decorative (the condition is in adjacent text) and is hidden
      // from the a11y tree rather than announced as an unnamed "image".
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
      style={glow ? { filter: "drop-shadow(0 6px 16px rgba(120,170,255,0.4))" } : undefined}
    >
      {label && <title>{label}</title>}
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={ICON.cloudTop} />
          <stop offset="100%" stopColor={ICON.cloudBottom} />
        </linearGradient>
      </defs>

      {kind === "clear" && (isDay ? <Sun hot={hot} /> : <Moon />)}

      {kind === "partly" && (
        <g>
          <g transform="translate(-6 -6) scale(0.78)">{isDay ? <Sun /> : <Moon />}</g>
          <Cloud gid={gid} y={2} />
        </g>
      )}

      {kind === "cloudy" && (
        <g>
          <g opacity={0.5} transform="translate(-8 -7) scale(0.82)">
            <Cloud gid={gid} drift y={0} />
          </g>
          <Cloud gid={gid} y={3} />
        </g>
      )}

      {kind === "fog" && (
        <g>
          <g opacity={0.85} transform="translate(0 -6)">
            <Cloud gid={gid} drift={false} />
          </g>
          <Fog />
        </g>
      )}

      {kind === "drizzle" && (
        <g>
          <Cloud gid={gid} />
          {sleet ? <Sleet /> : <Rain />}
        </g>
      )}

      {kind === "rain" && (
        <g>
          <Cloud gid={gid} />
          {sleet ? <Sleet /> : <Rain heavy={heavy} />}
        </g>
      )}

      {kind === "snow" && (
        <g>
          <Cloud gid={gid} />
          <Snow heavy={heavySnow} />
        </g>
      )}

      {kind === "thunder" && (
        <g>
          <Cloud gid={gid} />
          <Lightning />
          <Rain />
        </g>
      )}

      {windy && <WindStreaks />}
    </svg>
    </MotionConfig>
  );
}
