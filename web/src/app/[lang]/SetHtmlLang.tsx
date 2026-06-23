"use client";

import { useEffect } from "react";

/**
 * Sets <html lang> to the page's locale on localized /<lang>/ routes. App Router
 * allows only one <html> (the root layout, lang="en"), so a localized page can't
 * statically override it; this syncs documentElement.lang after hydration (which
 * Googlebot's renderer honours) and restores it on unmount. Pragmatic workaround
 * for the single-root-layout constraint.
 */
export function SetHtmlLang({ lang }: { lang: string }) {
  useEffect(() => {
    const prev = document.documentElement.lang;
    document.documentElement.lang = lang;
    return () => {
      document.documentElement.lang = prev;
    };
  }, [lang]);
  return null;
}
