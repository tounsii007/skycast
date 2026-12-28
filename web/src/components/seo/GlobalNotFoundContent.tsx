"use client";

import { useEffect, useSyncExternalStore } from "react";
import copy from "@/lib/not-found-copy.json";

export function notFoundLanguage(path: string, preference = ""): keyof typeof copy {
  const supported = (value: string) => {
    const code = value.toLowerCase().split(/[-_]/)[0];
    return Object.hasOwn(copy, code) ? code as keyof typeof copy : null;
  };
  return supported(path.split("/")[1] ?? "") ?? supported(preference) ?? "en";
}

const localeStore = {
  subscribe(change: () => void) {
    window.addEventListener("storage", change);
    return () => window.removeEventListener("storage", change);
  },
  get() {
    let preference = "";
    try { preference = decodeURIComponent(document.cookie.match(/(?:^|;\s*)weathervio\.locale=([^;]+)/)?.[1] ?? "") || localStorage.getItem("weathervio.locale") || ""; } catch {}
    return notFoundLanguage(location.pathname, preference);
  },
  server: () => "en" as const,
};

/** A minimal error shell works without application providers, weather or a router. */
export function GlobalNotFoundContent() {
  const lang = useSyncExternalStore(localeStore.subscribe, localeStore.get, localeStore.server);
  const text = copy[lang];
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" || lang === "fa" ? "rtl" : "ltr";
  }, [lang]);
  const href = (path: string) => lang === "en" ? path : `/${lang}${path === "/" ? "" : path}`;
  // The ids + suppressHydrationWarning exist for the pre-paint script in
  // GlobalNotFoundDocument: it localizes text/hrefs from the path language
  // before first paint (SSR itself is English — global-not-found gets no
  // params), and React must not treat that early swap as a hydration error.
  return <>
    <header className="nf-brand"><a id="nf-home" href={href("/")} suppressHydrationWarning>Weathervio</a></header>
    <main className="nf-main">
      <p className="nf-code" aria-hidden="true">404</p>
      <h1>404</h1>
      <p className="nf-body" id="nf-body" suppressHydrationWarning>{text["nf.body"]}</p>
      <div className="nf-links">
        <a id="nf-overview" href={href("/")} suppressHydrationWarning>{text["nav.overview"]}</a>
        <a id="nf-search" href={href("/search")} suppressHydrationWarning>{text["nf.search"]}</a>
        <a id="nf-countries" href={href("/weather-countries")} suppressHydrationWarning>{text["nav.countries"]}</a>
        <a id="nf-travel" href={href("/travel-weather")} suppressHydrationWarning>{text["nav.travel"]}</a>
      </div>
    </main>
  </>;
}
