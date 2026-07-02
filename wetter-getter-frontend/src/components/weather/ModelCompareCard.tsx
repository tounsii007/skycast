import type { Locale } from "@/i18n/config";
import type { ModelCompareDay } from "@/lib/api";
import { Card } from "@/components/ui/Card";

// ICON vs GFS vs ECMWF daily-max comparison — model transparency as a trust signal
// (the feature Kachelmann/meteoblue differentiate with).
export function ModelCompareCard({ days, locale }: { days: ModelCompareDay[]; locale: Locale }) {
  const t = (de: string, en: string, fr: string) => (locale === "de" ? de : locale === "fr" ? fr : en);
  const fmtDay = (date: string) =>
    new Date(`${date}T12:00:00`).toLocaleDateString(locale === "en" ? "en-GB" : locale, { weekday: "short", day: "2-digit", month: "short" });
  const spread = (d: ModelCompareDay) => {
    const v = [d.icon, d.gfs, d.ecmwf].filter((x): x is number => x != null);
    return v.length >= 2 ? Math.max(...v) - Math.min(...v) : 0;
  };

  return (
    <Card className="card-pad" hover={false}>
      <h2 className="text-base font-semibold text-ink">
        {t("Modellvergleich: Tageshöchstwerte", "Model comparison: daily highs", "Comparaison des modèles : maximales")}
      </h2>
      <p className="mt-1 text-xs text-ink-muted">
        {t(
          "ICON (DWD) · GFS (NOAA) · IFS (ECMWF) — je näher die Modelle beieinander liegen, desto sicherer die Prognose.",
          "ICON (DWD) · GFS (NOAA) · IFS (ECMWF) — the closer the models agree, the more reliable the forecast.",
          "ICON (DWD) · GFS (NOAA) · IFS (ECMWF) — plus les modèles convergent, plus la prévision est fiable."
        )}
      </p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[440px] text-left text-sm">
          <thead>
            <tr className="border-b border-white/[0.08] text-xs uppercase tracking-wide text-ink-muted">
              <th className="py-1.5 pr-2 font-medium">{t("Tag", "Day", "Jour")}</th>
              <th className="py-1.5 pr-2 font-medium">ICON</th>
              <th className="py-1.5 pr-2 font-medium">GFS</th>
              <th className="py-1.5 pr-2 font-medium">ECMWF</th>
              <th className="py-1.5 font-medium">{t("Einigkeit", "Agreement", "Accord")}</th>
            </tr>
          </thead>
          <tbody>
            {days.map((d) => {
              const s = spread(d);
              const badge =
                s <= 1.5
                  ? { c: "text-good", label: t("einig", "tight", "convergent") }
                  : s <= 3.5
                    ? { c: "text-sun", label: t("moderat", "moderate", "modéré") }
                    : { c: "text-warm", label: t("uneinig", "diverging", "divergent") };
              return (
                <tr key={d.date} className="border-b border-white/[0.04] text-ink-muted">
                  <td className="py-1.5 pr-2 text-ink">{fmtDay(d.date)}</td>
                  <td className="py-1.5 pr-2">{d.icon != null ? `${Math.round(d.icon)}°` : "–"}</td>
                  <td className="py-1.5 pr-2">{d.gfs != null ? `${Math.round(d.gfs)}°` : "–"}</td>
                  <td className="py-1.5 pr-2">{d.ecmwf != null ? `${Math.round(d.ecmwf)}°` : "–"}</td>
                  <td className={`py-1.5 text-xs font-medium ${badge.c}`}>±{(s / 2).toFixed(1)}° · {badge.label}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
