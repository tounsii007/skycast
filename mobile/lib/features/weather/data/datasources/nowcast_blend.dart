// NOWCAST BLENDING — short-range precipitation accuracy (ported from web `nowcast-blend.ts`,
// kept behaviourally identical so both platforms agree).
//
// For the next ~2 hours a radar-based nowcast beats any NWP model. Open-Meteo's
// `minutely_15` precipitation IS radar-nowcast-derived in supported regions, so we blend
// it into the hourly model precipitation near "now", weighting the nowcast fully at t=0 and
// decaying to the model by the blend horizon. Beyond the horizon (or where no nowcast
// exists) the model is untouched.
//
// All pure + defensive: any missing/misaligned data makes the integration a no-op, so it
// can never corrupt the forecast.

/// A single minutely-nowcast bucket surfaced to the UI.
class NowcastPoint {
  final DateTime time;
  final double precipitation; // mm in the 15-min bucket
  final int precipitationProbability; // %
  const NowcastPoint(this.time, this.precipitation, this.precipitationProbability);
}

double _num(dynamic v) =>
    v == null ? double.nan : (v is num ? v.toDouble() : double.tryParse('$v') ?? double.nan);

/// Linear time-decay weight for the nowcast at hour-offset [k] within the window:
/// 1 at k=0 → 0 at k=[blendHours].
double nowcastWeight(int k, int blendHours) {
  if (blendHours <= 0 || k < 0 || k >= blendHours) return 0;
  return 1 - k / blendHours;
}

String _hourKey(String iso) => iso.length >= 13 ? iso.substring(0, 13) : iso;
String _minuteKey(String iso) => iso.length >= 16 ? iso.substring(0, 16) : iso;

/// Sum the 15-minute precip into hourly buckets aligned to [hourlyTimes]. Returns an array
/// parallel to [hourlyTimes]: the bucketed nowcast precip, or null for an hour the nowcast
/// doesn't cover. Hour key = the shared "YYYY-MM-DDTHH" prefix.
List<double?> alignMinutely15(
  List<String> hourlyTimes,
  List<String> m15Times,
  List<dynamic> m15Precip,
) {
  final byHour = <String, double>{};
  for (var i = 0; i < m15Times.length; i++) {
    final p = i < m15Precip.length ? _num(m15Precip[i]) : double.nan;
    if (p.isFinite) {
      final h = _hourKey(m15Times[i]);
      byHour[h] = (byHour[h] ?? 0) + p;
    }
  }
  return [for (final t in hourlyTimes) byHour[_hourKey(t)]];
}

/// Blend [blendHours] of the hourly model precip starting at [fromIdx] with the aligned
/// nowcast precip, weighting the nowcast high near now. Returns a NEW list; model values are
/// kept where the nowcast is missing or outside the window.
List<double> blendNowcastPrecip(
  List<double> modelPrecip,
  List<double?> nowcast,
  int fromIdx, {
  int blendHours = 2,
}) {
  final out = List<double>.from(modelPrecip);
  for (var k = 0; k < blendHours; k++) {
    final i = fromIdx + k;
    if (i < 0 || i >= out.length) continue;
    final nc = i < nowcast.length ? nowcast[i] : null;
    if (nc == null || !nc.isFinite || !out[i].isFinite) continue;
    final w = nowcastWeight(k, blendHours);
    out[i] = w * nc + (1 - w) * out[i];
  }
  return out;
}

/// Index of the hourly step that contains [isoNow] (hour-prefix match), else 0.
int hourIndexFor(List<String> hourlyTimes, String isoNow) {
  final h = _hourKey(isoNow);
  final i = hourlyTimes.indexWhere((t) => _hourKey(t) == h);
  return i >= 0 ? i : 0;
}

/// Extract a compact minutely-nowcast series (the next [count] 15-min buckets at/after
/// `current.time`) from a parsed Open-Meteo body's minutely_15 block. Returns [] when there
/// is no minutely coverage (most regions / the MET Norway fallback), so the caller can attach
/// it unconditionally and the UI hides an empty series. Pure + defensive.
List<NowcastPoint> extractNowcast(dynamic body, {int count = 8}) {
  try {
    final b = body as Map?;
    final m15 = b?['minutely_15'] as Map?;
    final times = m15?['time'];
    final precip = m15?['precipitation'];
    if (times is! List || times.isEmpty || precip is! List) return const [];
    final prob = (m15?['precipitation_probability'] as List?) ?? const [];
    final current = b?['current'] as Map?;
    final now = _minuteKey((current?['time'] ?? '').toString());
    var start = times.indexWhere((t) => _minuteKey('$t').compareTo(now) >= 0);
    if (start < 0) start = 0;
    final out = <NowcastPoint>[];
    final end = start + count < times.length ? start + count : times.length;
    for (var i = start; i < end; i++) {
      final p = _num(precip[i]);
      final pr = i < prob.length ? _num(prob[i]) : double.nan;
      out.add(NowcastPoint(
        DateTime.tryParse('${times[i]}') ?? DateTime(1970),
        p.isFinite ? p : 0,
        pr.isFinite ? pr.round() : 0,
      ));
    }
    return out;
  } catch (_) {
    return const [];
  }
}

/// Blend the near-term hourly precipitation of a parsed forecast body IN PLACE using its
/// minutely_15 precipitation. Defensive no-op when any required field is absent or malformed
/// (so a body without minutely_15 — most regions/fallbacks — is unchanged). Returns [body].
dynamic applyNowcastToBody(dynamic body, {int blendHours = 2}) {
  try {
    final b = body as Map?;
    final hourly = b?['hourly'] as Map?;
    final m15 = b?['minutely_15'] as Map?;
    final hourlyTimes = hourly?['time'];
    final modelPrecip = hourly?['precipitation'];
    final m15Times = m15?['time'];
    final m15Precip = m15?['precipitation'];
    final now = (b?['current'] as Map?)?['time'];
    if (hourlyTimes is! List ||
        modelPrecip is! List ||
        m15Times is! List ||
        m15Precip is! List ||
        now == null) {
      return body;
    }
    final ht = hourlyTimes.map((e) => '$e').toList();
    final model = modelPrecip.map(_num).map((e) => e.isFinite ? e : double.nan).toList();
    final nowcast = alignMinutely15(ht, m15Times.map((e) => '$e').toList(), m15Precip);
    final fromIdx = hourIndexFor(ht, '$now');
    hourly!['precipitation'] = blendNowcastPrecip(model, nowcast, fromIdx, blendHours: blendHours);
    return body;
  } catch (_) {
    return body;
  }
}
