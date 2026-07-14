import 'entities/weather_entities.dart';

/// The plain-language state of the next ~2 hours of precipitation, derived from the
/// minutely radar nowcast. Powers the headline of the nowcast card.
enum NowcastState {
  /// It is raining now and a dry bucket is coming — "stops in N min".
  rainingStopsIn,

  /// It is raining now and stays wet through the whole window.
  rainingContinues,

  /// Dry now, rain arrives within the window — "starts in N min".
  dryStartsIn,

  /// Dry now and stays dry through the whole window.
  dryNoRain,

  /// No usable nowcast (empty series) — the card hides itself.
  none,
}

class NowcastSummary {
  final NowcastState state;

  /// Minutes until the transition (rain start/stop). 0 for the "continues"/"no rain"
  /// terminal states and for [NowcastState.none].
  final int minutes;

  /// Peak 15-min precipitation (mm) across the window — drives the headline number.
  final double peakMm;

  const NowcastSummary(this.state, this.minutes, this.peakMm);
}

/// Summarize a minutely nowcast series into a single headline.
///
/// [threshold] mm marks a 15-min bucket as "wet". Each bucket is 15 minutes, so the
/// transition time is `index * 15` minutes from now. Pure + defensive: an empty series
/// yields [NowcastState.none].
NowcastSummary summarizeNowcast(List<NowcastPoint> pts, {double threshold = 0.1}) {
  if (pts.isEmpty) return const NowcastSummary(NowcastState.none, 0, 0);
  var peak = 0.0;
  for (final p in pts) {
    if (p.precipitation > peak) peak = p.precipitation;
  }
  bool wet(int i) => pts[i].precipitation >= threshold;
  final rainingNow = wet(0);
  if (rainingNow) {
    // First dry bucket → rain stops then.
    for (var i = 1; i < pts.length; i++) {
      if (!wet(i)) return NowcastSummary(NowcastState.rainingStopsIn, i * 15, peak);
    }
    return NowcastSummary(NowcastState.rainingContinues, 0, peak);
  } else {
    // First wet bucket → rain starts then.
    for (var i = 1; i < pts.length; i++) {
      if (wet(i)) return NowcastSummary(NowcastState.dryStartsIn, i * 15, peak);
    }
    return NowcastSummary(NowcastState.dryNoRain, 0, peak);
  }
}

/// l10n key for a nowcast headline (resolved by the UI; `{v}` filled with [minutes]).
String nowcastHeadlineKey(NowcastState s) => switch (s) {
      NowcastState.rainingStopsIn => 'nowcast.rainStopsIn',
      NowcastState.rainingContinues => 'nowcast.rainingContinues',
      NowcastState.dryStartsIn => 'nowcast.rainStartsIn',
      NowcastState.dryNoRain => 'nowcast.dryNoRain',
      NowcastState.none => 'nowcast.dryNoRain',
    };
