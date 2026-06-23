"use client";

// On the EN SEO routes (weather / country / best-weather / air-quality / pollen), if the
// visitor's APP language is one of the localized SEO languages, send them to the existing
// /<lang>/… route — which is fully server-rendered in that language (title + body). This
// localizes the EN routes for the user without touching SEO: Googlebot (no saved locale →
// resolves to 'en') never redirects and keeps indexing the canonical EN page. No-ops on a
// route that's already /<lang>/…, and on EN/non-SEO app locales.
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useLocale } from "@/lib/i18n";
import { SEO_LANGS } from "@/lib/seo/i18n-seo";

const LOCALIZABLE = ["/weather/", "/country/", "/best-weather/", "/air-quality/", "/pollen/"];

export function LocaleRedirect() {
  const { code } = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  useEffect(() => {
    if (!(SEO_LANGS as readonly string[]).includes(code)) return; // 'en' / non-SEO locale → stay
    const p = pathname ?? "";
    const seg = p.split("/")[1] ?? "";
    if ((SEO_LANGS as readonly string[]).includes(seg)) return; // already on /<lang>/…
    if (!LOCALIZABLE.some((r) => p.startsWith(r))) return;
    router.replace(`/${code}${p}`);
  }, [code, pathname, router]);
  return null;
}
