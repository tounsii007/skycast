"use client";

import { useEffect, useState } from "react";
import { HoverArrow } from "@/components/ui/HoverArrow";
import Link from "next/link";
import { Flag } from "@/components/ui/Flag";

export interface Dest { slug: string; name: string; cc: string }

/** Fisher–Yates pick of `n` items. */
function pick(items: Dest[], n: number): Dest[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, Math.min(n, a.length));
}

/**
 * Grid of world-famous travel destinations that RE-SHUFFLES on every page load. SSR renders
 * a deterministic first slice (so crawlers get real internal links + no hydration mismatch),
 * then the client picks a fresh random subset on mount — a different set each refresh. Cards
 * re-key by slug so the staggered rise animation replays on each shuffle.
 */
export function ShuffledDestinations({ items, basePath, count = 12 }: { items: Dest[]; basePath: string; count?: number }) {
  const [list, setList] = useState<Dest[]>(() => items.slice(0, count));
  useEffect(() => {
    const frame = requestAnimationFrame(() => setList(pick(items, count)));
    return () => cancelAnimationFrame(frame);
  }, [items, count]);
  if (!list.length) return null;
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
      {list.map((d, i) => (
        <Link
          key={d.slug}
          href={`${basePath}/${d.slug}`}
          className="group animate-rise flex items-center gap-2 rounded-2xl bg-veil px-3 py-2.5 transition duration-200 hover:-translate-y-0.5 hover:bg-veil hover:ring-1 hover:ring-white/15"
          style={{ animationDelay: `${Math.min(i * 0.03, 0.3)}s` }}
        >
          <Flag code={d.cc} />
          {/* Zwei Zeilen statt drei Punkte — dieselbe Behandlung, die BestTimeHubView am
              24.09.2026 bekommen hat, mit derselben Begruendung: ein gekuerzter Reisezielname
              ist kein Reiseziel. Diese Liste auf den Detailseiten hatte sie nicht: bei 320 px
              zeigte sie „Fuerteve…" (49 px verloren), „Lanzaro…" (23 px) und „Mallorc…" (14 px),
              bei 390 px immer noch „Gran Cana…" (gemessen 03.10.2026 auf
              /de/best-time-to-visit/bali). `truncate` bleibt nicht als Bremse stehen, weil
              `line-clamp-2` den Ueberlauf selbst begrenzt. */}
          <span className="line-clamp-2 min-w-0 flex-1 hyphens-auto text-sm font-medium leading-snug text-ink">{d.name}</span>
          <HoverArrow className="size-3.5 shrink-0 text-ink-dim opacity-0 transition group-hover:opacity-100" />
        </Link>
      ))}
    </div>
  );
}
