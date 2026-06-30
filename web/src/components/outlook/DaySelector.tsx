"use client";

import { m as motion } from "framer-motion";
import { useLocale } from "@/lib/i18n";

/**
 * Segmented control (Today / Tomorrow / +2) driving the map's selected day. Two
 * views — this and the OutlookStrip cards — write the same `value`, which just
 * re-renders the ONE shared map panel (no separate tabpanel per day). So these
 * are honest toggle buttons: role="group" + aria-pressed, NOT a tablist (which
 * would promise tabpanels that don't exist). A sliding brand indicator (framer
 * layoutId, which honors the global reducedMotion config) marks the active one.
 */
export function DaySelector({
  value,
  onChange,
  disabled,
}: {
  value: number;
  onChange: (i: number) => void;
  disabled?: boolean;
}) {
  const { t } = useLocale();
  const labels = [t("outlook.today"), t("outlook.tomorrow"), t("outlook.dayAfter")];

  return (
    <div
      role="group"
      aria-label={t("outlook.selectDay")}
      className="inline-flex items-center gap-1 rounded-2xl glass p-1"
    >
      {labels.map((label, i) => {
        const active = i === value;
        return (
          <button
            key={i}
            type="button"
            aria-pressed={active}
            disabled={disabled}
            onClick={() => onChange(i)}
            className={`relative rounded-xl px-3.5 py-1.5 text-sm font-semibold outline-none transition-colors disabled:opacity-50 ${
              active ? "text-[#06122a]" : "text-ink-soft hover:text-ink"
            }`}
          >
            {active && (
              <motion.span
                layoutId="outlook-day-indicator"
                className="absolute inset-0 -z-[1] rounded-xl bg-brand"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
            {label}
          </button>
        );
      })}
    </div>
  );
}
