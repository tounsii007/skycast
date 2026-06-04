import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

interface Props {
  children: ReactNode;
  className?: string;
  strong?: boolean;
  sheen?: boolean;
  padded?: boolean;
  style?: CSSProperties;
}

export function GlassCard({
  children,
  className,
  strong = false,
  sheen = true,
  padded = true,
  style,
}: Props) {
  return (
    <div
      style={style}
      className={cn(
        "relative overflow-hidden rounded-3xl",
        strong ? "glass-strong" : "glass",
        sheen && "sheen",
        padded && "p-5",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function CardLabel({ children }: { children: ReactNode }) {
  return (
    <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-dim">
      {children}
    </div>
  );
}
