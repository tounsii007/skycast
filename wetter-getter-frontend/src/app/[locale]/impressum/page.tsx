import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { LegalPage } from "@/components/legal/LegalPage";
import { imprintDoc } from "@/lib/legal-content";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const doc = imprintDoc(isLocale(locale) ? locale : "de");
  return { title: doc.title, description: doc.title };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <LegalPage {...imprintDoc(locale)} />;
}
