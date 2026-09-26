import Link from "next/link";

export interface Crumb {
  label: string;
  /** Omit on the LAST (current-page) crumb — it renders as a non-link with aria-current. */
  href?: string;
}

/**
 * Accessible breadcrumb trail rendered as a semantic ordered list (`<nav><ol><li>`)
 * with `aria-current="page"` on the leaf — replaces the ad-hoc inline `<nav>` of
 * `<Link>`/`<span>` separators the SEO views used, which lacked list semantics and
 * Google's recommended visible-breadcrumb markup. The matching BreadcrumbList JSON-LD
 * is still emitted separately by each page (via trailLd).
 */
export function Breadcrumb({ items, ariaLabel }: { items: Crumb[]; ariaLabel: string }) {
  return (
    <nav className="text-xs text-ink-dim" aria-label={ariaLabel}>
      <ol className="flex flex-wrap items-center">
        {items.map((it, i) => (
          <li key={i} className="flex items-center">
            {i > 0 && <span className="mx-1.5 text-ink-dim/70" aria-hidden="true">/</span>}
            {it.href ? (
              <Link
                href={it.href}
                className="crumb-link"
              >
                {it.label}
              </Link>
            ) : (
              <span className="capitalize" aria-current="page">{it.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
