"use client";
import { useState } from "react";
import { Mail, Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

// First-party newsletter capture (recurring distribution channel). Consent-gated + posts to
// /api/newsletter (double opt-in). Client-only, mount-safe, no layout shift. Localized.
type Strings = { heading: string; sub: string; placeholder: string; consent: string; cta: string; done: string; error: string };

const T: Record<string, Strings> = {
  de: { heading: "Wetter-Newsletter", sub: "Wichtige Wetterlagen & Updates – kostenlos, jederzeit abbestellbar.", placeholder: "Deine E-Mail-Adresse", consent: "Ich möchte den Newsletter erhalten und stimme der Verarbeitung meiner E-Mail zu.", cta: "Abonnieren", done: "Fast geschafft – bitte bestätige die E-Mail in deinem Postfach.", error: "Das hat nicht geklappt. Bitte E-Mail und Häkchen prüfen." },
  en: { heading: "Weather newsletter", sub: "Key weather events & updates — free, unsubscribe anytime.", placeholder: "Your email address", consent: "I want to receive the newsletter and consent to my email being processed.", cta: "Subscribe", done: "Almost there — please confirm via the email in your inbox.", error: "That didn't work. Please check your email and the checkbox." },
  fr: { heading: "Newsletter météo", sub: "Événements météo importants & actus — gratuit, désabonnement à tout moment.", placeholder: "Votre adresse e-mail", consent: "Je souhaite recevoir la newsletter et j'accepte le traitement de mon e-mail.", cta: "S'abonner", done: "Presque terminé — confirmez via l'e-mail reçu.", error: "Échec. Vérifiez votre e-mail et la case." },
  es: { heading: "Boletín del tiempo", sub: "Fenómenos importantes y novedades — gratis, cancela cuando quieras.", placeholder: "Tu correo electrónico", consent: "Quiero recibir el boletín y acepto el tratamiento de mi correo.", cta: "Suscribirme", done: "Casi listo — confirma con el correo que te enviamos.", error: "No funcionó. Revisa el correo y la casilla." },
  it: { heading: "Newsletter meteo", sub: "Eventi meteo importanti e novità — gratis, disdici quando vuoi.", placeholder: "Il tuo indirizzo email", consent: "Voglio ricevere la newsletter e acconsento al trattamento della mia email.", cta: "Iscriviti", done: "Ci siamo quasi — conferma tramite l'email ricevuta.", error: "Non ha funzionato. Controlla email e casella." },
};

export function NewsletterSignup({ locale }: { locale: string }) {
  const t = T[locale] ?? T.en;
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (state === "loading") return;
    setState("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, locale, consent }),
      });
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-good/25 bg-good/[0.06] p-4">
        <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-good/15 text-good"><Check className="h-4.5 w-4.5" /></span>
        <div>
          <div className="text-sm font-semibold text-ink">{t.heading}</div>
          <p className="mt-0.5 text-[13px] text-ink-muted">{t.done}</p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      <div className="flex items-center gap-2 text-sm font-semibold text-ink">
        <Mail className="h-4 w-4 text-cyan" /> {t.heading}
      </div>
      <p className="mt-1 text-[13px] text-ink-muted">{t.sub}</p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t.placeholder}
          aria-label={t.placeholder}
          className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-ink-faint focus:border-cyan/50"
        />
        <button
          type="submit"
          disabled={state === "loading"}
          className={cn(
            "inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-primary to-cyan px-4 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:brightness-110 disabled:opacity-60",
          )}
        >
          {state === "loading" ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {t.cta}
        </button>
      </div>
      <label className="mt-2.5 flex items-start gap-2 text-[12px] leading-relaxed text-ink-faint">
        <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-cyan" />
        <span>{t.consent}</span>
      </label>
      {state === "error" && <p className="mt-2 text-[12px] text-red-400">{t.error}</p>}
    </form>
  );
}
