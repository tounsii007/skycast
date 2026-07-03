"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CloudOff, Home } from "lucide-react";
import { isLocale, type Locale } from "@/i18n/config";

const TEXTS: Record<Locale, { message: string; home: string }> = {
  de: { message: "Diese Seite gibt es nicht — vielleicht ist sie im Nebel verschwunden.", home: "Zur Startseite" },
  en: { message: "This page doesn't exist — maybe it vanished into the fog.", home: "Back to home" },
  fr: { message: "Cette page n'existe pas — elle s'est peut-être perdue dans le brouillard.", home: "Retour à l'accueil" },
  es: { message: "Esta página no existe. Quizá se perdió en la niebla.", home: "Volver al inicio" },
  it: { message: "Questa pagina non esiste. Forse è svanita nella nebbia.", home: "Torna alla home" },
  nl: { message: "Deze pagina bestaat niet. Misschien is ze in de mist verdwenen.", home: "Terug naar home" },
  tr: { message: "Bu sayfa mevcut değil. Belki de siste kayboldu.", home: "Ana sayfaya dön" },
  ru: { message: "Такой страницы нет. Возможно, она растворилась в тумане.", home: "На главную" },
  el: { message: "Αυτή η σελίδα δεν υπάρχει. Ίσως χάθηκε στην ομίχλη.", home: "Πίσω στην αρχική" },
  sv: { message: "Den här sidan finns inte. Den kanske försvann i dimman.", home: "Till startsidan" },
  nb: { message: "Denne siden finnes ikke. Kanskje den forsvant i tåka.", home: "Til forsiden" },
  fi: { message: "Tätä sivua ei ole olemassa. Ehkä se katosi sumuun.", home: "Etusivulle" },
  pl: { message: "Ta strona nie istnieje. Może rozpłynęła się we mgle.", home: "Na stronę główną" },
  pt: { message: "Esta página não existe. Talvez se tenha dissipado no nevoeiro.", home: "Voltar à página inicial" },
  get "en-us"() { return this.en; },
};

export default function NotFound() {
  // not-found gets no params — derive the locale from the URL so the message
  // matches the language the visitor was browsing in.
  const pathname = usePathname() ?? "/de";
  const seg = pathname.split("/")[1] ?? "de";
  const locale: Locale = isLocale(seg) ? seg : "de";
  const t = TEXTS[locale];

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center text-center">
      <CloudOff className="h-16 w-16 text-ink-muted" />
      <h1 className="mt-4 text-3xl font-bold text-ink">404</h1>
      <p className="mt-2 text-ink-muted">{t.message}</p>
      <Link
        href={`/${locale}`}
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:brightness-110"
      >
        <Home className="h-4 w-4" /> {t.home}
      </Link>
    </div>
  );
}
