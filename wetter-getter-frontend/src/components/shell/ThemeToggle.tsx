"use client";
import { useSettings } from "@/components/providers/Settings";
import { cn } from "@/lib/utils";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle({ label }: { label: string }) {
  const { theme, setTheme } = useSettings();
  const isLight = theme === "light";
  return (
    <div className="flex items-center justify-between">
      <span className="flex items-center gap-2 text-sm text-ink-muted">
        {isLight ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        {label}
      </span>
      <button
        role="switch"
        aria-checked={!isLight}
        onClick={() => setTheme(isLight ? "dark" : "light")}
        className={cn(
          "relative h-6 w-11 rounded-full border border-white/10 transition",
          isLight ? "bg-white/20" : "bg-primary"
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-4.5 w-4.5 rounded-full bg-white shadow transition-transform",
            "h-[18px] w-[18px]",
            isLight ? "translate-x-1" : "translate-x-[22px]"
          )}
        />
      </button>
    </div>
  );
}
