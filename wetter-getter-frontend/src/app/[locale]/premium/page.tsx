import { redirect } from "next/navigation";
import { isLocale } from "@/i18n/config";

// Premium is retired for now — the app is fully free. Old links land on the overview.
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect(`/${isLocale(locale) ? locale : "de"}`);
}
