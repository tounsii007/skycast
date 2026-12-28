"use client";

// ── EIN Menü für alles, was die Kopfleiste an Bedienelementen trug ────────────────────────
//
// Vorher standen fünf einzelne Knöpfe nebeneinander: Standort, Sprache, °C/°F, Erscheinungs-
// bild und das Info-/Rechtliches-Menü. Auf dem Handy passten sie nicht neben Symbol und
// Wortmarke — gemessen am 31.08.2026 bei 375 px: Marke 126 px + Bedienleiste 302 px = 428 px
// auf 343 px verfügbarer Breite. Die Reihe brach also um, und die klebende Kopfleiste war
// 192 px hoch, ein knappes Viertel eines 812-px-Displays, die ganze Sitzung lang.
//
// Jetzt trägt EIN Knopf alles. Damit passt die obere Zeile bei jeder Breite in eine Zeile,
// und Symbol + Name der App stehen immer oben — auch auf den schmalsten Geräten.
//
// ZWEI EBENEN statt verschachtelter Aufklapper. Die Sprachliste hat 35 Einträge; sie als
// zweites Overlay über dem Menü zu öffnen wäre auf einem Handy eine Falle (zwei Ebenen
// Fokusfang, zwei Klick-außerhalb-Flächen). Stattdessen tauscht das Panel seinen Inhalt aus
// — die Bauform, die Betriebssystem-Einstellungen seit Jahren benutzen: Liste, Zeile
// antippen, Unterseite mit Zurück.
//
// KEINE neuen Zeichenketten. Jede Beschriftung kommt aus einer Tabelle, die es schon in allen
// Sprachen gibt: `lbl.language`, `nav.more`, `act.close`, `foot.*` über legalT,
// myLocationLabel, und die Erscheinungsbild-Zeile trägt denselben Imperativ wie der frühere
// Umschalter (themeActionLabel aus lib/theme-labels). Die Einheiten-Zeile braucht gar keinen
// Text: „°C / °F" ist sprachneutral, die Vorlesbarkeit sichern die aria-Beschriftungen.

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight, Check, FileText, Info, Loader2, LocateFixed, Mail, Menu, Moon, ShieldCheck, Sun, Thermometer, X, type LucideIcon } from "lucide-react";
import { NavIcon } from "./NavIcon";
import { useLocale, LOCALES, REVIEWED_LOCALES } from "@/lib/i18n";
import { reviewCopy } from "@/lib/review-copy";
import { useLocation } from "@/lib/location-context";
import { useTheme } from "@/lib/theme-context";
import { useGeolocate } from "@/lib/use-geolocate";
import { myLocationLabel } from "@/lib/my-location-label";
import { legalT } from "@/lib/legal-i18n";
import { localePath, localeUrlForLang } from "@/lib/seo-url";
import { Flag } from "@/components/ui/Flag";
import { cn } from "@/lib/cn";
import { themeActionLabel } from "@/lib/theme-labels";

/** Eine Zeile im Menü. Mindestens 44 px hoch — Fingergröße, nicht Mausgröße. */
const ROW =
  "flex w-full min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-start text-sm text-ink-soft transition hover:bg-veil hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50";

