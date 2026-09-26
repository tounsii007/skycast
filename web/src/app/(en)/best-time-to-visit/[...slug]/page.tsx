import type { Metadata } from "next";
import { BestTimeView, bestTimeMetadata } from "@/components/seo/BestTimeView";

// Climate normals change slowly — long ISR. Pure on-demand (the climate brief is
// fetched via the live origin at request time, so it must not be SSG'd at build).
export const revalidate = 86400;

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
export function generateStaticParams(): { slug: string[] }[] {
  return [];
}

interface Props {
  params: Promise<{ slug: string[] }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return bestTimeMetadata(slug, "en");
}

export default async function BestTimeToVisitPage({ params }: Props) {
  const { slug } = await params;
  return <BestTimeView segments={slug} lang="en" />;
}
