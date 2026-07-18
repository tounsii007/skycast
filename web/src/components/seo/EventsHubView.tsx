"use client";

// Client index for /event-weather. The server computes each event's CURRENT edition (exact
// dates, lifecycle phase, countdown) and emits English JSON-LD; this view renders the cards
// in the app locale. Events are pre-sorted by the server (soonest first), so the hub always
// leads with what's happening now or next.
import Link from "next/link";
import { m as motion, useReducedMotion } from "framer-motion";
import { CalendarDays } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { dtf } from "@/lib/intl-cache";
import { fmtNum } from "@/lib/units";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import type { EventPhase } from "@/lib/seo/event-schedule";

export interface HubCard {
  slug: string;
  name: string;
  city: string;
  countryCode: string;
  country: string;
  start: string; // ISO
  end: string; // ISO
  year: number;
  phase: EventPhase;
  daysUntil: number;
}

const interp = (s: string, p: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => p[k] ?? "");
const atUTC = (iso: string) => new Date(`${iso}T00:00:00Z`);

const container = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };

export function EventsHubView({ cards, children }: { cards: HubCard[]; children?: React.ReactNode }) {
  const { t, tag, code } = useLocale();
  const reduce = useReducedMotion() ?? false;
  const item = {
    hidden: { opacity: reduce ? 1 : 0, y: reduce ? 0 : 10 },
    show: { opacity: 1, y: 0, transition: { duration: reduce ? 0 : 0.35, ease: [0.2, 0.8, 0.2, 1] as const } },
  };

  const dayMonth = { day: "numeric", month: "short", timeZone: "UTC" } as const;
  const dateLabel = (c: HubCard) => {
    const s = dtf(tag, dayMonth).format(atUTC(c.start));
    const e = dtf(tag, { ...dayMonth, year: "numeric" }).format(atUTC(c.end));
    return c.start === c.end ? e : `${s} – ${e}`;
  };
  const badge = (c: HubCard) =>
    c.phase === "running"
      ? t("ev.runningNow")
      : c.daysUntil <= 0
        ? t("ev.startsToday")
        : c.daysUntil === 1
          ? t("ev.startsTomorrow")
          : interp(t("ev.countdown"), { days: fmtNum(c.daysUntil, tag) });

  return (
    <motion.div className="space-y-5 pb-6" variants={container} initial="hidden" animate="show">
      <motion.nav variants={item} className="text-xs text-ink-dim" aria-label={t("lbl.breadcrumb")}>
        <Link href="/" className="transition hover:text-ink">{t("ev.home")}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">{t("evh.heading")}</span>
      </motion.nav>

      <motion.header variants={item}>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{t("evh.heading")}</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{t("evh.intro")}</p>
      </motion.header>

      <motion.ul variants={container} className="grid gap-2.5 sm:grid-cols-2">
        {cards.map((c) => (
          <motion.li key={c.slug} variants={item}>
            <Link
              href={`/event-weather/${c.slug}`}
              className="group flex h-full items-center justify-between gap-3 rounded-2xl glass px-4 py-3.5 transition hover:ring-1 hover:ring-brand/30"
            >
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-ink">{/\b\d{4}\b/.test(c.name) ? c.name : `${c.name} ${c.year}`}</div>
                <div className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-dim">
                  <CalendarDays className="size-3.5 shrink-0 text-brand" aria-hidden="true" />
                  <span className="truncate">{dateLabel(c)} · {localizedCity(c.city, code)}, {localizedCountry(c.countryCode, code, c.country)}</span>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-brand/15 px-2.5 py-1 text-[11px] font-semibold text-brand">{badge(c)}</span>
            </Link>
          </motion.li>
        ))}
      </motion.ul>

      {children && <motion.div variants={item}>{children}</motion.div>}
    </motion.div>
  );
}