export function TopBarMenu() {
  const { code, locale, setCode, t } = useLocale();
  const { setPlace, units, toggleUnits } = useLocation();
  const { resolved, toggleTheme } = useTheme();
  const { locate, status } = useGeolocate();
  const pathname = usePathname();

  const [open, setOpen] = useState(false);
  const [view, setView] = useState<"root" | "language">("root");
  // Das aufgelöste Farbschema steht erst nach dem Mounten fest (vorher rendert der Server
  // die Vorgabe HELL, siehe lib/theme.ts) — sonst weicht der Client-Markup vom Server-Markup ab.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const restoreLanguageRow = useRef(false);

  const menuLabel = reviewCopy(code).settings;
  const locating = status === "locating";
  const isDark = mounted ? resolved === "dark" : true;
  const themeLabel = themeActionLabel(code, isDark);

  const close = () => {
    setOpen(false);
    setView("root");
    restoreLanguageRow.current = false;
    triggerRef.current?.focus();
  };

  // Beim Öffnen den Fokus ins Panel holen, beim Schließen zurück auf den Auslöser.
  // Ohne das bleibt der Fokus auf dem Auslöser stehen und die Tastatur läuft an dem
  // gerade geöffneten Menü vorbei.
  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => {
      const target = view === "language"
        ? panelRef.current?.querySelector<HTMLElement>('[role="menuitemradio"][aria-checked="true"]')
        : restoreLanguageRow.current
          ? panelRef.current?.querySelector<HTMLElement>('[data-language-trigger]')
          : null;
      (target ?? panelRef.current?.querySelector<HTMLElement>('[role^="menuitem"]:not([disabled])'))?.focus();
      restoreLanguageRow.current = false;
    }, 0);
    return () => window.clearTimeout(id);
  }, [open, view]);

  // Escape schließt — auf dem Fenster, nicht nur auf dem Panel, damit es auch greift,
  // wenn der Fokus zwischenzeitlich woanders gelandet ist.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      // Aus der Sprachliste erst eine Ebene zurück, dann zu.
      if (view === "language") { restoreLanguageRow.current = true; setView("root"); }
      else close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, view]);

  const commitLang = (c: string) => {
    setCode(c);
    // Die Sprache steht in der URL: umschalten heißt auf die gleichwertige /<lang>/-Route
    // wechseln (voller Neuaufbau), damit auch server-gerenderte SEO-Körper mitziehen.
    const here = (typeof window !== "undefined" ? window.location.pathname : pathname) ?? "/";
    const search = typeof window !== "undefined" ? window.location.search : "";
    const target = localeUrlForLang(here, c);
    if (typeof window !== "undefined" && target !== here) {
      window.location.assign(target + search + window.location.hash);
      return; // die Seite geht ohnehin weg
    }
    close();
  };

  // Rechtliches. MIT Symbol, damit die Beschriftungen in derselben Spalte beginnen wie die
  // Einstellungszeilen darueber — ohne das zerfaellt die Liste optisch in zwei Raster.
  const legal: Array<{ href: string; label: string; icon: LucideIcon }> = [
    { href: "/about", label: t("foot.about"), icon: Info },
    { href: "/imprint", label: legalT(code, "foot.imprint"), icon: FileText },
    { href: "/privacy", label: legalT(code, "foot.privacy"), icon: ShieldCheck },
    { href: "/contact", label: legalT(code, "foot.contact"), icon: Mail },
  ];

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => { if (open) close(); else setOpen(true); }}
        aria-label={menuLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        className="glass grid h-[38px] place-items-center rounded-2xl px-3 text-ink-soft transition hover:text-ink active:scale-95 pointer-coarse:h-11 pointer-coarse:min-w-11"
      >
        {open ? <X className="size-4" strokeWidth={1.9} aria-hidden="true" /> : <Menu className="size-4" strokeWidth={1.9} aria-hidden="true" />}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={close} aria-hidden="true" />
          <div
            ref={panelRef}
            id={panelId}
            role="menu"
            tabIndex={view === "root" ? 0 : undefined}
            aria-label={menuLabel}
            onKeyDown={(event) => {
              const items = Array.from(panelRef.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]:not([disabled])') ?? []);
              const current = items.indexOf(document.activeElement as HTMLElement);
              let next: HTMLElement | undefined;
              if (event.key === "ArrowDown") next = items[(current + 1) % items.length];
              if (event.key === "ArrowUp") next = items[current < 0 ? items.length - 1 : (current - 1 + items.length) % items.length];
              if (event.key === "Home") next = items[0];
              if (event.key === "End") next = items.at(-1);
              const backKey = getComputedStyle(event.currentTarget).direction === "rtl" ? "ArrowRight" : "ArrowLeft";
              if (event.key === backKey && view === "language") {
                event.preventDefault(); restoreLanguageRow.current = true; setView("root"); return;
              }
              if (event.key === "Tab") { close(); return; }
              if (event.key.length === 1 && event.key.trim() && !event.ctrlKey && !event.altKey && !event.metaKey) {
                const key = event.key.toLocaleLowerCase(code);
                const ordered = [...items.slice(current + 1), ...items.slice(0, current + 1)];
                next = ordered.find((item) => (item.getAttribute("aria-label") ?? item.textContent ?? "").trim().toLocaleLowerCase(code).startsWith(key));
              }
              if (next) {
                event.preventDefault();
                next.focus({ preventScroll: true });
                next.scrollIntoView?.({ block: "nearest", inline: "nearest" });
              }
            }}
            // Auf schmalen Geräten am VIEWPORT verankert, nicht am Knopf: ein
            // knopfverankertes Panel wächst nach links aus dem Bild heraus und wird von
            // body{overflow-x:hidden} abgeschnitten — dieselbe Falle, die die Sprachliste
            // vorher schon hatte. Ab md sitzt es wieder am Knopf.
            className={cn(
              "fixed end-3 top-[calc(60px+env(safe-area-inset-top,0px))] z-50 max-h-[calc(100dvh-76px-env(safe-area-inset-top,0px)-env(safe-area-inset-bottom,0px))] w-[min(92vw,20rem)] rounded-2xl border border-border bg-menu p-1.5 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)] backdrop-blur-2xl md:absolute md:end-0 md:top-[46px]",
              view === "root" ? "overflow-y-auto overscroll-contain" : "flex flex-col overflow-hidden",
            )}
          >
            {view === "root" ? (
              <>
                {/* Standort */}
                <button
                  type="button"
                  role="menuitem"
                  tabIndex={-1}
                  className={ROW}
                  disabled={locating}
                  aria-busy={locating}
                  onClick={() => {
                    void locate().then((p) => {
                      if (p) setPlace(p);
                      close();
                    });
                  }}
                >
                  {/* Settings rows wear the same tile as the menu (NavIcon, v1.25.95): brand hue
                      for the controls, neutral for the legal links below. */}
                  <NavIcon icon={locating ? Loader2 : LocateFixed} tone="brand" size="sm" iconClassName={locating ? "animate-spin" : undefined} />
                  <span className="flex-1 truncate">{myLocationLabel(code)}</span>
                </button>

                {/* Sprache — führt auf die zweite Ebene */}
                <button
                  type="button"
                  role="menuitem"
                  tabIndex={-1}
                  data-language-trigger
                  className={ROW}
                  onClick={() => setView("language")}
                >
                  <span className="grid size-7 shrink-0 place-items-center rounded-[9px] bg-veil" aria-hidden="true">
                    <Flag code={locale.country} className="text-base" />
                  </span>
                  <span className="flex-1 truncate">{t("lbl.language")}</span>
                  <span className="shrink-0 text-xs font-semibold uppercase text-ink-dim">{code}</span>
                  <ChevronRight className="size-4 shrink-0 text-ink-dim rtl:rotate-180" aria-hidden="true" />
                </button>

                {/* Einheiten — die Zeile IST der Umschalter. „°C / °F" braucht keine
                    Übersetzung; die Bedeutung trägt das aria-label. */}
                <button
                  type="button"
                  role="menuitemradio"
                  tabIndex={-1}
                  aria-checked={units === "imperial"}
                  aria-label={units === "metric" ? t("aria.toFahrenheit") : t("aria.toCelsius")}
                  className={ROW}
                  onClick={toggleUnits}
                >
                  <NavIcon icon={Thermometer} tone="brand" size="sm" />
                  <span className="flex-1" aria-hidden="true">
                    <bdi dir="ltr">
                      <span className={units === "metric" ? "font-semibold text-ink" : ""}>°C</span>
                      <span className="mx-1.5 text-ink-dim">/</span>
                      <span className={units === "imperial" ? "font-semibold text-ink" : ""}>°F</span>
                    </bdi>
                  </span>
                </button>

                {/* Erscheinungsbild */}
                <button
                  type="button"
                  role="menuitemcheckbox"
                  tabIndex={-1}
                  aria-checked={!isDark}
                  className={ROW}
                  onClick={toggleTheme}
                >
                  <NavIcon icon={isDark ? Sun : Moon} tone="brand" size="sm" />
                  <span className="flex-1 truncate">{themeLabel}</span>
                </button>

                <div className="my-1.5 h-px bg-border" role="separator" />

                {legal.map((it) => (
                  <Link
                    key={it.href}
                    href={localePath(it.href, code)}
                    role="menuitem"
                    tabIndex={-1}
                    onClick={close}
                    className={ROW}
                  >
                    <NavIcon icon={it.icon} tone="neutral" size="sm" />
                    <span className="flex-1 truncate">{it.label}</span>
                  </Link>
                ))}
              </>
            ) : (
              <>
                <button type="button" role="menuitem" tabIndex={-1} className={cn(ROW, "shrink-0 font-semibold text-ink")} onClick={() => { restoreLanguageRow.current = true; setView("root"); }}>
                  <ChevronLeft className="size-4 shrink-0 text-ink-dim rtl:rotate-180" aria-hidden="true" />
                  <span className="flex-1 truncate">{t("lbl.language")}</span>
                </button>
                <ul
                  role="group"
                  aria-label={t("lbl.language")}
                  tabIndex={0}
                  className="mt-1 min-h-0 flex-auto max-h-[min(60dvh,26rem)] overflow-y-auto overscroll-contain"
                >
                  {LOCALES.map((l) => (
                    <li key={l.code} role="none">
                      <button
                        type="button"
                        role="menuitemradio"
                        tabIndex={-1}
                        aria-checked={l.code === code}
                        onClick={() => commitLang(l.code)}
                        className={cn(ROW, l.code === code && "bg-veil text-ink")}
                      >
                        <Flag code={l.country} className="shrink-0 text-base" />
                        <span className="min-w-0 flex-1 truncate text-ink">{l.name}</span>
                        {!REVIEWED_LOCALES.has(l.code) && (
                          <span className="shrink-0 rounded bg-veil-strong px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-ink-dim">
                            beta
                          </span>
                        )}
                        {l.code === code && <Check className="size-4 shrink-0 text-brand" aria-hidden="true" />}
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
