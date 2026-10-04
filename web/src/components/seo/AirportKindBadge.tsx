import type { AirportKind } from "@/lib/seo/airports";
import { labelSep } from "@/lib/i18n-punctuation";

/** What the place actually is, said once, under the heading.
 *
 *  The reason this exists: /airport-weather/qiz published "Flughafen Bizerte-Sidi" for what is
 *  Bizerte Sidi Ahmed AIR BASE. The heading itself now carries the right noun (h1_mil), but a
 *  heading cannot say "and that is why there are no departures here" — the badge can, and it is
 *  the only place a joint civil–military field or a closed airport gets flagged at all, since
 *  both of those keep the ordinary heading on purpose.
 */
const TONE: Record<AirportKind, string> = {
  mil: "border-danger/35 bg-danger/12 text-danger",
  mixed: "border-warn/35 bg-warn/12 text-warn",
  heli: "border-brand/35 bg-brand/12 text-brand",
  sea: "border-brand/35 bg-brand/12 text-brand",
  closed: "border-line bg-surface-2 text-ink-dim",
};

export function AirportKindBadge({ kind, label, note, officialName, officialLabel, lang }: {
  kind: AirportKind;
  label: string;
  note: string;
  officialName?: string;
  officialLabel: string;
  lang: string;
}) {
  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
      <span className={`inline-flex items-center rounded-full border px-2 py-0.5 font-semibold uppercase tracking-wide ${TONE[kind]}`}>
        {label}
      </span>
      {note ? <span className="text-ink-dim">{note}</span> : null}
      {officialName ? (
        <span className="text-ink-dim">
          {officialLabel}{labelSep(lang)}{officialName}
        </span>
      ) : null}
    </div>
  );
}
