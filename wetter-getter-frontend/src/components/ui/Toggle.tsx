"use client";
import { cn } from "@/lib/utils";

// Single source of truth for every on/off switch. iOS-style: the knob sits fully
// inside the track with even padding, smooth spring, primary gradient when on.
export function Toggle({
  on,
  onChange,
  label,
  disabled = false,
}: {
  on: boolean;
  onChange: (v: boolean) => void;
  label?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className={cn(
        "relative inline-flex h-[26px] w-[46px] shrink-0 items-center rounded-full p-[3px] transition-colors duration-300 outline-none",
        "focus-visible:ring-2 focus-visible:ring-cyan/40",
        on
          ? "bg-gradient-to-r from-primary to-cyan shadow-[0_0_14px_rgba(37,99,235,0.45)]"
          : "bg-white/15 hover:bg-white/20",
        disabled && "cursor-not-allowed opacity-50"
      )}
    >
      <span
        className={cn(
          "pointer-events-none block h-5 w-5 rounded-full bg-white shadow-md transition-transform duration-300 ease-[cubic-bezier(0.22,1.4,0.4,1)]",
          on ? "translate-x-[20px]" : "translate-x-0"
        )}
      />
    </button>
  );
}
