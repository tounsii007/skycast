import { cn } from "@/lib/utils";

// The in-app brand logo — the shared tropical app icon (/icon.svg), so the header logo,
// the browser-tab favicon and the installed PWA icon are pixel-identical. Decorative
// (alt=""): the "WetterGetter.de" wordmark next to it carries the accessible name.
export function BrandMark({ className }: { className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/icon.svg" alt="" className={cn("rounded-xl", className)} />;
}
