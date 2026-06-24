import { NotFoundView } from "@/components/seo/NotFoundView";

// Branded 404 — rendered for unmatched URLs AND every notFound() in the SEO catch-alls
// (air-quality / pollen / compare / country / …), so a bad slug lands on a helpful,
// on-theme page instead of a bare default. The body is the client NotFoundView so its copy
// + links follow the app language (30 locales). Next returns the 404 status automatically.
export default function NotFound() {
  return <NotFoundView />;
}
