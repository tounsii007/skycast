import type { ReactNode } from "react";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { SetHtmlLang } from "./SetHtmlLang";

export default async function LangLayout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return (
    <>
      {isSeoLang(lang) && <SetHtmlLang lang={lang} />}
      {children}
    </>
  );
}
