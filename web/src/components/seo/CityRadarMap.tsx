"use client";
// City-centred RAIN RADAR block for the rain-nowcast pages ("Regenradar Berlin", "sadetutka Tampere").
//
// Performance contract (server response time and CWV are live problems):
//  • The server renders only this light shell — heading, one sentence, a FIXED-HEIGHT frame and
//    the attribution line. No data fetch, no maplibre on the server, nothing awaited.
//  • maplibre-gl (and its CSS) sit behind a dynamic import() in CityRadarMapCanvas. That chunk is
//    requested only once the frame comes within ~300 px of the viewport (IntersectionObserver),
//    so it is never part of the page's initial JS.
//  • The frame's height is reserved up front, the controls/legend float inside it and the
//    attribution is static text below it → the map mounting causes no layout shift.
// All strings arrive already localized from the server component (ps(lang, "nowcast.radar*")), so
// no language table travels to the client.
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import type { CityRadarLabels } from "./CityRadarMapCanvas";

const RadarCanvas = lazy(() => import("./CityRadarMapCanvas"));

export interface CityRadarMapProps {
  lat: number;
  lon: number;
  cityName: string;
  /** BCP-47 tag for the frame clock. */
  bcp: string;
  heading: string;
  intro: string;
  labels: CityRadarLabels;
  dir?: "ltr" | "rtl";
}

/** Reserved frame height — kept in one place so the placeholder and the map can never disagree. */
export const RADAR_FRAME_CLASS = "relative h-[340px] overflow-hidden rounded-2xl sm:h-[420px]";

export function CityRadarMap({ lat, lon, cityName, bcp, heading, intro, labels, dir }: CityRadarMapProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = frameRef.current;
    if (!el || near) return;
    if (typeof IntersectionObserver === "undefined") {
      // Very old browsers: still load, but only after the page has settled.
      const id = setTimeout(() => setNear(true), 2500);
      return () => clearTimeout(id);
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [near]);

  return (
    <section className="rounded-3xl glass p-5" aria-labelledby="city-radar-heading" dir={dir}>
      <h2 id="city-radar-heading" className="text-sm font-semibold text-ink">{heading}</h2>
      <p className="mb-3 mt-1 text-[12px] leading-relaxed text-ink-dim">{intro}</p>
      <div ref={frameRef} className={RADAR_FRAME_CLASS} data-testid="city-radar-frame" style={{ background: "var(--color-bg-soft)" }}>
        {near && (
          <Suspense fallback={null}>
            <RadarCanvas lat={lat} lon={lon} cityName={cityName} bcp={bcp} labels={labels} />
          </Suspense>
        )}
      </div>
      <p className="mt-2 text-[10px] leading-relaxed text-ink-dim">
        Radar:{" "}
        <a href="https://www.rainviewer.com/" target="_blank" rel="noopener nofollow" className="underline decoration-dotted underline-offset-2 hover:text-ink-soft">
          RainViewer
        </a>{" "}
        · © OpenStreetMap, © CARTO
      </p>
    </section>
  );
}
