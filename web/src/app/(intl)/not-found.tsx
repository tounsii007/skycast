import { NotFoundView } from "@/components/seo/NotFoundView";

// Branded 404 for every notFound() raised inside the LOCALIZED tree (/de/weather/…,
// /ar/pollen/…). Mirrors app/(en)/not-found.tsx — a route group needs its own copy, and
// both are thin wrappers around the same client view so they cannot drift. A URL that
// matches no route at all is handled one level up, by app/global-not-found.tsx.
//
// Auch hier war der HTTP-Status 200, nicht 404 — app/(intl)/[lang]/loading.tsx legte dieselbe
// Suspense-Grenze um diese Gruppe. Die vollstaendige Begruendung samt Messung steht im Kopf
// von app/(en)/not-found.tsx; geprueft 23.09.2026 auch fuer /de/weather/… (200 + noindex).
// UPDATE 28.12.2026: keine loading.tsx mehr im Baum — Status live neu messen, siehe (en).
export default function NotFound() {
  return <NotFoundView />;
}
