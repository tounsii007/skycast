"use client";

// Tiny client islands for the (otherwise server-rendered) MajorCitiesTable, so the header's
// °C/°F toggle also drives this table. Only the temperature FIGURES and the unit badge are
// client — the table structure, city names, flags and localized conditions stay in the SSR
// HTML. Server renders metric (the provider's default), matching the pre-hydration client
// state, so there is no hydration mismatch; the mount effect then swaps to the user's unit.
import { useLocation } from "@/lib/location-context";
import { fmtTemp } from "@/lib/units";
import type { CSSProperties } from "react";

/** A single temperature, stored in °C, displayed in the active unit system. */
export function CityTemp({ celsius, className, style }: { celsius: number; className?: string; style?: CSSProperties }) {
  const { units } = useLocation();
  return (
    <span className={className} style={style}>
      {fmtTemp(celsius, units, true)}
    </span>
  );
}

/** The "°C"/"°F" hint next to the caption, kept in sync with the active unit system. */
export function UnitBadge({ className }: { className?: string }) {
  const { units } = useLocation();
  return <span className={className}>{units === "imperial" ? "°F" : "°C"}</span>;
}
