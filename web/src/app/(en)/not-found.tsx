import { NotFoundView } from "@/components/seo/NotFoundView";

// Branded 404 for every notFound() raised inside the ENGLISH tree — the SEO catch-alls
// (air-quality / pollen / compare / country / …) — so a bad slug lands on a helpful,
// on-theme page instead of a bare default. The body is the client NotFoundView so its copy
// + links follow the app language (34 locales). Next returns the 404 status automatically.
//
// Mirrored by app/(intl)/not-found.tsx: with two root layouts each route group needs its
// own copy. A URL that matches no route at all has no group, and is handled by
// app/global-not-found.tsx.
export default function NotFound() {
  return <NotFoundView />;
}
