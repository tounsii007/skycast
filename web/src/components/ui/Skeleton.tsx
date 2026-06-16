import { cn } from "@/lib/cn";

/**
 * Shared loading placeholder. A thin wrapper over the global `.skeleton`
 * shimmer (defined in globals.css) so the ~dozen hand-rolled loading states
 * read from one source. Size/shape come from `className` exactly as before
 * (e.g. `h-[260px]`, `rounded-3xl`), so adopting this changes nothing visually.
 */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("skeleton", className)} />;
}
