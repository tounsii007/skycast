"use client";

// Localized body of the branded 404 (app/not-found.tsx). Client component so the message +
// onward links follow the app language (useLocale) — consistent with the rest of the app's
// 30-locale UI. SSR/static prerender renders the default 'en'; the client localizes after
// mount. Reduced-motion-safe via the global block (.animate-rise).
import Link from "next/link";
import { CloudOff, Globe2, Home, Plane, Search } from "lucide-react";
import { useLocale } from "@/lib/i18n";

export function NotFoundView() {
  const { t } = useLocale();
  const links = [
    { href: "/", label: t("nav.overview"), Icon: Home },
    { href: "/search", label: t("nf.search"), Icon: Search },
    { href: "/countries", label: t("nav.countries"), Icon: Globe2 },
    { href: "/travel", label: t("nav.travel"), Icon: Plane },
  ];
  return (
    <div className="flex min-h-[62vh] flex-col items-center justify-center gap-6 px-4 pb-12 text-center">
      <div className="animate-rise grid size-20 place-items-center rounded-3xl glass">
        <CloudOff className="size-9 text-ink-dim" strokeWidth={1.25} aria-hidden="true" />
      </div>

      <div className="animate-rise" style={{ animationDelay: "0.07s" }}>
        <h1 className="bg-gradient-to-b from-ink to-ink-dim bg-clip-text text-6xl font-bold tracking-tight text-transparent sm:text-7xl">404</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-soft">{t("nf.body")}</p>
      </div>

      <div className="animate-rise flex flex-wrap items-center justify-center gap-2" style={{ animationDelay: "0.14s" }}>
        {links.map(({ href, label, Icon }) => (
          <Link
            key={href}
            href={href}
            className="inset-surface inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.06] hover:text-ink hover:ring-1 hover:ring-brand/30"
          >
            <Icon className="size-4" aria-hidden="true" />
            {label}
          </Link>
        ))}
      </div>
    </div>
  );
}
