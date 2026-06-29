"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatedWeatherIcon } from "./AnimatedWeatherIcon";
import { WeatherIcon } from "./WeatherIcon";

/**
 * Weather glyph that ANIMATES only while in (or near) the viewport — a static icon
 * otherwise. Long lists (the ~200-country grid, a country's ~60 cities) would
 * otherwise run hundreds of infinite framer-motion loops at once; this caps the live
 * animations to what the user can actually see. The static + animated glyphs share the
 * same weather-code map, and the swap happens 200px before the row scrolls in, so it is
 * effectively invisible. Renders the static icon on the server / first paint (no layout
 * shift, no JS required to show *something*).
 */
export function InViewWeatherIcon({
  code,
  isDay = true,
  temp,
  label,
  className = "size-5",
}: {
  code: number;
  isDay?: boolean;
  temp?: number;
  label?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true); // no observer support → just animate
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) { setInView(true); io.disconnect(); break; }
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <span ref={ref} className="inline-grid shrink-0 place-items-center" aria-hidden={label ? undefined : true}>
      {inView ? (
        <AnimatedWeatherIcon code={code} isDay={isDay} temp={temp} label={label} className={className} />
      ) : (
        <WeatherIcon code={code} isDay={isDay} className={className} aria-label={label} />
      )}
    </span>
  );
}
