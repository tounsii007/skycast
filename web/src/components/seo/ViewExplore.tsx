// SSR crawlable "explore" footer for the interactive app-view pages (/hourly, /map,
// /severe, …). Those pages lead with a client, geolocation-gated board that renders
// only skeletons in SSR — ViewIntro/ViewFaq already add crawlable copy; this adds the
// missing INTERNAL-LINK backbone: a popular-city deep-link grid (into the always-valid
// /weather canonical tree) plus a few view-relevant cross-links to sibling views/hubs.
// Server component (pulls the server-only place dataset) — the app-view pages are
// server components, so it renders straight into the SSR HTML at zero client cost.
import Link from "next/link";
import { cityPath, countryName, countrySlug } from "@/lib/seo/place-format";
import { topWorldCities } from "@/lib/db/seo";
import { VIEW_RELATED, viewCityTarget, LINK_LABEL_KEY, VIEW_BASE_PATH } from "@/lib/seo/internal-links";
import { legalT } from "@/lib/legal-i18n";
import { discoveryCitiesFor, regionSpreadCities } from "@/lib/seo/discovery-links";
import { tstr as translate } from "@/lib/i18n-server";
import { hubStrings } from "@/lib/seo/hub-i18n";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { PLACE_GRID_COLS } from "@/lib/place-grid";
import { SEO_LANGS } from "@/lib/seo/i18n-seo";
import { inSuggestScope } from "@/lib/seo/suggest-scope";

