"use client";
import { Star } from "lucide-react";
import { useSettings } from "@/components/providers/Settings";
import { cn } from "@/lib/utils";

// Star toggle for a city card. Lives inside the card's <Link>, so it stops the click from
// navigating and just flips the favorite (persisted; shown on the Orte page).
export function FavoriteStar({ slug, className = "" }: { slug: string; className?: string }) {
  const { favorites, toggleFavorite } = useSettings();
  const fav = favorites.includes(slug);
  return (
    <button
      type="button"
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleFavorite(slug); }}
      aria-label={fav ? "Remove favorite" : "Add favorite"}
      aria-pressed={fav}
      className={cn("grid h-7 w-7 place-items-center rounded-full text-white/70 backdrop-blur-sm transition hover:bg-black/25 hover:text-sun", className)}
    >
      <Star className={cn("h-4 w-4 transition", fav && "fill-sun text-sun")} />
    </button>
  );
}
