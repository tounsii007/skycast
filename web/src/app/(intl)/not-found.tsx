import { NotFoundView } from "@/components/seo/NotFoundView";

// Branded 404 for every notFound() raised inside the LOCALIZED tree (/de/weather/…,
// /ar/pollen/…). Mirrors app/(en)/not-found.tsx — a route group needs its own copy, and
// both are thin wrappers around the same client view so they cannot drift. A URL that
// matches no route at all is handled one level up, by app/global-not-found.tsx.
export default function NotFound() {
  return <NotFoundView />;
}