// `lang` (optional): the un-prefixed app-views self-canonicalise to the English URL, so English
// is right for them and this stays their default. But the same component also renders on the 11
// /<lang>/<view> twins, where it was shipping an English heading, English country names and
// English cross-link labels under an hreflang claiming otherwise. Every label below resolves
// through keys that already exist in all 34 languages — no new strings were needed.
export async function ViewExplore({ view, lang }: { view: string; lang?: string }) {
  // Deterministic, view-specific slice of a larger pool so different app-views surface
  // different (stable, cacheable) cities instead of the same 24 everywhere.
  //
  // HALF the grid comes from the population ranking (where the search volume is) and half from a
  // region-balanced curated pool. Ranking alone had a blind spot big enough to break the page's
  // job: /heat-stress spent 9 of its 24 slots on Chinese metros and listed no mid-sized European
  // or African city at all, so a visitor outside the megacity belt found nothing recognisable —
  // and no route into the vertical — on a hub whose only outbound links these are. The two halves
  // are interleaved so the grid reads as one mixed list rather than two blocks, and deduped by
  // path so a city in both pools (London, Paris) takes one slot, not two.
  //
  // BEIDE Haelften laufen seit 26.09.2026 durch SUGGEST_CC (Westeuropa, GB, USA, Kanada, Japan;
  // keine chinesischen Ziele — Betreiberentscheidung, siehe lib/seo/suggest-scope.ts). Die
  // Rangfolge allein fuellte das Raster sonst weiter mit Dongguan, Puxi, Bao'an, Harbin,
  // Hangzhou, Chongqing und Wuhan (gemessen auf /air-quality am 26.09.2026): erkennbar fuer
  // niemanden im Zielmarkt, und als Verweisziel Seiten ohne Nachfrage.
  //
  // Die Rangfolge wird dafuer TIEFER gezogen — 800 statt 72 Staedte, und die Zahl ist der
  // eigentliche Handgriff: unter den 72 bevoelkerungsreichsten Orten der WELT liegt kaum einer
  // im Zuschnitt, das Raster waere auf eine Handvoll Eintraege zusammengefallen und haette
  // genau die interne Verlinkung verloren, fuer die es da ist. Bei 800 reicht die Rangfolge
  // etwa bis 500.000 Einwohner hinunter, also bis Frankfurt, Bordeaux, Kyoto, Seattle,
  // Vancouver — mehr als die 24 Plaetze brauchen, und jede davon weit ueber der Indexschwelle.
  // Kostet eine Liste mehr im Ortsspeicher-Cache, keinen zusaetzlichen Aufruf je Anfrage
  // (memo + Redis, siehe lib/db/seo). Sollte das Raster je kurz rendern, ist DIESE Zahl die
  // Stellschraube.
  const ranked = discoveryCitiesFor(
    view,
    (await topWorldCities(800)).filter((c) => inSuggestScope(c.countryCode)),
    24,
  ).map((c) => ({
    path: cityPath(c),
    name: c.name,
    countryCode: c.countryCode,
  }));
  // Drei je Region statt zwei: von den sechs kuratierten Regionen tragen nach dem Zuschnitt nur
  // noch Europa, Nordamerika und Asien (Tokio, Osaka) ueberhaupt Eintraege.
  const spread = regionSpreadCities(view, 3, (p) => inSuggestScope(p.cc))
    .map((p) => ({
      path: `/weather/${countrySlug(p.cc)}/${p.slug}`,
      name: p.name,
      countryCode: p.cc,
    }));
  const cities: { path: string; name: string; countryCode: string }[] = [];
  const seen = new Set<string>();
  const take = (c?: { path: string; name: string; countryCode: string }) => {
    if (!c || seen.has(c.path) || cities.length >= 24) return;
    seen.add(c.path);
    cities.push(c);
  };
  for (let i = 0; i < spread.length; i++) {
    take(ranked[i]);
    take(spread[i]);
  }
  // Top up from the rest of the ranking so a city present in BOTH pools (London, Paris) costs a
  // slot rather than leaving a hole — the grid always carries its full 24.
  for (const c of ranked.slice(spread.length)) take(c);
  const related = VIEW_RELATED[view] ?? [];

  const l = lang && (SEO_LANGS as readonly string[]).includes(lang) ? lang : "en";
  const hub = hubStrings(l);
  const prefix = l === "en" ? "" : `/${l}`;
  // The three string tables are separate by design (the legal copy is filled in per language
  // independently of the gated UI table), and the key prefix does not say which one owns a key —
  // "foot.about" is a UI string, "foot.imprint" a legal one. So try each in turn, and fall back
  // to the English label rather than ever rendering a raw key.
  const labelOf = (href: string, fallback: string) => {
    const key = LINK_LABEL_KEY[href];
    if (!key) return fallback;
    for (const resolve of [() => translate(l, key), () => hub(key), () => legalT(l, key)]) {
      const out = resolve();
      if (out && out !== key) return out;
    }
    return fallback;
  };
  // This grid and the site footer BOTH used the bare "Popular cities" label, so every view
  // showed the same heading twice within one scroll. They are not the same list: the footer
  // links /weather/<city>, this one links the CURRENT view for those cities. Scope the heading
  // with the view's own localized label ("UV-Index · Beliebte Städte"), composed from keys that
  // already exist in all 34 languages — no new strings, and no duplicate heading.
  const viewBase = VIEW_BASE_PATH[view];
  const viewLabel = viewBase ? labelOf(viewBase, "") : "";
  const popularCities = translate(l, "foot.popularCities");
  const heading = viewLabel ? `${viewLabel} · ${popularCities}` : popularCities;

  return (
    // NUR AB `lg` SICHTBAR — versteckt per CSS, NICHT weggelassen.
    //
    // Der Block ist auf diesen 52 Ansichten die interne Verweis-Grundlage: 24 Staedte plus die
    // Querverweise zu Schwesteransichten, auf Seiten, deren eigentlicher Inhalt hinter einer
    // Standortfreigabe liegt und im Server-HTML nur aus Platzhaltern besteht. Auf dem Telefon
    // ist er trotzdem eine Wand aus 24 Ortsnamen am Ende einer ohnehin langen Seite.
    //
    // `hidden lg:grid` loest beides: der Leser auf 375 px sieht ihn nicht, ein Crawler
    // weiterhin — die Verweise stehen im Dokument, nur ihre Anzeige haengt an einer
    // Medienabfrage. Das ist derselbe Handel wie in der Fusszeile und im Weltweit-Streifen.
    // (Bewusst NICHT so behandelt: die FAQ und der Beschreibungstext daneben. Das ist Inhalt,
    //  den ein Leser auf dem Telefon lesen koennen soll, kein Verweisverzeichnis.)
    // Seit 22.09.2026 in einer Glaskarte wie die Verweiskarten der Wetterseite ("Mehr fuer …",
    // "Weltweit"): vorher standen Ueberschrift und 24 Links lose auf dem Hintergrund, als einziger
    // Block der Ansicht ohne Karte, und die Querverweise waren Glas-Pillen statt `chip`.
    // EINE Landmarke, nicht drei mit demselben Namen. Hier standen eine benannte `section` und
    // darin ZWEI `nav`-Bereiche, beide mit derselben Beschriftung ("UV-Index · Beliebte Staedte").
    // Fuer einen Screenreader sind das drei Eintraege im Landmarken-Verzeichnis, die gleich
    // heissen und nicht auseinanderzuhalten sind — axe meldet es als `landmark-unique`
    // (Browser-Lauf vom 24.09.2026, scripts/hub-audit/a11y.mjs). Der Block IST eine Navigation,
    // also ist er jetzt EIN `nav`, benannt von seiner eigenen Ueberschrift; die Staedteliste und
    // die Querverweise darin sind gewoehnliche Listen. Kein Verweis geht verloren.
    <nav aria-labelledby={`explore-${view}`} className="mt-4 hidden gap-4 rounded-3xl glass p-5 lg:grid">
      <div className="grid gap-2">
        <h2 id={`explore-${view}`} className="text-sm font-semibold text-ink">
          {heading}
        </h2>
        {/* Das geteilte Ortsnamen-Raster, nicht vier feste Spalten. Dieser Block erscheint erst ab
        `lg` — und genau dort klappt die 224-px-Seitenleiste auf: bei 1.024 px bleiben dem
        Inhalt 800 px, vier Spalten machen daraus 188 px je Eintrag, und Stadt und Land
        nebeneinander wurden BEIDE gekuerzt ("لوس أنجلوس" / "الولايات المتحدة", gemessen
        24.09.2026). Mit lg:3 / xl:4 misst derselbe Eintrag 256 px. */}
        <ul className={`grid gap-x-4 gap-y-1.5 ${PLACE_GRID_COLS}`}>
          {cities.map((c) => (
            <li key={c.path}>
              <Link
                // viewCityTarget only ever returns /weather/…, /pollen/… or /air-quality/… —
                // all three have app/(intl)/[lang]/…/[...slug] twins, so the prefix always resolves.
                href={`${prefix}${viewCityTarget(view, c.path)}`}
                // Stadt oben, Land darunter — siehe ClimateRiskHub: nebeneinander kuerzte es
                // beide. Zwei Zeilen machen den Eintrag zugleich hoch genug fuer einen Finger,
                // wofuer hier eine eigene `pointer-coarse:py-3`-Regel stand.
                className="group flex flex-col rounded-lg px-1 py-1.5 transition hover:bg-veil"
              >
                <span className="line-clamp-2 hyphens-auto text-sm font-medium leading-tight text-ink group-hover:underline">{localizedCity(c.name, l, c.countryCode)}</span>
                <span className="line-clamp-2 text-xs leading-tight text-muted">
                  {localizedCountry(c.countryCode, l, countryName(c.countryCode))}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {related.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {related.map((r) => (
            <Link
              key={r.href}
              // A localized page must link on to localized pages; sending a German visitor to the
              // English twin is what makes a language cluster leak.
              href={`${prefix}${r.href}`}
              className="chip"
            >
              {labelOf(r.href, r.label)}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
