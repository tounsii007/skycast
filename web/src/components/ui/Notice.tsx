import type { ReactNode } from "react";
import { Info, TriangleAlert } from "lucide-react";
import { ACCENTS, tint } from "@/lib/colors";
import { cn } from "@/lib/cn";

/**
 * DER HINWEISKASTEN der Ansichten — "Modellwert, keine amtliche Warnung", "ERA5-Reanalyse",
 * "Langfrist-Orientierung" (22.09.2026).
 *
 * Es gab ihn in drei Fassungen: mit festen Tailwind-Farben (`border-sky-400/20 bg-sky-400/[0.06]`
 * und `text-sky-300/90`, `…amber-…`), die fuer dunkles Glas gewaehlt waren und im hellen Modus als
 * blasser Hellblau-Text auf Weiss standen; und auf der Hochwasserseite mit einem Emoji (⚠️) statt
 * eines Symbols. Hier ist er einmal gebaut: Theme-Tokens (info/warn), ein Lucide-Symbol in der
 * Strichstaerke der App, dieselbe Rundung wie die Unterkacheln.
 */
export function Notice({
  tone = "info",
  title,
  children,
  className,
  role,
}: {
  tone?: "info" | "warn";
  /** Optional fett ueber dem Text (Hochwasser: "Modellgestuetzte Orientierung …"). */
  title?: ReactNode;
  children: ReactNode;
  className?: string;
  role?: "note" | "alert";
}) {
  const c = tone === "warn" ? ACCENTS.warn : ACCENTS.info;
  const Icon = tone === "warn" ? TriangleAlert : Info;
  return (
    <div
      role={role}
      className={cn("flex items-start gap-2.5 rounded-[1rem] px-4 py-3 text-xs leading-relaxed text-ink-soft", className)}
      style={{ background: tint(c, 7), boxShadow: `inset 0 0 0 1px ${tint(c, 22)}` }}
    >
      <Icon className="mt-0.5 size-4 shrink-0" style={{ color: c }} strokeWidth={1.9} aria-hidden="true" />
      <div className="min-w-0">
        {title && <div className="text-sm font-semibold text-ink">{title}</div>}
        <div className={title ? "mt-1 text-[13px]" : undefined}>{children}</div>
      </div>
    </div>
  );
}
