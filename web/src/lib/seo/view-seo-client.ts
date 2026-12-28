"use client";

/**
 * DIE ANSICHTS-PROSA FUER DEN BROWSER — eine Sprachscheibe statt aller.
 *
 * WARUM (gemessen 12.10.2026, docs/pagespeed-plan-2026-10-12.md, B3/B13). `view-seo.ts` zieht
 * neun Sprachkorpora mit 2,1 MB Quelltext nach sich und ging ueber `ViewIntro`/`ViewFaq` als
 * geteiltes Chunk von 616 KiB brotli / 1.927 KiB roh in das HTML JEDER Ansichtsseite. Der Grund
 * war einzig dieser Rueckfall hier: auf einer un-praefixierten Ansicht (`/climate`) lokalisiert
 * `ViewIntro` den Text nach der Hydration auf die gespeicherte App-Sprache, und weil zur
 * Bauzeit nicht feststeht, welche das sein wird, musste JEDE mitgeliefert werden.
 *
 * WARUM DAS HIER OHNE HYDRATIONSRISIKO GEHT, und das ist die Bedingung, unter der faules
 * Nachladen ueberhaupt erlaubt ist (Plan P1-1): die Scheibe wird NUR auf den un-praefixierten
 * Ansichten gezogen, und dort steht im SSR-HTML Englisch — am ausgelieferten HTML nachgemessen.
 * Der erste Client-Render gibt darum unveraendert denselben englischen Text zuruck wie der
 * Server; die Uebersetzung kommt erst aus dem `useEffect` danach, genau wie bisher. Auf
 * /<lang>/<view> wird hier NICHTS geholt: dort reicht die Seite die fertige Fassung als Prop
 * herein, die lokalisierte Prosa steht im SSR-HTML und bleibt dort unberuehrt.
 *
 * Der Rueckfall ist still und richtig: solange die Scheibe fehlt (offline, 404, langsame
 * Leitung), bleibt der serverseitig gelieferte englische Text stehen — dasselbe, was
 * `viewIntro()` fuer eine fehlende Uebersetzung seit jeher tut.
 */
import { useEffect, useSyncExternalStore } from "react";
import { APP_VERSION } from "@/lib/version";
import type { ViewIntroContent, ViewFaqItem, ViewSeoSlice } from "./view-seo-types";

export type { ViewSeoSlice };

const SLICES = new Map<string, ViewSeoSlice>();
const INFLIGHT = new Set<string>();

let version = 0;
const listeners = new Set<() => void>();
const store = {
  subscribe: (fn: () => void) => {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  get: () => version,
  // Auf dem Server (und im ersten Client-Render) immer 0: der Server hat keine Scheibe, und
  // genau deshalb rendert beide Seiten denselben Prop-Text.
  server: () => 0,
};

function baseLang(locale: string): string {
  return locale.split("-")[0];
}

/** Eine geholte Scheibe einhaengen und jeden Leser neu zeichnen lassen. */
export function installViewSeoSlice(slice: ViewSeoSlice): void {
  SLICES.set(baseLang(slice.lang), slice);
  version += 1;
  for (const fn of listeners) fn();
}

/** Ist die Scheibe dieser Sprache schon da? (Fuer Tests und den Waechter.) */
export function hasViewSeoSlice(locale: string): boolean {
  return SLICES.has(baseLang(locale));
}

function fetchSlice(base: string): void {
  if (!base || base === "en" || SLICES.has(base) || INFLIGHT.has(base)) return;
  INFLIGHT.add(base);
  // `?v=` = die App-Version, aus demselben Grund wie bei /api/i18n und /api/place-names: die
  // Route antwortet `immutable, max-age=86400` auf einer URL, die sich zwischen zwei
  // Auslieferungen nicht aendert, und ein Browser behielte sonst die Scheibe von gestern.
  fetch(`/api/view-seo/${encodeURIComponent(base)}?v=${APP_VERSION}`)
    .then((r) => (r.ok ? (r.json() as Promise<ViewSeoSlice>) : Promise.reject(r.status)))
    .then((slice) => installViewSeoSlice(slice))
    .catch(() => {
      /* offline / 404 -> der englische Text vom Server bleibt stehen */
    })
    .finally(() => INFLIGHT.delete(base));
}

/**
 * Der Einleitungsabsatz dieser Ansicht in der aktiven App-Sprache — oder `fallback`, solange
 * die Scheibe nicht da ist.
 *
 * `locale` ist `undefined` auf den lokalisierten Routen: dort ist der Text serverseitig
 * festgelegt, es wird nichts geholt und nichts ueberschrieben.
 */
export function useViewIntroSlice(
  view: string,
  locale: string | undefined,
  fallback: ViewIntroContent | null,
): ViewIntroContent | null {
  const base = locale ? baseLang(locale) : "";
  useEffect(() => {
    if (base) fetchSlice(base);
  }, [base]);
  useSyncExternalStore(store.subscribe, store.get, store.server);
  if (!base || base === "en") return fallback;
  return SLICES.get(base)?.intro[view] ?? fallback;
}

/** Dasselbe fuer die FAQ. Heute ungenutzt — jede FAQ-Aufrufstelle ist serverseitig festgelegt. */
export function useViewFaqSlice(
  view: string,
  locale: string | undefined,
  fallback: ViewFaqItem[],
): ViewFaqItem[] {
  const base = locale ? baseLang(locale) : "";
  useEffect(() => {
    if (base) fetchSlice(base);
  }, [base]);
  useSyncExternalStore(store.subscribe, store.get, store.server);
  if (!base || base === "en") return fallback;
  return SLICES.get(base)?.faq[view] ?? fallback;
}
