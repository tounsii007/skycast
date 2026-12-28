import { notFound } from "next/navigation";
import { SEO_LANGS, isSeoLang } from "@/lib/seo/i18n-seo";
import { WeatherWidgetPage, widgetMetadata } from "@/components/seo/WeatherWidgetPage";

export function generateStaticParams() { return SEO_LANGS.map(lang => ({ lang })); }
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) return {};
  return widgetMetadata(lang);
}
export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  return <WeatherWidgetPage lang={lang} />;
}
