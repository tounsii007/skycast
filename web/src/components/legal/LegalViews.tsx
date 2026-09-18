"use client";

// Localized bodies of the legal / info pages (imprint, privacy, contact). Client
// components so the whole page follows the app language (useLocale). Each static route
// stays English in its <head>/SSR for crawlers; the visible prose localizes after mount
// via legalT (lib/legal-i18n — English fallback for not-yet-translated locales).
import Link from "next/link";
import { useLocale } from "@/lib/i18n";
import { localePath } from "@/lib/seo-url";
import { legalT, LEGAL_UPDATED } from "@/lib/legal-i18n";
import { SITE_OPERATOR, SITE_CONTACT_EMAIL, SITE_ADDRESS } from "@/lib/site";

function Crumb({ here }: { here: string }) {
  const { t } = useLocale();
  return (
    <nav className="text-xs text-ink-dim" aria-label={t("lbl.breadcrumb")}>
      <Link href="/" className="inline-flex min-h-6 items-center transition hover:text-ink">{t("nav.overview")}</Link>
      <span className="mx-1.5">/</span>
      <span className="text-ink-soft">{here}</span>
    </nav>
  );
}

function Header({ title, intro, showUpdated }: { title: string; intro: string; showUpdated?: boolean }) {
  const { code } = useLocale();
  return (
    <header className="animate-rise">
      <h1 className="text-2xl font-semibold tracking-tight text-ink text-balance hyphens-auto break-words sm:text-3xl">{title}</h1>
      <p className="mt-2 text-sm text-ink-soft">{intro}</p>
      {showUpdated && (
        <p className="mt-1 text-xs text-ink-dim">
          {legalT(code, "legal.updated")}: <time dateTime={LEGAL_UPDATED}>{LEGAL_UPDATED}</time>
        </p>
      )}
    </header>
  );
}

function Card({ title, children, delay = 0 }: { title: string; children: React.ReactNode; delay?: number }) {
  return (
    <section className="animate-rise rounded-3xl glass p-5" style={{ animationDelay: `${delay * 0.06}s` }}>
      <h2 className="text-sm font-semibold text-ink">{title}</h2>
      <div className="mt-2 space-y-2 text-sm leading-relaxed text-ink-soft">{children}</div>
    </section>
  );
}

const mailto = `mailto:${SITE_CONTACT_EMAIL}`;
const EmailLink = () => (
  <a href={mailto} className="font-medium text-accent underline-offset-2 hover:underline">{SITE_CONTACT_EMAIL}</a>
);

export function ImprintView() {
  const { code } = useLocale();
  const tt = (k: string) => legalT(code, k);
  return (
    <div className="space-y-4 pb-6">
      <Crumb here={tt("imprint.h1")} />
      <Header title={tt("imprint.h1")} intro={tt("imprint.intro")} showUpdated />
      <Card title={tt("imprint.operatorH")} delay={1}>
        <p className="font-medium text-ink">{SITE_OPERATOR}</p>
      </Card>
      <Card title={tt("imprint.contactH")} delay={2}>
        <p>{tt("imprint.email")}: <EmailLink /></p>
        <p className="mt-2 font-medium text-ink">{tt("imprint.addressH")}</p>
        <p>{SITE_ADDRESS || tt("imprint.addressTodo")}</p>
      </Card>
      <Card title={tt("imprint.responsibleH")} delay={3}>
        <p>{tt("imprint.responsible")}</p>
      </Card>
      <Card title={tt("imprint.disclaimerH")} delay={4}>
        <p>{tt("imprint.disclaimer")}</p>
      </Card>
      <Card title={tt("imprint.linksH")} delay={5}>
        <p>{tt("imprint.links")}</p>
      </Card>
      <Card title={tt("imprint.dataH")} delay={6}>
        <p>{tt("imprint.data")} <Link href={localePath("/privacy", code)} className="text-accent hover:underline">{tt("foot.privacy")}</Link>.</p>
      </Card>
    </div>
  );
}

