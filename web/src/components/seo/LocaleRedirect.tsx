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

// Prefixes match the leaf pages (/beach/<slug>). The bare index hubs /beach and /ski are
// intentionally NOT redirected — they client-localize to the app language in place (like
// /cities), so they must stay on their own URL rather than bounce to /<lang>/…. Leaf pages
// (/beach/<slug>, /ski/<slug>) are still server-rendered per language, so they redirect.
const LOCALIZABLE = ["/weather/", "/country/", "/best-weather/", "/air-quality/", "/pollen/", "/beach-weather/", "/ski-weather/", "/weather-news/"];
// /weather-news moved out of the proxy's language-redirect set when it became a native SEO
// subtree (the un-prefixed URL is now the x-default and must answer 200 for everyone, including
// Googlebot). A visitor with an SEO language still belongs on the localized twin, so the client
// takes over that job here — which is the same division of labour /weather/ has always had.
const LOCALIZABLE_EXACT: string[] = ["/weather-news"];

export function LocaleRedirect() {
  const { code, setCode } = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  useEffect(() => {
    const p = pathname ?? "";
    const seg = p.split("/")[1] ?? "";
    // URL → app language: on a /<lang>/… route the URL's language is the source of
    // truth, so editing the browser URL (or any nav between languages) switches the
    // whole app to it — keeping the picker + every client island in sync with the page.
    if ((SEO_LANGS as readonly string[]).includes(seg)) {
      if (seg !== code) setCode(seg);
      return;
    }
    // EN (un-prefixed) route + a localized saved language → go to the /<lang>/… route.
    if (!(SEO_LANGS as readonly string[]).includes(code)) return; // 'en' / non-SEO locale → stay
    if (!LOCALIZABLE.some((r) => p.startsWith(r)) && !LOCALIZABLE_EXACT.includes(p)) return;
    router.replace(`/${code}${p}`);
  }, [code, pathname, router, setCode]);
  return null;
}
