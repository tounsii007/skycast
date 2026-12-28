"use client";

// Interactive part of the /copilot view, split out of the route's page.tsx so the page
// itself can stay a SERVER component (and thus render ViewJsonLd + a crawlable intro/FAQ
// in the SSR HTML).
//
// DER CHAT STEHT JETZT IM AUSGELIEFERTEN HTML.
//
// Befund 11.10.2026, gemessen an der Produktion (v1.40.94): von /weather-copilot stand im
// HTML genau ein Satz des eigentlichen Bauteils, naemlich „Loading copilot…". Der Grund war
// nicht ein langsamer Abruf, sondern `useSearchParams`: auf einer STATISCH gerenderten Route
// kennt der Server die Suchparameter nicht, Next zeichnet beim Vorrendern deshalb den
// Fallback der naechsten Suspense-Grenze — und diese Grenze lag um den GANZEN Chat. Die
// Ueberschrift verspricht „Just ask in plain language", und das HTML enthielt kein
// Eingabefeld, keine Vorschlagsfrage und keinen Knopf.
//
// Die Grenze liegt jetzt um einen LESER, der nichts zeichnet. Sein Fallback ist `null`, also
// bleibt im HTML nichts von ihm uebrig; der Chat daneben wird normal mit-serverseitig
// gerendert — seine Woerter brauchen keine Daten, sie stehen laengst in allen 34 Sprachen
// (`cop.placeholder`, `prompt.*`).
//
// Warum nicht einfach `window.location.search` in einem Effekt: `?q=` ist auch ein
// IN-APP-Ziel (AiCard verweist auf /copilot?q=…), und bei einem Client-Wechsel aendert sich
// `window.location` ohne ein Ereignis, das ein Effekt mitbekaeme. `useSearchParams` ist
// dagegen reaktiv — es muss nur dort stehen, wo sein Suspense-Fallback nichts kostet. Der
// Leser schreibt in einen modulweiten Mini-Speicher, aus dem der Chat per
// `useSyncExternalStore` liest (dieselbe Bauform wie lib/use-hydrated).
import { Suspense, useEffect, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { CopilotChat } from "@/components/copilot/CopilotChat";

// The advice column (outdoor score, sunrise/sunset, clothing/activity/health/allergy) was
// removed from this view on request (11.09.2026) — the chat stands alone. The column itself
// (CopilotRecommendations) still serves the home dashboard and the city pages. Die Zusage,
// die sie beschrieb („Alongside answers it surfaces practical recommendations for your day"),
// stand danach noch einen Monat in 34 Sprachen im Einleitungsabsatz und ist am 11.10.2026
// gekuerzt worden — siehe lib/seo/hub-promise.guard.test.ts, Faehigkeit `recommendation-panel`.

let currentQuery: string | undefined;
const listeners = new Set<() => void>();
function publishQuery(q: string | undefined): void {
  if (q === currentQuery) return;
  currentQuery = q;
  for (const l of [...listeners]) l();
}
const queryStore = {
  subscribe(l: () => void) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
  get: () => currentQuery,
  /** Auf dem Server gibt es keine Suchparameter — und genau deshalb steht hier kein Fallback. */
  server: () => undefined as string | undefined,
};

/** Liest `?q=` und legt es in den Mini-Speicher. Zeichnet NICHTS, damit sein Fallback leer ist. */
function QueryReader() {
  const q = useSearchParams().get("q") ?? undefined;
  useEffect(() => {
    publishQuery(q);
  }, [q]);
  return null;
}

export function CopilotClient() {
  const initialQuery = useSyncExternalStore(queryStore.subscribe, queryStore.get, queryStore.server);
  return (
    <>
      <Suspense fallback={null}>
        <QueryReader />
      </Suspense>
      <CopilotChat initialQuery={initialQuery} />
    </>
  );
}
