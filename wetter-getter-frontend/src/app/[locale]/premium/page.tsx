import type { Metadata } from "next";
import { Crown, Check } from "lucide-react";
import { isLocale, type Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDict(isLocale(locale) ? locale : "de");
  return { title: dict.premium.title, description: dict.premium.subtitle };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDict(locale as Locale);
  const p = dict.premium;

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title={p.title} subtitle={p.subtitle} right={<Crown className="h-8 w-8 text-sun" />} />
      <div className="relative overflow-hidden rounded-2xl border border-sun/20 shadow-glass">
        <div className="absolute inset-0 bg-gradient-to-br from-warm/15 via-primary/10 to-transparent" />
        <div className="relative grid gap-6 p-6 sm:grid-cols-2 sm:p-8">
          <div>
            <ul className="grid gap-3">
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
    </div>
  );
}
