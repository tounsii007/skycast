"use client";

// Crawlable intro shown ABOVE the (client, geolocation-gated) Pro board. Because
// the live board only hydrates client-side and renders skeletons in SSR, this
// lead + the five metric-group cards are what gives /pro real, keyword-rich
// content in its server HTML. Localized copy comes from lib/pro-faq (proIntro,
// native prose with an English fallback — no new coverage-gated string).
import { PlaneTakeoff, Sailboat, SolarPanel, Sprout, Thermometer, type LucideIcon } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { proIntro } from "@/lib/pro-faq";
import { NavIcon } from "@/components/shell/NavIcon";
import { cn } from "@/lib/cn";
import type { NavTone } from "@/components/shell/nav-items";

// One glyph + hue per metric group (v1.26.0). The five groups stand in the same order in every
// language (solar & wind, aviation, agriculture & soil, marine, comfort & atmosphere — pinned by
// ProIntro.test), so the position picks the icon. Until then the cards were text-only boxes with
// an uppercase label, and the section read as a second wall of prose under the heading.
const GROUP_ICONS: Array<{ icon: LucideIcon; tone: NavTone }> = [
  { icon: SolarPanel, tone: "brand" },
  { icon: PlaneTakeoff, tone: "blue" },
  { icon: Sprout, tone: "green" },
  { icon: Sailboat, tone: "teal" },
  { icon: Thermometer, tone: "violet" },
];

// `lang` (optional): SSR-localizes for the /<lang>/pro route (useLocale returns "en" during
// SSR — see ViewIntro). Un-prefixed /pro omits it and stays client-localized, unchanged.
export function ProIntro({ lang: propLang }: { lang?: string }) {
  const { code } = useLocale();
  const { lead, groups } = proIntro(propLang ?? code);
  return (
    // mt-4: der Kartenabstand der Wetterseite — die Karte klebte vorher an der letzten Kachel
    // des Boards darueber (22.09.2026).
    // KEIN aria-label: es stand fest auf Englisch ("About the Pro Weather Board") und machte
    // den Abschnitt damit zu einer Landmarke, die in 33 Sprachen englisch heisst. Der
    // Abschnitt traegt ausserdem keine sichtbare Ueberschrift, die Landmarke hiesse also nach
    // etwas, das nirgends auf dem Schirm steht - dieselbe Entscheidung wie bei ViewIntro.
    <section className="mt-4 rounded-3xl glass p-5">
      <p className="text-sm leading-relaxed text-ink-soft">{lead}</p>
      {/* Fuenf Gruppen auf drei Spalten liessen in der zweiten Zeile eine leere Zelle stehen —
          dasselbe Loch wie in der Gefahren-Sektion des Boards darueber. Ein Raster aus SECHS
          Spalten loest es ohne Umsortieren: die ersten drei Kacheln nehmen je zwei Spalten,
          die letzten beiden je drei. Zeile eins ist dreigeteilt, Zeile zwei halbiert, und
          keine Zelle bleibt leer. Unter lg bleibt es bei ein bzw. zwei Spalten. */}
      <ul className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
        {groups.map((g, i) => {
          const deco = GROUP_ICONS[i] ?? GROUP_ICONS[0];
          const wide = groups.length === 5 && i >= 3;
          return (
            <li key={g.label} className={cn("metric-tile flex gap-3 p-3.5", wide ? "lg:col-span-3" : "lg:col-span-2")}>
              <NavIcon icon={deco.icon} tone={deco.tone} />
              <span className="min-w-0">
                <span className="block text-sm font-semibold leading-snug text-ink">{g.label}</span>
                <span className="mt-0.5 block text-[13px] leading-snug text-ink-dim">{g.text}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
