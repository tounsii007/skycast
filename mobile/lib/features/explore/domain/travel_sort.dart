import '../../weather/domain/entities/weather_entities.dart';
import '../../ai/domain/activity_score.dart';

/// Client-side re-sort axis for travel results (web iter51) — applied after the
/// briefs are fetched, no refetch. `comfort` = the category's natural order. The
/// activity axes (hiking…grilling) rank cities by the shared [activityScore],
/// mirroring the web `/best-weather-for-<activity>` rankings.
enum SortCrit {
  comfort, warm, clear, dry, calm, dayHigh, dayLow,
  hiking, running, cycling, camping, grilling,
}

/// The activity a [SortCrit] maps to, or null for the weather axes.
Activity? sortActivity(SortCrit s) => switch (s) {
      SortCrit.hiking => Activity.hiking,
      SortCrit.running => Activity.running,
      SortCrit.cycling => Activity.cycling,
      SortCrit.camping => Activity.camping,
      SortCrit.grilling => Activity.grilling,
      _ => null,
    };

/// Sort key for a brief under criterion [s], higher = ranks first. Favourable
/// metrics are negated so the nicest value sorts to the top. [comfort] is the
/// category-appropriate comfort score, passed in because it depends on the
/// active category's scorer (beach/ski/comfort); it is only consulted for the
/// `comfort` criterion.
double sortValue(CurrentBrief b, SortCrit s, int comfort) {
  final activity = sortActivity(s);
  if (activity != null) {
    return activityScore(
      activity,
      ActivityInput(
        temp: b.temperature,
        windSpeed: b.windSpeed,
        precipProb: b.precipProbMax.toDouble(),
        cloudCover: b.cloudCover.toDouble(),
        weatherCode: b.weatherCode,
      ),
    ).toDouble();
  }
  return switch (s) {
    SortCrit.comfort => comfort.toDouble(),
    SortCrit.warm => b.temperature,
    SortCrit.clear => -b.cloudCover.toDouble(),
    SortCrit.dry => -b.precipProbMax.toDouble(),
    SortCrit.calm => -b.windSpeed,
    SortCrit.dayHigh => b.tempMax,
    SortCrit.dayLow => -b.tempMin,
    // Unreachable — activity axes handled above.
    SortCrit.hiking || SortCrit.running || SortCrit.cycling || SortCrit.camping || SortCrit.grilling => 0,
  };
}
