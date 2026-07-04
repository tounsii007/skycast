import { PageHeader } from "@/components/ui/PageHeader";

// Shared shell for the trust/legal pages (Über uns, Datenschutz, Impressum). Calm, readable
// column — these pages are E-E-A-T + legal signals, not marketing. Sections are plain data
// so each page stays a thin content definition.
export interface LegalSection {
  h?: string;
  /** Paragraphs (plain strings) and/or a bullet list. */
  p?: string[];
  list?: string[];
}

export function LegalPage({
  title, subtitle, updated, sections,
}: { title: string; subtitle?: string; updated?: string; sections: LegalSection[] }) {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title={title} subtitle={subtitle} />
      {updated && <p className="mb-6 text-xs text-ink-faint">{updated}</p>}
      <div className="flex flex-col gap-7">
        {sections.map((s, i) => (
          <section key={i}>
            {s.h && <h2 className="mb-2 text-lg font-semibold text-ink">{s.h}</h2>}
            {s.p?.map((para, j) => (
              <p key={j} className="mb-2 text-[15px] leading-relaxed text-ink-muted">{para}</p>
            ))}
            {s.list && (
              <ul className="mt-1 flex list-disc flex-col gap-1 pl-5 text-[15px] leading-relaxed text-ink-muted">
                {s.list.map((li, j) => <li key={j}>{li}</li>)}
              </ul>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
