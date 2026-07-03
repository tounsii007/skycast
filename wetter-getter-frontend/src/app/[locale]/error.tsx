"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { CloudAlert, RotateCw } from "lucide-react";
import { isLocale, type Locale } from "@/i18n/config";

// Segment error boundary. A transient server-side exception (an upstream weather API blip
// on a cold render, a DB pool hiccup) used to surface Next's raw white "Application error"
// screen. This catches it and offers a one-click retry — which re-renders the segment and,
// because the upstream is usually fine on the second try, just works. Also beacons the
// digest so recurring (non-transient) errors show up in /api/vitals server logs.
const TEXTS: Record<Locale, { title: string; message: string; retry: string }> = {
  de: { title: "Kurzzeitig nicht verfügbar", message: "Beim Laden gab es einen vorübergehenden Fehler. Bitte erneut versuchen.", retry: "Erneut versuchen" },
  en: { title: "Temporarily unavailable", message: "Something went wrong loading this. Please try again.", retry: "Try again" },
  fr: { title: "Temporairement indisponible", message: "Une erreur temporaire s'est produite. Veuillez réessayer.", retry: "Réessayer" },
  es: { title: "No disponible temporalmente", message: "Se produjo un error temporal. Inténtalo de nuevo.", retry: "Reintentar" },
  it: { title: "Temporaneamente non disponibile", message: "Si è verificato un errore temporaneo. Riprova.", retry: "Riprova" },
  nl: { title: "Tijdelijk niet beschikbaar", message: "Er ging iets mis bij het laden. Probeer het opnieuw.", retry: "Opnieuw proberen" },
  tr: { title: "Geçici olarak kullanılamıyor", message: "Yüklenirken geçici bir hata oluştu. Lütfen tekrar deneyin.", retry: "Tekrar dene" },
  ru: { title: "Временно недоступно", message: "Произошла временная ошибка. Попробуйте ещё раз.", retry: "Повторить" },
  el: { title: "Προσωρινά μη διαθέσιμο", message: "Παρουσιάστηκε προσωρινό σφάλμα. Δοκιμάστε ξανά.", retry: "Δοκιμή ξανά" },
  sv: { title: "Tillfälligt otillgänglig", message: "Något gick fel vid inläsningen. Försök igen.", retry: "Försök igen" },
  nb: { title: "Midlertidig utilgjengelig", message: "Noe gikk galt under lastingen. Prøv igjen.", retry: "Prøv igjen" },
  fi: { title: "Tilapäisesti pois käytöstä", message: "Lataamisessa tapahtui tilapäinen virhe. Yritä uudelleen.", retry: "Yritä uudelleen" },
  pl: { title: "Chwilowo niedostępne", message: "Wystąpił tymczasowy błąd podczas ładowania. Spróbuj ponownie.", retry: "Spróbuj ponownie" },
  pt: { title: "Temporariamente indisponível", message: "Ocorreu um erro temporário ao carregar. Tente novamente.", retry: "Tentar de novo" },
  get "en-us"() { return this.en; },
};

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const pathname = usePathname() ?? "/de";
  const seg = pathname.split("/")[1] ?? "de";
  const locale: Locale = isLocale(seg) ? seg : "de";
  const t = TEXTS[locale];

  useEffect(() => {
    // The server-side stack is captured by instrumentation.ts → onRequestError (persisted to
    // the server_errors table + docker logs). Here we just surface the digest in the browser
    // console so a support report can be cross-referenced with the server log.
    console.error("[error boundary]", error.digest ?? "no-digest", error.message);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center text-center">
      <CloudAlert className="h-16 w-16 text-ink-muted" />
      <h1 className="mt-4 text-2xl font-bold text-ink">{t.title}</h1>
      <p className="mt-2 text-ink-muted">{t.message}</p>
      <button
        onClick={reset}
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:brightness-110"
      >
        <RotateCw className="h-4 w-4" /> {t.retry}
      </button>
    </div>
  );
}
