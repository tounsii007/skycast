// SSR — die vier Bloecke, die /about gefehlt haben (Begruendung: lib/seo/about-copy).
//
// SERVER-Komponente, im Unterschied zum AboutView darueber: dieser Teil ist der
// E-E-A-T-Anker der ganzen Website und muss in der Sprache der URL im gecrawlten HTML
// stehen. Eine Client-Komponente rendert im SSR Englisch und lokalisiert erst nach dem
// Mounten — fuer einen Leser unsichtbar, fuer einen Crawler der Unterschied zwischen einer
// deutschen und einer englischen Seite.
//
// Der Betreibername kommt aus SITE_OPERATOR, also aus derselben Quelle wie das Impressum.
// Hier steht bewusst kein zweiter, handgeschriebener Name: zwei Namen laufen auseinander,
// und ausgerechnet auf der Seite, die Vertrauen herstellen soll, faellt das auf.
import Link from "next/link";
import { aboutCopy, ABOUT_SOURCES } from "@/lib/seo/about-copy";
import { legalT } from "@/lib/legal-i18n";
import { SITE_OPERATOR } from "@/lib/site";
import type { PageLang } from "@/lib/seo/i18n-seo";

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl glass p-5">
      <h2 className="text-sm font-semibold text-ink">{title}</h2>
      <div className="mt-2 space-y-3 text-sm leading-relaxed text-ink-soft">{children}</div>
    </section>
  );
}

export function AboutExtra({ lang }: { lang: PageLang }) {
  const c = (k: string) => aboutCopy(lang, k);
  const prefix = lang === "en" ? "" : `/${lang}`;

  return (
    <>
      <Card title={c("whoH")}>
        <p>{c("whoBody")}</p>
        <p className="text-ink">
          <span className="font-medium">{SITE_OPERATOR}</span>
          <span className="mx-1.5 text-ink-dim">·</span>
          <Link href={`${prefix}/imprint`} className="text-accent underline-offset-2 hover:underline">
            {legalT(lang, "imprint.h1")}
          </Link>
        </p>
      </Card>

      <Card title={c("sourcesH")}>
        {/* Einzeln und verlinkt, nicht als Aufzaehlung im Fliesstext: ein Pruefer, der
            wissen will, woher die Zahlen kommen, soll die Quelle in einem Klick erreichen —
            und eine ausgehende Verlinkung auf die Primaerquelle ist genau das Signal, das
            eine Datenseite tragen sollte. */}
        <ul className="space-y-2">
          {ABOUT_SOURCES.map((s) => (
            <li key={s.key}>
              <a
                href={s.url}
                target="_blank"
                rel="noopener"
                className="font-medium text-accent underline-offset-2 hover:underline"
              >
                {s.name}
              </a>
              <span className="text-ink-soft"> — {c(s.key)}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card title={c("blendH")}>
        <p>{c("blendBody1")}</p>
        <p>{c("blendBody2")}</p>
        {/* Dritter Absatz (19.09.2026): die beiden darueber sagen DASS gemischt wird und was die
            Streuung bedeutet — welche fuenf Laeufe es sind und WIE sie zusammengerechnet werden,
            stand nirgends. Genau das ist aber die Frage, die ein Pruefer an eine Datenseite hat.
            Jede Aussage im Absatz ist gegen lib/forecast-blend.ts belegt: die fuenf Namen aus
            MODELS, das ungewichtete Mittel aus mean(), das Zirkularmittel aus circularMean(),
            die Mehrheit beim weather_code — und dass es KEINE regionale Gewichtung gibt. */}
        <p>{c("blendBody3")}</p>
      </Card>

      <Card title={c("limitsH")}>
        <p>{c("limitsBody1")}</p>
        <p>{c("limitsBody2")}</p>
      </Card>
    </>
  );
}
