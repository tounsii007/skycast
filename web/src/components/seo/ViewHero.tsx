import { tint } from "@/lib/colors";
import { viewTheme } from "@/lib/seo/view-theme";

// Modern gradient hero for a pro-Open-Meteo view page. A rounded glass band carrying the view's
// signature gradient glow, a coloured eyebrow chip (the view's breadcrumb term), the H1 and the
// one-line summary. Reuses strings the page already has, so retro-fitting it onto an existing view
// needs no new copy — and therefore no new translation. Server component.
export function ViewHero({
  view,
  eyebrow,
  title,
  summary,
  dir = "ltr",
}: {
  view: string;
  eyebrow?: string;
  title: string;
  summary?: string;
  dir?: "ltr" | "rtl";
}) {
  const t = viewTheme(view);
  return (
    <header className="relative overflow-hidden rounded-3xl glass p-5 sm:p-6">
      {/* Signature gradient glow — two soft washes in the view's colours. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(120% 150% at ${dir === "rtl" ? "0%" : "100%"} 0%, ${tint(t.to, 20)}, transparent 60%), linear-gradient(135deg, ${tint(t.from, 16)}, transparent 55%)`,
        }}
      />
      {/* A thin accent hairline along the top edge. */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[3px]" style={{ background: `linear-gradient(90deg, ${t.from}, ${t.to})` }} />
      <div className="relative">
        {eyebrow && (
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide"
            style={{ background: tint(t.from, 16), color: t.from }}
          >
            <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ background: t.from }} />
            {eyebrow}
          </span>
        )}
        <h1 className={`text-2xl font-semibold tracking-tight text-ink text-balance hyphens-auto break-words sm:text-3xl ${eyebrow ? "mt-2.5" : ""}`}>{title}</h1>
        {summary && <p className="mt-2 text-sm leading-relaxed text-ink-soft">{summary}</p>}
      </div>
    </header>
  );
}
