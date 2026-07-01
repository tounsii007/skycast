"use client";
import { useSettings } from "@/components/providers/Settings";

// Renders a Celsius value honouring the user's °C/°F preference. Server components pass
// raw Celsius; this thin client wrapper converts on the fly so the settings toggle works
// across statically-rendered pages without refetching.
export function Temp({ c, withUnit = false, className }: { c: number; withUnit?: boolean; className?: string }) {
  const { unit } = useSettings();
  const v = unit === "f" ? c * 9 / 5 + 32 : c;
  return <span className={className}>{Math.round(v)}°{withUnit ? (unit === "f" ? "F" : "C") : ""}</span>;
}
