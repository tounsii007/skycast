import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { LegalPage } from "@/components/legal/LegalPage";
import { imprintDoc, legalAlternates } from "@/lib/legal-content";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : "de";
  const doc = imprintDoc(l);
  return { title: doc.title, description: doc.title, alternates: legalAlternates(l, "impressum") };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <LegalPage {...imprintDoc(locale)} />;
}
