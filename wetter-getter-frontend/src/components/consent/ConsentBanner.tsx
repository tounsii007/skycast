"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Cookie, ChevronDown } from "lucide-react";
import { readConsent, writeConsent, applyConsent } from "@/lib/consent/consent";
import { cn } from "@/lib/utils";

// First-party consent banner driving Google Consent Mode v2. Shows once until a choice is
// made (stored in localStorage); reopenable via window.wgOpenConsent() for a footer link.
// Client-only + mount-gated so there is no SSR/hydration mismatch and no layout shift (it
// overlays, it doesn't push content). Styled like the app's cards — calm, not aggressive.

type Strings = {
  title: string; body: string; acceptAll: string; rejectAll: string; settings: string;
  save: string; necessary: string; necessaryHint: string; analytics: string;
  analyticsHint: string; marketing: string; marketingHint: string;
};

const T: Record<string, Strings> = {
  de: { title: "Wir respektieren deine Privatsphäre", body: "Wir nutzen Cookies für den Betrieb der Seite und – mit deiner Zustimmung – für Statistik und Werbung. Du kannst frei wählen.", acceptAll: "Alle akzeptieren", rejectAll: "Ablehnen", settings: "Einstellungen", save: "Auswahl speichern", necessary: "Notwendig", necessaryHint: "Für den Betrieb der Seite erforderlich. Immer aktiv.", analytics: "Statistik", analyticsHint: "Anonyme Nutzungsmessung zur Verbesserung der App.", marketing: "Werbung", marketingHint: "Personalisierte Anzeigen finanzieren die App." },
  en: { title: "We respect your privacy", body: "We use cookies to run the site and — with your consent — for analytics and advertising. The choice is yours.", acceptAll: "Accept all", rejectAll: "Reject", settings: "Settings", save: "Save choices", necessary: "Necessary", necessaryHint: "Required to run the site. Always on.", analytics: "Analytics", analyticsHint: "Anonymous usage measurement to improve the app.", marketing: "Advertising", marketingHint: "Personalised ads fund the app." },
  fr: { title: "Nous respectons votre vie privée", body: "Nous utilisons des cookies pour le site et — avec votre accord — pour les statistiques et la publicité. Le choix vous appartient.", acceptAll: "Tout accepter", rejectAll: "Refuser", settings: "Paramètres", save: "Enregistrer", necessary: "Nécessaires", necessaryHint: "Requis pour le fonctionnement du site. Toujours actifs.", analytics: "Statistiques", analyticsHint: "Mesure d'usage anonyme pour améliorer l'app.", marketing: "Publicité", marketingHint: "Les annonces personnalisées financent l'app." },
  es: { title: "Respetamos tu privacidad", body: "Usamos cookies para el sitio y — con tu consentimiento — para estadísticas y publicidad. Tú decides.", acceptAll: "Aceptar todo", rejectAll: "Rechazar", settings: "Ajustes", save: "Guardar", necessary: "Necesarias", necessaryHint: "Necesarias para el sitio. Siempre activas.", analytics: "Estadísticas", analyticsHint: "Medición anónima para mejorar la app.", marketing: "Publicidad", marketingHint: "Los anuncios personalizados financian la app." },
  it: { title: "Rispettiamo la tua privacy", body: "Usiamo i cookie per il sito e — con il tuo consenso — per statistiche e pubblicità. La scelta è tua.", acceptAll: "Accetta tutto", rejectAll: "Rifiuta", settings: "Impostazioni", save: "Salva", necessary: "Necessari", necessaryHint: "Necessari per il sito. Sempre attivi.", analytics: "Statistiche", analyticsHint: "Misurazione anonima per migliorare l'app.", marketing: "Pubblicità", marketingHint: "Gli annunci personalizzati finanziano l'app." },
};

export function ConsentBanner({ locale }: { locale: string }) {
  const t = T[locale] ?? T.en;
  const [show, setShow] = useState(false);
  const [details, setDetails] = useState(false);
  const [analytics, setAnalytics] = useState(true);
  const [marketing, setMarketing] = useState(true);

  useEffect(() => {
    if (!readConsent()) setShow(true); // only when no prior choice
    // Let a footer link reopen the banner later.
    window.wgOpenConsent = () => { setDetails(true); setShow(true); };
    return () => { delete window.wgOpenConsent; };
  }, []);

  function decide(a: boolean, m: boolean) {
    writeConsent(a, m);
    applyConsent(a, m);
    setShow(false);
  }

  if (!show) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-[999] p-3 sm:p-4" role="dialog" aria-modal="false" aria-label={t.title}>
      <div className="mx-auto max-w-2xl rounded-2xl border border-white/12 bg-base-900/90 p-4 shadow-glass backdrop-blur-xl sm:p-5">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary to-cyan text-white shadow-glow">
            <Cookie className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-ink">{t.title}</h2>
            <p className="mt-1 text-[13px] leading-relaxed text-ink-muted">
              {t.body}{" "}
              <Link href={`/${locale}/datenschutz`} className="text-cyan underline-offset-2 hover:underline">
                {locale === "de" ? "Datenschutz" : "Privacy"}
              </Link>
            </p>
          </div>
        </div>

        {details && (
          <div className="mt-3 grid gap-2">
            <Row label={t.necessary} hint={t.necessaryHint} checked disabled />
            <Row label={t.analytics} hint={t.analyticsHint} checked={analytics} onChange={setAnalytics} />
            <Row label={t.marketing} hint={t.marketingHint} checked={marketing} onChange={setMarketing} />
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            onClick={() => decide(true, true)}
            className="order-1 grow rounded-xl bg-gradient-to-br from-primary to-cyan px-4 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:brightness-110 sm:grow-0"
          >
            {t.acceptAll}
          </button>
          <button
            onClick={() => decide(false, false)}
            className="order-2 grow rounded-xl border border-white/12 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-ink-muted transition hover:bg-white/[0.08] hover:text-ink sm:grow-0"
          >
            {t.rejectAll}
          </button>
          {details ? (
            <button
              onClick={() => decide(analytics, marketing)}
              className="order-3 grow rounded-xl border border-white/12 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-ink-muted transition hover:bg-white/[0.08] hover:text-ink sm:grow-0"
            >
              {t.save}
            </button>
          ) : (
            <button
              onClick={() => setDetails(true)}
              className="order-3 ml-auto inline-flex items-center gap-1 rounded-xl px-3 py-2.5 text-sm font-medium text-cyan transition hover:text-ink"
            >
              {t.settings} <ChevronDown className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ label, hint, checked, disabled, onChange }: {
  label: string; hint: string; checked: boolean; disabled?: boolean; onChange?: (v: boolean) => void;
}) {
  return (
    <label className={cn("flex items-start gap-3 rounded-xl border border-white/8 bg-white/[0.02] p-3", disabled && "opacity-70")}>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 accent-cyan"
      />
      <span className="min-w-0">
        <span className="block text-[13px] font-semibold text-ink">{label}</span>
        <span className="block text-[12px] text-ink-faint">{hint}</span>
      </span>
    </label>
  );
}

declare global {
  interface Window { wgOpenConsent?: () => void }
}
