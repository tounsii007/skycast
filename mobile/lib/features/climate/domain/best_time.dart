// "Best time to visit" — per-month visit-comfort scoring from monthly climate
// normals, ported verbatim from the web `BestTimeView.evalMonth` so the two apps
// agree. Pure + deterministic → unit tested. temp = monthly mean (°C), rain =
// monthly precipitation total (mm). A daytime-high estimate (mean + 7) drives the
// temperature comfort band; heavy months are penalised on rainfall.

enum VisitBand { ideal, good, fair, avoid }

class MonthEval {
  final int month; // 0 = January … 11 = December
  final double? temp;
  final double? rain;
  final int score; // 0–100
  final VisitBand band;
  const MonthEval(this.month, this.temp, this.rain, this.score, this.band);
}

bool _nn(double? x) => x != null && x.isFinite;

VisitBand _band(int score) => score >= 75
    ? VisitBand.ideal
    : score >= 55
        ? VisitBand.good
        : score >= 38
            ? VisitBand.fair
            : VisitBand.avoid;

/// Scores one month. [maxRain] is the wettest month's total, used only for the
/// (UI-side) "rainy" tag threshold; it does not affect the score.
MonthEval evalMonth(int m, double? temp, double? rain) {
  if (!_nn(temp)) return MonthEval(m, null, rain, 0, VisitBand.avoid);
  final highEst = temp! + 7;
  final tScore = (highEst >= 20 && highEst <= 28)
      ? 100.0
      : (100 - (highEst < 20 ? 20 - highEst : highEst - 28) * 6).clamp(0, 100).toDouble();
  final rScore = !_nn(rain) ? 80.0 : (100 - rain! * 0.55).clamp(0, 100).toDouble();
  final score = (tScore * 0.62 + rScore * 0.38).round();
  return MonthEval(m, temp, rain, score, _band(score));
}

/// Evaluates all 12 months from the climate normals ([monthlyTemp] may contain
/// nulls where a month has no normal; [monthlyPrecip] is mm totals).
List<MonthEval> evalMonths(List<double?> monthlyTemp, List<double> monthlyPrecip) {
  return List.generate(12, (m) {
    final rain = m < monthlyPrecip.length ? monthlyPrecip[m] : null;
    return evalMonth(m, m < monthlyTemp.length ? monthlyTemp[m] : null, rain);
  });
}

/// The month indices (0–11) whose score ties the maximum — the best time(s) to
/// visit. Empty when no month has a usable temperature normal.
List<int> bestMonths(List<MonthEval> evals) {
  var best = -1;
  for (final e in evals) {
    if (e.temp != null && e.score > best) best = e.score;
  }
  if (best < 0) return const [];
  return [for (final e in evals) if (e.temp != null && e.score == best) e.month];
}
