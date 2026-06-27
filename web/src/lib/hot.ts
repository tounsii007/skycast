import type { CSSProperties } from "react";
import { ACCENTS } from "@/lib/colors";

// A daily high / current temperature at or above this (in °C) is treated as dangerously hot
// and rendered RED + pulsing like an alarm (the .weathervio-alarm class in globals.css, which is
// reduced-motion-safe). Always pass the raw CELSIUS value — BEFORE any °F unit conversion.
export const HOT_C = 33;

export const isHotC = (c: number) => Number.isFinite(c) && c >= HOT_C;

/** Merge the blinking-alarm class onto a temperature element when its value is hot.
 *  Call as hotCls(baseClasses, tempC). */
export const hotCls = (base: string, tempC: number) => (isHotC(tempC) ? `${base} weathervio-alarm`.trim() : base);

/** Inline red colour for a hot temperature (overrides the base text colour); else undefined. */
export const hotStyle = (tempC: number): CSSProperties | undefined => (isHotC(tempC) ? { color: ACCENTS.bad } : undefined);
