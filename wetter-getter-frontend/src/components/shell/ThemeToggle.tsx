"use client";
import { useSettings } from "@/components/providers/Settings";
import { Toggle } from "@/components/ui/Toggle";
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
      <Toggle on={!isLight} onChange={(v) => setTheme(v ? "dark" : "light")} label={label} />
    </div>
  );
}
