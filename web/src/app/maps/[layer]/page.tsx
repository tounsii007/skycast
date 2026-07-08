import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CloudRain, Cloudy, Thermometer, Wind, Zap } from "lucide-react";
import { SITE_URL } from "@/lib/site";
import { selfHreflang } from "@/lib/seo/i18n-seo";
import { trailLd, webPageLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { AdBanner, AdMobileBanner } from "@/components/ads";

export const revalidate = 86400;

interface LayerDef {
  overlay: string; // WeatherMap ?overlay= key
  title: string;
  h1: string;
  desc: string;
  blurb: string;
  features: string[];
  icon: typeof Wind;
  accent: string;
}

const LAYERS: Record<string, LayerDef> = {
  rain: {
    overlay: "precip", title: "Rain Radar Map — Live Precipitation", icon: CloudRain, accent: "#4aa3ff",
    h1: "Live Rain Radar Map", desc: "See where it is raining right now on an interactive rain radar — live precipitation intensity for anywhere in the world.",
    blurb: "Track rain bands as they move with a smooth, animated precipitation overlay on a clean world map.",
    features: ["Live precipitation intensity", "Animated, scrubbable timeline", "Zoom to any city or region"],
  },
  wind: {
    overlay: "wind", title: "Wind Map — Live Wind Speed & Direction", icon: Wind, accent: "#5ad1b3",
    h1: "Live Wind Map", desc: "An interactive wind map showing live wind speed and direction across the globe, with flowing streamlines.",
    blurb: "Watch the wind flow with animated streamlines coloured by speed — from calm to storm-force.",
    features: ["Wind speed & direction", "Animated flow streamlines", "Great for sailing, flying & kiting"],
  },
  clouds: {
    overlay: "clouds", title: "Cloud Cover Map — Live Satellite-style Clouds", icon: Cloudy, accent: "#9aa6c4",
    h1: "Live Cloud Cover Map", desc: "See current cloud cover across the world on an interactive map — where skies are clear and where they are overcast.",
    blurb: "A live cloud-cover overlay so you can spot the clear gaps and the overcast zones at a glance.",
    features: ["Live cloud cover %", "Clear-sky gaps highlighted", "Pairs with the rain layer"],
  },
  temperature: {
    overlay: "temp", title: "Temperature Map — Live Heat Map", icon: Thermometer, accent: "#ff8f6b",
    h1: "Live Temperature Map", desc: "An interactive temperature heat map of the world right now — from freezing blues to scorching reds.",
    blurb: "A vivid temperature heat-map overlay so warm and cold air masses read at a glance.",
    features: ["Live air temperature", "Colour-graded heat map", "Compare regions instantly"],
  },
  lightning: {
    overlay: "precip", title: "Lightning & Storm Map — Live Thunderstorms", icon: Zap, accent: "#ffd24a",
    h1: "Live Lightning & Storm Map", desc: "Track thunderstorms and heavy precipitation on an interactive storm map — see where the most active weather is right now.",
    blurb: "Spot active storm cells via the live precipitation-intensity overlay; the heaviest cells are where lightning is most likely.",
    features: ["Heavy-precipitation storm cells", "Animated radar timeline", "Zoom to active storms"],
  },
};

export async function generateStaticParams(): Promise<{ layer: string }[]> {
  return Object.keys(LAYERS).map((layer) => ({ layer }));
}

interface Props {
  params: Promise<{ layer: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { layer } = await params;
  const d = LAYERS[layer];
  if (!d) return { title: "Weather map — not found" };
  const title = `${d.title}`;
  const canonical = `${SITE_URL}/maps/${layer}`;
  return {
    title,
    description: d.desc,
    alternates: { canonical, languages: selfHreflang(canonical, SITE_URL) },
    openGraph: { title, description: d.desc, url: canonical, siteName: "Weathervio", type: "website" },
    twitter: { card: "summary_large_image", title, description: d.desc },
  };
}

export default async function MapLayerPage({ params }: Props) {
  const { layer } = await params;
  const d = LAYERS[layer];
  if (!d) notFound();
  const Icon = d.icon;
  const mapHref = `/map?overlay=${d.overlay}`;

  const faqs = [
    { q: `What does the ${layer} map show?`, a: `${d.desc} ${d.blurb}` },
    { q: `Is the ${layer} map live?`, a: `Yes — open the live ${layer} map to see the latest worldwide ${layer} layer, animated and updated continuously.` },
  ];
  const ld = jsonLdScript([
    trailLd([{ name: "Home", url: "/" }, { name: "Maps", url: "/map" }, { name: d.h1, url: `/maps/${layer}` }]),
    webPageLd({ path: `/maps/${layer}`, name: d.h1, dateModified: new Date().toISOString(), inLanguage: "en" }),
    faqLd(faqs),
  ]);

  return (
    <div className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href="/" className="transition hover:text-ink">Home</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <Link href="/map" className="transition hover:text-ink">Maps</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft capitalize">{layer}</span>
      </nav>

      <header>
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl" style={{ background: `${d.accent}1f`, color: d.accent }}>
            <Icon className="size-6" aria-hidden="true" />
          </span>
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{d.h1}</h1>
        </div>
        <p className="mt-3 max-w-3xl text-sm text-ink-soft">{d.desc} {d.blurb}</p>
      </header>

      <Link
        href={mapHref}
        className="group flex items-center justify-between gap-3 rounded-3xl p-5 text-ink transition duration-200 hover:-translate-y-0.5 hover:brightness-110"
        style={{ background: `linear-gradient(135deg, ${d.accent}28, ${d.accent}10)`, border: `1px solid ${d.accent}40` }}
      >
        <span className="font-semibold">Open the live {layer} map</span>
        <ArrowRight className="size-5 shrink-0 transition-transform duration-200 group-hover:translate-x-1 rtl:-scale-x-100" style={{ color: d.accent }} />
      </Link>

      {/* Ad placed BELOW the map card so the interactive map is never crowded. */}
      <AdBanner />
      <AdMobileBanner />

      <section className="grid gap-3 sm:grid-cols-3">
        {d.features.map((f, i) => (
          <div key={f} className="animate-rise rounded-3xl glass p-4 text-sm text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:ring-1 hover:ring-white/10" style={{ animationDelay: `${i * 0.06}s` }}>
            <span className="mb-2 block size-1.5 rounded-full" style={{ background: d.accent, boxShadow: `0 0 8px ${d.accent}` }} />
            {f}
          </div>
        ))}
      </section>

      <section className="rounded-3xl glass p-5" aria-label="FAQ">
        <h2 className="text-sm font-semibold text-ink">FAQ</h2>
        <div className="mt-2 divide-y divide-white/[0.06]">
          {faqs.map((f, i) => (
            <details key={i} className="group py-3 first:pt-0 last:pb-0">
              <summary className="cursor-pointer list-none text-sm font-medium text-ink marker:hidden">{f.q}</summary>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">Other weather maps</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {Object.keys(LAYERS).filter((k) => k !== layer).map((k) => (
            <Link key={k} href={`/maps/${k}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft capitalize transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.06] hover:text-ink hover:ring-1 hover:ring-brand/30">{k} map</Link>
          ))}
        </div>
      </section>
    </div>
  );
}