/**
 * Kontakt, nach ANLIEGEN gegliedert (18.09.2026).
 *
 * Vorher: 74 Woerter — Adresse, Antwortzeit, Datenschutzhinweis. Formal in Ordnung, aber so
 * duenn, dass die Seite nur belegt, DASS es eine Adresse gibt, und nicht, wofuer man sie
 * benutzt. Jetzt vier Anliegen mit je einem vorbereiteten Betreff, damit eine Meldung schon
 * sortiert ankommt — und die Antwortzeit ist eine Zusage („48 Stunden") statt „wenige
 * Werktage".
 */
export function ContactView() {
  const { code } = useLocale();
  const tt = (k: string) => legalT(code, k);
  // Vorbereiteter Betreff je Anliegen: der Betreff ist lokalisiert, der Ortsplatzhalter
  // bleibt leer und wird vom Absender ausgefuellt ("Datenfehler [Ort]").
  const subject = (k: string) => `${mailto}?subject=${encodeURIComponent(tt(k))}`;
  return (
    <div className="space-y-4 pb-6">
      <Crumb here={tt("contact.h1")} />
      <Header title={tt("contact.h1")} intro={tt("contact.intro")} />
      <Card title={tt("contact.emailH")} delay={1}>
        <p>{tt("contact.emailBody")}</p>
        <p className="mt-2 text-base"><EmailLink /></p>
      </Card>
      <Card title={tt("contact.dataH")} delay={2}>
        <p>{tt("contact.dataBody")}</p>
        <p className="mt-2">
          <a href={subject("contact.dataSubject")} className="font-medium text-accent underline-offset-2 hover:underline">
            {tt("contact.dataH")} →
          </a>
        </p>
      </Card>
      <Card title={tt("contact.widgetH")} delay={3}>
        <p>{tt("contact.widgetBody")}</p>
        <p className="mt-2">
          <Link href={localePath("/weather-widget", code)} className="font-medium text-accent underline-offset-2 hover:underline">
            {tt("contact.widgetH")} →
          </Link>
        </p>
      </Card>
      <Card title={tt("contact.pressH")} delay={4}>
        <p>{tt("contact.pressBody")}</p>
        <p className="mt-2">
          <a href={subject("contact.pressH")} className="font-medium text-accent underline-offset-2 hover:underline">
            {tt("contact.pressH")} →
          </a>
        </p>
      </Card>
      <Card title={tt("contact.responseH")} delay={5}>
        <p>{tt("contact.responseBody")}</p>
      </Card>
      <Card title={tt("contact.privacyH")} delay={6}>
        <p>{tt("contact.privacyBody")} <Link href={localePath("/privacy", code)} className="text-accent hover:underline">{tt("foot.privacy")}</Link>.</p>
      </Card>
    </div>
  );
}

export function PrivacyView() {
  const { code } = useLocale();
  const tt = (k: string) => legalT(code, k);
  const sections = [
    "controller", "data", "logs", "location", "cookies", "ads",
    "third", "rights", "basis", "retention", "changes", "contact",
  ];
  return (
    <div className="space-y-4 pb-6">
      <Crumb here={tt("privacy.h1")} />
      <Header title={tt("privacy.h1")} intro={tt("privacy.intro")} showUpdated />
      {sections.map((s, i) => (
        <Card key={s} title={tt(`privacy.${s}H`)} delay={i + 1}>
          <p>{tt(`privacy.${s}Body`)}</p>
          {s === "contact" && (
            <p className="mt-1">
              <Link href={localePath("/imprint", code)} className="text-accent hover:underline">{tt("foot.imprint")}</Link>
              {" · "}
              <Link href={localePath("/contact", code)} className="text-accent hover:underline">{tt("contact.h1")}</Link>
            </p>
          )}
        </Card>
      ))}
    </div>
  );
}
