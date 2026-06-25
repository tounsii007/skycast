"use client";

// Menu entry for Compare: the bare /compare route lands here and redirects to a live
// comparison of the USER's current city vs a random European capital — so "Compare"
// in the menu always opens something relevant to where they are (e.g. Marburg vs
// Paris). From there the in-page pickers let them swap either city. Reads the saved
// place from storage first (cold-load safe) and builds slug tokens with the
// client-safe slugify (NOT lib/seo/locations, which pulls the 50 MB world dataset).
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLocation, PLACE_KEY } from "@/lib/location-context";
import { slugify } from "@/lib/slug";
import type { GeoPlace } from "@/lib/types";

// Well-known European capitals whose English name slugifies to a token
// resolveCityLoose() resolves server-side. The user's city is compared against a
// random one of these (never itself).
const EURO_CAPITALS = [
  "Paris", "Berlin", "Madrid", "Rome", "Vienna", "Amsterdam", "Lisbon", "Prague",
  "Athens", "Warsaw", "Budapest", "Brussels", "Copenhagen", "Stockholm", "Dublin",
  "Oslo", "Helsinki", "London",
];

export function CompareRedirect() {
  const { place } = useLocation();
  const router = useRouter();
  const [label, setLabel] = useState(place.name);

  useEffect(() => {
    // Authoritative saved place first (cold load may still hold the default for a tick).
    let p: GeoPlace = place;
    try {
      const saved = localStorage.getItem(PLACE_KEY);
      if (saved) p = JSON.parse(saved) as GeoPlace;
    } catch {
      /* use context place */
    }
    setLabel(p.name);
    const mine = slugify(p.name || "") || "london";
    // Random European capital that isn't the user's own city.
    const pool = EURO_CAPITALS.filter((c) => slugify(c) !== mine);
    const other = slugify(pool[Math.floor(Math.random() * pool.length)] ?? "Paris");
    router.replace(`/compare/${mine}-vs-${other}`);
  }, [place, router]);

  return (
    <div className="flex min-h-[55vh] flex-col items-center justify-center gap-3 text-center">
      <div className="size-8 animate-spin rounded-full border-2 border-white/15 border-t-brand" aria-hidden="true" />
      <p className="text-sm text-ink-dim">{label}</p>
    </div>
  );
}
