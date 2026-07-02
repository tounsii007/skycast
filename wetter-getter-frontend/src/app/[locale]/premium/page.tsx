import type { Metadata } from "next";
import { sectionMetadata } from "@/lib/seo";
import { Crown, Check, X, ShieldCheck, Zap, Ban } from "lucide-react";
import { Card, CardTitle } from "@/components/ui/Card";
import { isLocale, type Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : "de";
  const dict = getDict(l);
  return sectionMetadata(l, "premium", dict.premium.title, dict.premium.subtitle);
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDict(locale as Locale);
  const p = dict.premium;
  const t = (de: string, en: string, fr: string) => (locale === "de" ? de : locale === "fr" ? fr : en);

  const compare: { label: string; free: boolean | string; pro: boolean | string }[] = [
    { label: t("Aktuelles Wetter", "Current weather", "Météo actuelle"), free: true, pro: true },
    { label: t("14-Tage Prognose", "14-day forecast", "Prévisions 14 jours"), free: t("7 Tage", "7 days", "7 jours"), pro: t("14 Tage", "14 days", "14 jours") },
    { label: t("Radarverlauf", "Radar history", "Historique radar"), free: false, pro: t("90 Min.", "90 min", "90 min") },
    { label: t("Hochauflösende Karten", "High-res maps", "Cartes HD"), free: false, pro: true },
    { label: t("Echtzeit-Warnungen", "Real-time alerts", "Alertes temps réel"), free: false, pro: true },
    { label: t("Werbefrei", "Ad-free", "Sans publicité"), free: false, pro: true },
    { label: t("Premium Support", "Premium support", "Support Premium"), free: false, pro: true },
  ];
  const cell = (v: boolean | string) =>
    v === true ? <Check className="mx-auto h-4 w-4 text-good" />
    : v === false ? <X className="mx-auto h-4 w-4 text-ink-faint" />
    : <span className="text-xs font-medium text-ink">{v}</span>;

  const faq = locale === "de" ? [
    { q: "Kann ich jederzeit kündigen?", a: "Ja — mit einem Klick, ohne Kündigungsfrist. Premium bleibt bis zum Ende des bezahlten Zeitraums aktiv." },
    { q: "Welche Geräte sind enthalten?", a: "Ein Abo gilt für Web, iOS und Android — synchronisiert über alle deine Geräte." },
    { q: "Gibt es eine kostenlose Testphase?", a: "Die Kern-Wetterfunktionen sind für immer kostenlos. Premium schaltet die oben genannten Profi-Tools frei." },
  ] : locale === "fr" ? [
    { q: "Puis-je annuler à tout moment ?", a: "Oui — en un clic, sans préavis. Premium reste actif jusqu'à la fin de la période payée." },
    { q: "Quels appareils sont inclus ?", a: "Un abonnement couvre web, iOS et Android — synchronisé sur tous vos appareils." },
    { q: "Y a-t-il un essai gratuit ?", a: "Les fonctions météo de base sont gratuites à vie. Premium débloque les outils avancés ci-dessus." },
  ] : [
    { q: "Can I cancel anytime?", a: "Yes — cancel with one click, no notice period. Your Premium stays active until the end of the paid period." },
    { q: "Which devices are included?", a: "One subscription covers web, iOS and Android — synced across all your devices." },
    { q: "Is there a free trial?", a: "The core weather features are free forever. Premium unlocks the advanced tools listed above." },
  ];

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title={p.title} subtitle={p.subtitle} right={<Crown className="h-8 w-8 text-sun" />} />
      <div className="relative overflow-hidden rounded-2xl border border-sun/20 shadow-glass">
        <div className="absolute inset-0 bg-gradient-to-br from-warm/15 via-primary/10 to-transparent" />
        <div className="relative grid gap-6 p-6 sm:grid-cols-2 sm:p-8">
          <div>
            <ul className="grid grid-cols-1 gap-3">
              {p.features.map((f) => (
                <li key={f} className="flex items-center gap-2.5 text-sm text-ink">
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-good/20"><Check className="h-3.5 w-3.5 text-good" /></span>
                  {f}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
                <div className="text-xs text-ink-muted">{p.monthly}</div>
                <div className="mt-1 text-2xl font-bold text-ink">2,49 €</div>
                <div className="text-xs text-ink-muted">{p.perMonth}</div>
              </div>
              <div className="relative rounded-xl border border-sun/40 bg-sun/10 p-4">
                <span className="absolute -top-2 right-2 rounded-full bg-good px-2 py-0.5 text-[10px] font-bold text-base-900">{p.save}</span>
                <div className="text-xs text-ink-muted">{p.yearly}</div>
                <div className="mt-1 text-2xl font-bold text-ink">19,99 €</div>
                <div className="text-xs text-ink-muted">{p.perYear}</div>
              </div>
            </div>
            <button className="mt-1 flex items-center justify-center gap-2 rounded-xl bg-sun-grad py-3 text-sm font-bold text-base-900 shadow-glow-sun transition hover:brightness-105">
              <Crown className="h-4 w-4" /> {p.cta}
            </button>
            <p className="text-center text-xs text-ink-muted">{p.already} <button className="font-medium text-cyan hover:underline">{p.signin}</button></p>
          </div>
        </div>
      </div>

      {/* trust row */}
      <div className="mt-4 grid grid-cols-3 gap-3">
        {[
          { icon: <Ban className="h-5 w-5 text-good" />, label: t("Jederzeit kündbar", "Cancel anytime", "Annulable à tout moment") },
          { icon: <ShieldCheck className="h-5 w-5 text-cyan" />, label: t("Sichere Zahlung", "Secure payment", "Paiement sécurisé") },
          { icon: <Zap className="h-5 w-5 text-sun" />, label: t("Sofort aktiv", "Instant activation", "Activation immédiate") },
        ].map((x) => (
          <div key={x.label} className="glass flex items-center gap-2.5 rounded-xl p-3 text-sm text-ink-muted">
            {x.icon}<span>{x.label}</span>
          </div>
        ))}
      </div>

      {/* comparison */}
      <Card className="card-pad mt-4" hover={false}>
        <CardTitle className="mb-3">{t("Free vs. Premium", "Free vs. Premium", "Gratuit vs. Premium")}</CardTitle>
        <div className="overflow-hidden rounded-xl border border-white/[0.06]">
          <div className="grid grid-cols-[1fr_80px_80px] bg-white/[0.03] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
            <span>{t("Funktion", "Feature", "Fonction")}</span><span className="text-center">Free</span><span className="text-center text-sun">Premium</span>
          </div>
          {compare.map((r, i) => (
            <div key={r.label} className={`grid grid-cols-[1fr_80px_80px] items-center px-4 py-2.5 text-sm text-ink ${i % 2 ? "bg-white/[0.015]" : ""}`}>
              <span>{r.label}</span>
              <span className="text-center">{cell(r.free)}</span>
              <span className="text-center">{cell(r.pro)}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* FAQ */}
      <Card className="card-pad mt-4" hover={false}>
        <CardTitle className="mb-3">{dict.faq}</CardTitle>
        <div className="divide-y divide-white/[0.06]">
          {faq.map((f) => (
            <details key={f.q} className="group py-3">
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium text-ink">
                {f.q}<span className="text-ink-muted transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-2 text-sm text-ink-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </Card>
    </div>
  );
}
