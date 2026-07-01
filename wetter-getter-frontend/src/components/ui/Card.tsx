import { cn } from "@/lib/utils";

export function Card({
  className,
  hover = true,
  children,
  ...rest
}: React.HTMLAttributes<HTMLDivElement> & { hover?: boolean }) {
  return (
    <div
      className={cn("glass rounded-2xl", hover && "glass-hover", className)}
      {...rest}
    >
      {children}
    </div>
  );
}

export function CardTitle({ children, className, right }: { children: React.ReactNode; className?: string; right?: React.ReactNode }) {
  return (
    <div className={cn("flex items-center justify-between", className)}>
      <h3 className="text-sm font-semibold tracking-tight text-ink">{children}</h3>
      {right}
    </div>
  );
}

export function Metric({
  icon,
  label,
  value,
  sub,
  className,
}: {
  icon?: React.ReactNode;
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("glass glass-hover rounded-xl p-3.5", className)}>
      <div className="flex items-center gap-2 text-ink-muted">
        {icon}
        <span className="text-[11px] font-medium uppercase tracking-wide">{label}</span>
      </div>
      <div className="mt-1.5 text-lg font-semibold text-ink">{value}</div>
      {sub && <div className="text-xs text-ink-muted">{sub}</div>}
    </div>
  );
}
