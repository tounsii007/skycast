// SSR crawlable trust/link footer shared by the legal pages (about, contact, imprint,
// privacy). These are single English routes with a client-localized body — thin on
// crawlable content and weakly interlinked. This block gives them a real internal-link
// backbone: the sibling trust pages (E-E-A-T cluster) plus the main entry hubs, so each
// legal page is one click from the rest of the site. Pure server-rendered links — no
// data fetch, no client cost. English copy (these routes canonicalise to English).
import Link from "next/link";

type LinkItem = { href: string; label: string };

const TRUST: LinkItem[] = [
  { href: "/about", label: "About & methodology" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy policy" },
  { href: "/imprint", label: "Imprint" },
];

const EXPLORE: LinkItem[] = [
  { href: "/", label: "Home" },
  { href: "/countries", label: "Weather by country" },
  { href: "/cities", label: "Cities directory" },
  { href: "/map", label: "Live radar map" },
  { href: "/severe", label: "Severe weather" },
  { href: "/pro", label: "Weathervio Pro" },
];

export function LegalLinks({ current }: { current: string }) {
  const trust = TRUST.filter((l) => l.href !== `/${current}`);
  return (
    <section aria-labelledby="legal-links" className="mt-8 grid gap-4 border-t border-[var(--color-border)] pt-6">
      <h2 id="legal-links" className="sr-only">More on Weathervio</h2>
      <nav aria-label="Legal &amp; trust" className="grid gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">Legal &amp; trust</h3>
        <div className="flex flex-wrap gap-2">
          {trust.map((l) => (
            <Link key={l.href} href={l.href}
              className="rounded-full glass px-3 py-1 text-xs font-medium text-ink transition hover:bg-veil">
              {l.label}
            </Link>
          ))}
        </div>
      </nav>
      <nav aria-label="Explore Weathervio" className="grid gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">Explore Weathervio</h3>
        <div className="flex flex-wrap gap-2">
          {EXPLORE.map((l) => (
            <Link key={l.href} href={l.href}
              className="rounded-full glass px-3 py-1 text-xs font-medium text-ink transition hover:bg-veil">
              {l.label}
            </Link>
          ))}
        </div>
      </nav>
    </section>
  );
}
