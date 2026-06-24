import Link from "next/link";
import { CloudOff, Home, Search, Globe2, Plane } from "lucide-react";

// Branded 404 — rendered for unmatched URLs AND every notFound() in the SEO catch-alls
// (air-quality / pollen / compare / weather / country …), so a bad slug lands on a helpful,
// on-theme page instead of a bare default. Server component; CSS-only entrance, reduced-
// motion-safe via the global block. Next returns the 404 status automatically.
const LINKS = [
  { href: "/", label: "Dashboard", Icon: Home },
  { href: "/search", label: "Search a city", Icon: Search },
  { href: "/countries", label: "Browse countries", Icon: Globe2 },
  { href: "/travel", label: "Travel", Icon: Plane },
] as const;

export default function NotFound() {
  return (
    <div className="flex min-h-[62vh] flex-col items-center justify-center gap-6 px-4 pb-12 text-center">
      <div className="animate-rise grid size-20 place-items-center rounded-3xl glass">
        <CloudOff className="size-9 text-ink-dim" strokeWidth={1.25} aria-hidden="true" />
      </div>

      <div className="animate-rise" style={{ animationDelay: "0.07s" }}>
        <h1 className="bg-gradient-to-b from-ink to-ink-dim bg-clip-text text-6xl font-bold tracking-tight text-transparent sm:text-7xl">404</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-soft">
          This forecast drifted off the map. The page you&rsquo;re looking for doesn&rsquo;t exist — but
          the weather everywhere else is just a click away.
        </p>
      </div>

      <div className="animate-rise flex flex-wrap items-center justify-center gap-2" style={{ animationDelay: "0.14s" }}>
        {LINKS.map(({ href, label, Icon }) => (
          <Link
            key={href}
            href={href}
            className="inset-surface inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.06] hover:text-ink hover:ring-1 hover:ring-brand/30"
          >
            <Icon className="size-4" aria-hidden="true" />
            {label}
          </Link>
        ))}
      </div>
    </div>
  );
}
