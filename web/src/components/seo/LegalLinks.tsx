// SSR crawlable trust/link footer shared by the legal pages (about, contact, imprint,
// privacy). These are single English routes PLUS /<lang>/… twins with a client-localized
// body — thin on crawlable content and weakly interlinked. This block gives them a real
// internal-link backbone: the sibling trust pages (E-E-A-T cluster) plus the main entry
// hubs, so each legal page is one click from the rest of the site. Pure server-rendered
// links — no data fetch, no client cost.
//
// Localized: on a /<lang>/… twin, labels resolve through the shared LINK_LABEL_KEY map (keys
// already ship in all 34 languages) and the hrefs are language-prefixed, so a German legal
// page links on to German pages instead of leaking the cluster to the English twin.
import Link from "next/link";
import { LEGAL_TRUST, LEGAL_EXPLORE, LINK_LABEL_KEY } from "@/lib/seo/internal-links";
import { tstr as translate } from "@/lib/i18n-server";
import { hubStrings } from "@/lib/seo/hub-i18n";
import { legalT } from "@/lib/legal-i18n";
import { SEO_LANGS } from "@/lib/seo/i18n-seo";

export function LegalLinks({ current, lang }: { current: string; lang?: string }) {
  const l = lang && (SEO_LANGS as readonly string[]).includes(lang) ? lang : "en";
  const prefix = l === "en" ? "" : `/${l}`;
  const hub = hubStrings(l);
  // The three string tables are separate by design; the key prefix doesn't say which owns a
  // key — so try each in turn and fall back to the English label rather than rendering a raw key.
  const labelOf = (href: string, fallback: string) => {
    const key = LINK_LABEL_KEY[href];
    if (!key) return fallback;
    for (const resolve of [() => translate(l, key), () => hub(key), () => legalT(l, key)]) {
      const out = resolve();
      if (out && out !== key) return out;
    }
    return fallback;
  };

  const trust = LEGAL_TRUST.filter((x) => x.href !== `/${current}`);
  const legalHeading = legalT(l, "foot.legal");
  const exploreHeading = translate(l, "foot.explore");

  return (
    <section aria-labelledby="legal-links" className="mt-8 grid gap-4 border-t border-[var(--color-border)] pt-6">
      <h2 id="legal-links" className="sr-only">Weathervio</h2>
      <nav aria-label={legalHeading} className="grid gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">{legalHeading}</h3>
        <div className="flex flex-wrap gap-2">
          {trust.map((x) => (
            <Link key={x.href} href={`${prefix}${x.href}`}
              className="rounded-full glass px-3 py-1 text-xs font-medium text-ink transition hover:bg-veil">
              {labelOf(x.href, x.label)}
            </Link>
          ))}
        </div>
      </nav>
      <nav aria-label={exploreHeading} className="grid gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">{exploreHeading}</h3>
        <div className="flex flex-wrap gap-2">
          {LEGAL_EXPLORE.map((x) => (
            <Link key={x.href} href={`${prefix}${x.href}`}
              className="rounded-full glass px-3 py-1 text-xs font-medium text-ink transition hover:bg-veil">
              {labelOf(x.href, x.label)}
            </Link>
          ))}
        </div>
      </nav>
    </section>
  );
}
