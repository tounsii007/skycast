"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSettings } from "./Settings";
import { isLocale } from "@/i18n/config";
import { localeForCountry } from "@/i18n/locale-order";

// First-visit language auto-selection. When the visitor's country is known (from the detected
// location) and they have NOT picked a language manually, switch the UI to the country's best
// language once — Germany → Deutsch, Maghreb → Français, USA → English (US), etc. A manual
// choice (wg-lang-explicit) or a same-session run stops it, so it never fights the user.
export function AutoLocale({ locale }: { locale: string }) {
  const { location } = useSettings();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    try {
      if (localStorage.getItem("wg-lang-explicit")) return; // user chose a language → respect it
      if (sessionStorage.getItem("wg-lang-auto")) return;    // at most once per session
    } catch { /* private mode → just proceed */ }
    const cc = location?.cc;
    if (!cc) return; // country unknown yet → wait for detection
    const target = localeForCountry(cc);
    try { sessionStorage.setItem("wg-lang-auto", "1"); } catch { /* ignore */ }
    if (!target || target === locale) return;
    const parts = pathname.split("/");
    if (isLocale(parts[1] ?? "")) parts[1] = target; else parts.splice(1, 0, target);
    const qs = typeof window !== "undefined" ? window.location.search : "";
    router.replace((parts.join("/") || `/${target}`) + qs, { scroll: false });
  }, [location?.cc, locale, pathname, router]);

  return null;
}
