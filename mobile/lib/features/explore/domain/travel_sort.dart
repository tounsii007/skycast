import '../../weather/domain/entities/weather_entities.dart';

/// Client-side re-sort axis for travel results (web iter51) — applied after the
/// briefs are fetched, no refetch. `comfort` = the category's natural order.
enum SortCrit { comfort, warm, clear, dry, calm, dayHigh, dayLow }

/// Sort key for a brief under criterion [s], higher = ranks first. Favourable
/// metrics are negated so the nicest value sorts to the top. [comfort] is the
/// category-appropriate comfort score, passed in because it depends on the
/// active category's scorer (beach/ski/comfort); it is only consulted for the
/// `comfort` criterion.
double sortValue(CurrentBrief b, SortCrit s, int comfort) => switch (s) {
      SortCrit.comfort => comfort.toDouble(),
      SortCrit.warm => b.temperature,
      SortCrit.clear => -b.cloudCover.toDouble(),
      SortCrit.dry => -b.precipProbMax.toDouble(),
      SortCrit.calm => -b.windSpeed,
      SortCrit.dayHigh => b.tempMax,
      SortCrit.dayLow => -b.tempMin,
    };
