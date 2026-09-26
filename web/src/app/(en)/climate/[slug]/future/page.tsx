import type { Metadata } from "next";
import { climateChangeMetadata, renderClimateChange } from "@/components/seo/climate/render";

export const revalidate = 604800; // 7 days — the projection itself is cached for months in Redis

/**
 * Ohne diesen Export ist das `revalidate` darueber Dekoration: eine Route hinter einem dynamischen
 * Segment ohne `generateStaticParams` rendert BEI JEDER ANFRAGE, landet nie im ISR-Cache und
 * bekommt weder ETag noch `x-nextjs-cache` — womit nginx auch keinen Validator hat, aus dem es
 * einen 304 machen koennte. Die Next-Doku dieser Version sagt es ausdruecklich: „You must return
 * an empty array from generateStaticParams ... in order to revalidate (ISR) paths at runtime."
 *
 * Das leere Array ist hier die RICHTIGE Antwort und nicht nur die bequeme: `docker build` reicht
 * kein WEATHERVIO_BACKEND_ORIGIN herein (eine Laufzeit-Variable, kein Build-Argument), also wuerde
 * ein Vorrendern zur Bauzeit eine LEERE Liste einbacken und sie das ganze Fenster ausliefern.
 * Gepruefte Ratsche fuer beide Baeume: app/static-params-pairing.test.ts.
 */
export function generateStaticParams(): { slug: string }[] {
  return [];
}

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return climateChangeMetadata("future", slug, "en");
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  return renderClimateChange("future", slug, "en");
}
