import 'package:intl/intl.dart';
import '../../weather/domain/entities/weather_entities.dart';
import '../../../core/utils/units.dart';
import '../../../core/utils/weather_codes.dart';
import 'copilot_i18n.dart';

class CopilotContext {
  final GeoPlace place;
  final Forecast forecast;
  final AirQuality? air;
  final UnitSystem units;
  final String lang;
  const CopilotContext({
    required this.place,
    required this.forecast,
    this.air,
    required this.units,
    this.lang = 'en',
  });
}

class Recommendation {
  final String icon;
  final String title;
  final String detail;
  const Recommendation(this.icon, this.title, this.detail);
}

class Recommendations {
  final List<Recommendation> clothing;
  final List<Recommendation> activity;
  final List<Recommendation> health;
  final List<Recommendation> allergy;
  const Recommendations(this.clothing, this.activity, this.health, this.allergy);
}

String _cap(String s) => s.isEmpty ? s : s[0].toUpperCase() + s.substring(1);

String _uvKey(double uv) => switch (uv) {
      <= 2 => 'low',
      <= 5 => 'moderate',
      <= 7 => 'high',
      <= 10 => 'veryHigh',
      _ => 'extreme',
    };

// EPA 6-band scheme, identical to the web copilot's aqiKey: 101–150 is
// "unhealthy for sensitive groups" (unhealthySens), NOT plain "unhealthy"
// (151–200). The old 5-band scheme mislabelled 101–150 and disagreed with the
// Air-Quality card / units.dart's aqiBand for the same value.
String _aqiKey(double aqi) => switch (aqi) {
      <= 50 => 'good',
      <= 100 => 'moderate',
      <= 150 => 'unhealthySens',
      <= 200 => 'unhealthy',
      <= 300 => 'veryUnhealthy',
      _ => 'hazardous',
    };

String summarize(CopilotContext ctx) {
  final l = CopilotL10n(ctx.lang);
  final c = ctx.forecast.current;
  final temp = toTemp(c.temperature, ctx.units).round();
  final feels = toTemp(c.apparentTemperature, ctx.units).round();
  final parts = <String>[
    l.fmt('s.condTemp', {'cond': _cap(l.condition(weatherKind(c.weatherCode))), 'temp': '$temp', 'place': ctx.place.name}),
  ];
  if ((feels - temp).abs() >= 3) parts.add(l.fmt('s.feels', {'feels': '$feels'}));
  final rain = _nextRain(ctx.forecast, l);
  if (rain != null) {
    parts.add(l.fmt('s.rain', {'prob': '${rain.prob}', 'label': rain.label, 'when': rain.when}));
  } else {
    parts.add(l.p('s.noRain'));
  }
  if (ctx.forecast.daily.isNotEmpty) {
    final t = ctx.forecast.daily.first;
    parts.add(l.fmt('s.today', {'max': fmtTemp(t.tempMax, ctx.units), 'min': fmtTemp(t.tempMin, ctx.units)}));
  }
  if (c.uvIndex >= 6) parts.add(l.fmt('s.uv', {'band': l.uv(_uvKey(c.uvIndex))}));
  return parts.join(' ');
}

/// Escalating wind penalty (km/h), shared by [outdoorScore] + [hourlyOutdoor]
/// so the two can never drift. Mirrors the web copilot: the old flat −25 for
/// anything ≥46 km/h let a 120 km/h storm score like a 60 km/h near-gale.
double _windPenalty(double kmh) => switch (kmh) {
      > 88 => 60,
      > 60 => 45,
      > 45 => 30,
      > 30 => 12,
      _ => 0,
    };

/// Highest precipitation probability over the next few hours (0-100), or 0 when
/// the caller passed no hourly series.
///
/// `current` has no probability field, so rain that has not started yet is
/// invisible to the score: a clear afternoon two hours ahead of a 70%-likely
/// thunderstorm read exactly like a settled one. The window is deliberately
/// short — this score answers "should I go out now", not "how is the day".
/// Mirrors nearTermRainRisk() in web/src/lib/copilot-engine.ts.
int _nearTermRainRisk(CopilotContext ctx) {
  final hours = ctx.forecast.hourly;
  if (hours.isEmpty) return 0;
  final now = ctx.forecast.current.time;
  final ahead = hours.where((h) => !h.time.isBefore(now)).toList();
  final window = (ahead.isNotEmpty ? ahead : hours).take(3);
  var max = 0;
  for (final h in window) {
    if (h.precipitationProbability > max) max = h.precipitationProbability;
  }
  return max;
}

int outdoorScore(CopilotContext ctx) {
  final c = ctx.forecast.current;
  final kind = weatherKind(c.weatherCode);
  var s = 100.0;
  switch (kind) {
    case WeatherKind.thunder: s -= 70; break;
    case WeatherKind.rain: s -= 45; break;
    case WeatherKind.snow: s -= 40; break;
    case WeatherKind.drizzle: s -= 25; break;
    case WeatherKind.fog: s -= 20; break;
    case WeatherKind.cloudy: s -= 8; break;
    default: break;
  }
  final t = c.apparentTemperature;
  if (t < -5 || t > 35) {
    s -= 35;
  } else if (t < 3 || t > 30) {
    s -= 18;
  } else if (t < 8 || t > 27) {
    s -= 8;
  }
  s -= _windPenalty(c.windSpeed);
  if (c.uvIndex >= 9) s -= 12;
  // Rain that is coming but has not arrived. Humidity deliberately has NO term of
  // its own: apparentTemperature is computed from it, so the bands above already
  // carry it — 30 °C reads as 28 °C felt at 25% RH and 38 °C at 95%.
  final rainRisk = _nearTermRainRisk(ctx);
  if (rainRisk >= 70) {
    s -= 20;
  } else if (rainRisk >= 40) {
    s -= 10;
  } else if (rainRisk >= 20) {
    s -= 4;
  }
  return s.clamp(0, 100).round();
}

/// A single hour's outdoor-suitability score (0-100) for the strip.
class HourScore {
  final DateTime time;
  final int score;
  final bool isDay;
  const HourScore(this.time, this.score, this.isDay);
}

/// The best contiguous stretch of good outdoor conditions today.
class OutdoorWindow {
  final DateTime start;
  final DateTime end;
  final int score;
  const OutdoorWindow(this.start, this.end, this.score);
}

/// Per-hour outdoor score for the next [n] hours (mirrors the web
/// `hourlyOutdoor`): same weather/temp/wind penalties as [outdoorScore], plus
/// a precipitation-probability penalty and a small night penalty.
List<HourScore> hourlyOutdoor(CopilotContext ctx, [int n = 14]) {
  final now = ctx.forecast.current.time;
  final floor = DateTime(now.year, now.month, now.day, now.hour);
  final future = ctx.forecast.hourly.where((h) => !h.time.isBefore(floor)).take(n);
  return future.map((h) {
    var s = 100.0;
    switch (weatherKind(h.weatherCode)) {
      case WeatherKind.thunder: s -= 70; break;
      case WeatherKind.rain: s -= 45; break;
      case WeatherKind.snow: s -= 40; break;
      case WeatherKind.drizzle: s -= 25; break;
      case WeatherKind.fog: s -= 20; break;
      case WeatherKind.cloudy: s -= 8; break;
      default: break;
    }
    final t = h.temperature;
    if (t < -5 || t > 35) {
      s -= 35;
    } else if (t < 3 || t > 30) {
      s -= 18;
    } else if (t < 8 || t > 27) {
      s -= 8;
    }
    s -= _windPenalty(h.windSpeed);
    if (h.precipitationProbability >= 60) {
      s -= 22;
    } else if (h.precipitationProbability >= 30) {
      s -= 10;
    }
    if (!h.isDay) s -= 6;
    return HourScore(h.time, s.clamp(0, 100).round(), h.isDay);
  }).toList();
}

/// The highest-average contiguous window of length [len] across [hours].
OutdoorWindow? bestOutdoorWindow(List<HourScore> hours, [int len = 3]) {
  if (hours.length < len) return null;
  var bestAvg = -1.0;
  var bestI = 0;
  for (var i = 0; i + len <= hours.length; i++) {
    var sum = 0;
    for (var j = i; j < i + len; j++) {
      sum += hours[j].score;
    }
    final avg = sum / len;
    if (avg > bestAvg) {
      bestAvg = avg;
      bestI = i;
    }
  }
  return OutdoorWindow(hours[bestI].time, hours[bestI + len - 1].time, bestAvg.round());
}

Recommendations recommendations(CopilotContext ctx) {
  final l = CopilotL10n(ctx.lang);
  final c = ctx.forecast.current;
  final info = weatherInfo(c.weatherCode);
  final wet = [WeatherKind.rain, WeatherKind.drizzle, WeatherKind.thunder].contains(info.kind);
  final feels = c.apparentTemperature;

  Recommendation r(String icon, String key) => Recommendation(icon, l.p('$key.t'), l.p('$key.d'));

  final clothing = <Recommendation>[];
  if (feels <= 0) {
    clothing.add(r('🧥', 'r.cloth.heavy'));
  } else if (feels <= 8) {
    clothing.add(r('🧥', 'r.cloth.jacket'));
  } else if (feels <= 15) {
    clothing.add(r('🧶', 'r.cloth.light'));
  } else if (feels <= 23) {
    clothing.add(r('👕', 'r.cloth.mild'));
  } else if (feels <= 30) {
    clothing.add(r('🩳', 'r.cloth.breathable'));
  } else {
    clothing.add(r('🥵', 'r.cloth.minimal'));
  }
  if (wet) clothing.add(r('☔', 'r.cloth.rain'));

  final activity = _activityRecs(ctx, l);

  final health = <Recommendation>[];
  if (c.uvIndex >= 6) {
    health.add(Recommendation('🧴', l.fmt('r.hlth.uv.t', {'band': l.uv(_uvKey(c.uvIndex))}), l.p('r.hlth.uv.d')));
  }
  if (c.temperature >= 32) health.add(r('🥵', 'r.hlth.heat'));
  if (c.temperature <= -5) health.add(r('🥶', 'r.hlth.cold'));
  final air = ctx.air;
  if (air != null && air.aqi > 100) {
    health.add(Recommendation('😷',
        l.fmt('r.hlth.air.t', {'cat': l.aqi(_aqiKey(air.aqi))}),
        l.fmt('r.hlth.air.d', {'aqi': '${air.aqi.round()}'})));
  }
  if (health.isEmpty) health.add(r('✅', 'r.hlth.none'));

  return Recommendations(clothing, activity, health, _pollen(ctx.air, l));
}

/// Three weather-appropriate activity ideas (mirrors the web copilot's
/// activityRecs): keyed off the current weather kind + feels-like + wind + UV,
/// so a thunderstorm suggests indoor plans, a snowy day winter activities, a
/// hot day swimming and shade, etc. Replaces the old single score-only line.
/// Pure + synchronous over already-fetched fields. Uses the shared `r.act2.*`
/// phrase set so both apps name the same activities.
List<Recommendation> _activityRecs(CopilotContext ctx, CopilotL10n l) {
  final c = ctx.forecast.current;
  final kind = weatherKind(c.weatherCode);
  final feels = c.apparentTemperature;
  final wind = c.windSpeed; // km/h
  final uv = c.uvIndex;
  final out = <Recommendation>[];
  void r(String icon, String key) =>
      out.add(Recommendation(icon, l.p('$key.t'), l.p('$key.d')));

  // Precipitation/visibility hazards take precedence over temperature.
  switch (kind) {
    case WeatherKind.thunder:
      r('🏛️', 'r.act2.museum'); r('☕', 'r.act2.cafe'); r('🎬', 'r.act2.movie');
      return out;
    case WeatherKind.rain:
      r('🖼️', 'r.act2.gallery'); r('🛍️', 'r.act2.shop'); r('🍳', 'r.act2.cook');
      return out;
    case WeatherKind.drizzle:
      r('☂️', 'r.act2.briskwalk'); r('☕', 'r.act2.cafe'); r('📚', 'r.act2.library');
      return out;
    case WeatherKind.snow:
      if (feels <= -2) {
        r('⛷️', 'r.act2.ski'); r('☃️', 'r.act2.snowman'); r('🍫', 'r.act2.cocoa');
      } else {
        r('🥾', 'r.act2.snowwalk'); r('📸', 'r.act2.snowphoto'); r('☕', 'r.act2.cafe');
      }
      return out;
    case WeatherKind.fog:
      r('🚶', 'r.act2.fogwalk'); r('📷', 'r.act2.fogphoto'); r('🧘', 'r.act2.yoga');
      return out;
    default:
      break;
  }
  if (wind > 50) {
    r('🪁', 'r.act2.kite'); r('🏛️', 'r.act2.museum'); r('🧗', 'r.act2.climbgym');
    return out;
  }
  if (feels >= 30) {
    r('🏊', 'r.act2.swim'); r('🌳', 'r.act2.shadepark');
    uv >= 8 ? r('🌅', 'r.act2.dawnwalk') : r('🍦', 'r.act2.icecream');
    return out;
  }
  if (feels <= 0) {
    r('⛸️', 'r.act2.skate'); r('🥾', 'r.act2.briskhike'); r('☕', 'r.act2.cafe');
    return out;
  }
  if (feels <= 8) {
    r('🥾', 'r.act2.hike'); r('🚴', 'r.act2.cycle'); r('📷', 'r.act2.photo');
    return out;
  }
  if (kind == WeatherKind.cloudy) {
    r('🚶', 'r.act2.walk'); r('🚴', 'r.act2.cycle'); r('🏃', 'r.act2.run');
    return out;
  }
  r('🏃', 'r.act2.run'); r('🥾', 'r.act2.hike'); r('🧺', 'r.act2.picnic');
  return out;
}

List<Recommendation> _pollen(AirQuality? air, CopilotL10n l) {
  if (air == null || air.pollen.isEmpty) {
    return [Recommendation('🌿', l.p('r.alg.low.t'), l.p('r.alg.low.d'))];
  }
  final entries = air.pollen.entries.where((e) => e.value > 0).toList()
    ..sort((a, b) => b.value.compareTo(a.value));
  if (entries.isEmpty) return [Recommendation('🌿', l.p('r.alg.low.t'), l.p('r.alg.low.d'))];
  return entries.take(3).map((e) {
    final levelKey = e.value > 50 ? 'High' : (e.value > 20 ? 'Moderate' : 'Low');
    final name = '${e.key[0].toUpperCase()}${e.key.substring(1)}';
    return Recommendation(
      levelKey == 'High' ? '🤧' : '🌼',
      '$name ${l.pollenLevel('pollen')}: ${l.pollenLevel(levelKey)}',
      l.pollenLevel('grain').replaceAll('{n}', '${e.value.round()}'),
    );
  }).toList();
}

/// Detects an intent from free-typed [question] via multilingual keyword
/// matching, then delegates to [answerIntent]. Suggestion chips should call
/// [answerIntent] directly with their known intent key instead of routing
/// through this text round-trip.
String answer(String question, CopilotContext ctx) {
  return answerIntent(detectIntent(question, ctx), ctx);
}

/// Maps free-typed [question] to an intent key using the active language's
/// keywords (plus English). Returns 'fallback' when nothing matches. This is
/// the only place that re-parses user text; chips bypass it entirely.
String detectIntent(String question, CopilotContext ctx) {
  final l = CopilotL10n(ctx.lang);
  final q = question.toLowerCase();
  bool has(String intent) => l.keywords(intent).any((w) => q.contains(w));

  if (has('rain')) return 'rain';
  if (has('swim')) return 'swim';
  if (has('wear')) return 'wear';
  if (has('outdoor')) return 'outdoor';
  if (has('uv')) return 'uv';
  if (has('air')) return 'air';
  if (has('allergy')) return 'allergy';
  if (has('wind')) return 'wind';
  if (has('tomorrow') && ctx.forecast.daily.length > 1) return 'tomorrow';
  if (has('week') && ctx.forecast.daily.isNotEmpty) return 'week';
  if (has('temp')) return 'temp';
  if (has('greeting')) return 'greeting';
  if (has('where') || RegExp(r'\bin\s+[a-zà-ÿ]').hasMatch(q)) return 'where';
  return 'fallback';
}

/// Produces the answer text for a known [intent] key, independent of any
/// language-specific wording. Suggestion chips call this directly so a tap
/// never depends on the localized chip label re-parsing back to its intent.
String answerIntent(String intent, CopilotContext ctx) {
  final l = CopilotL10n(ctx.lang);
  final c = ctx.forecast.current;
  final spd = speedUnit(ctx.units);

  switch (intent) {
    case 'rain':
      final r = _nextRain(ctx.forecast, l);
      return r != null
          ? l.fmt('a.umbrellaYes', {'prob': '${r.prob}', 'label': r.label, 'when': r.when, 'place': ctx.place.name})
          : l.fmt('a.umbrellaNo', {'place': ctx.place.name});
    case 'wear':
      return recommendations(ctx).clothing.map((r) => '${r.icon} ${r.title} — ${r.detail}').join('  ');
    case 'outdoor':
      final s = outdoorScore(ctx);
      final verdict = l.p(s >= 75 ? 'v.great' : (s >= 50 ? 'v.okay' : 'v.poor'));
      return l.fmt('a.outdoor', {
        'verdict': verdict, 'score': '$s', 'cond': l.condition(weatherKind(c.weatherCode)),
        'temp': fmtTemp(c.temperature, ctx.units), 'wind': fmtSpeed(c.windSpeed, ctx.units), 'spd': spd,
      });
    case 'uv':
      return l.fmt('a.uv', {'uv': '${c.uvIndex.round()}', 'band': l.uv(_uvKey(c.uvIndex)), 'advice': l.p(c.uvIndex >= 6 ? 'a.uvHigh' : 'a.uvLow')});
    case 'air':
      final air = ctx.air;
      if (air == null) return l.p('a.airNoData');
      return l.fmt('a.air', {'cat': l.aqi(_aqiKey(air.aqi)), 'aqi': '${air.aqi.round()}', 'pm': '${air.pm25.round()}', 'note': l.p(air.aqi > 100 ? 'a.airHigh' : 'a.airOk')});
    case 'allergy':
      return recommendations(ctx).allergy.map((r) => '${r.icon} ${r.title} — ${r.detail}').join('  ');
    case 'wind':
      return l.fmt('a.wind', {'wind': fmtSpeed(c.windSpeed, ctx.units), 'spd': spd, 'dir': compassLtr(compass(c.windDirection, l.lang), l.lang), 'gust': fmtSpeed(c.windGusts, ctx.units)});
    case 'tomorrow':
      if (ctx.forecast.daily.length > 1) {
        final d = ctx.forecast.daily[1];
        return l.fmt('a.tomorrow', {'place': ctx.place.name, 'cond': l.condition(weatherKind(d.weatherCode)), 'min': fmtTemp(d.tempMin, ctx.units), 'max': fmtTemp(d.tempMax, ctx.units), 'prob': '${d.precipitationProbability}'});
      }
      return l.fmt('a.fallback', {'place': ctx.place.name});
    case 'week':
      final days = ctx.forecast.daily.take(5).toList();
      if (days.isEmpty) return l.fmt('a.fallback', {'place': ctx.place.name});
      final lines = days.map((d) => l.fmt('a.weekDay', {
            'day': _cap(DateFormat.E(ctx.lang).format(d.date)),
            'cond': l.condition(weatherKind(d.weatherCode)),
            'min': fmtTemp(d.tempMin, ctx.units),
            'max': fmtTemp(d.tempMax, ctx.units),
            'prob': '${d.precipitationProbability}',
          })).join('\n');
      return l.fmt('a.week', {'place': ctx.place.name, 'days': lines});
    case 'temp':
      return l.fmt('a.temp', {'temp': fmtTemp(c.temperature, ctx.units), 'place': ctx.place.name, 'feels': fmtTemp(c.apparentTemperature, ctx.units), 'cond': l.condition(weatherKind(c.weatherCode))});
    case 'greeting':
      return l.fmt('a.greeting', {'place': ctx.place.name});
    case 'where':
      final loc = ctx.place.country.isNotEmpty ? '${ctx.place.name}, ${ctx.place.country}' : ctx.place.name;
      return l.fmt('a.location', {'place': loc});
    case 'swim':
      final kind = weatherKind(c.weatherCode);
      final ok = c.temperature >= 24 &&
          c.windSpeed < 25 &&
          kind != WeatherKind.thunder &&
          kind != WeatherKind.rain &&
          kind != WeatherKind.drizzle;
      return l.fmt(ok ? 'a.swimYes' : 'a.swimNo', {'place': ctx.place.name, 'temp': fmtTemp(c.temperature, ctx.units)});
    default:
      return l.fmt('a.fallback', {'place': ctx.place.name});
  }
}

class _Rain {
  final int prob;
  final String when;
  final String label;
  const _Rain(this.prob, this.when, this.label);
}

_Rain? _nextRain(Forecast f, CopilotL10n l) {
  final now = f.current.time;
  for (final h in f.hourly) {
    if (h.time.isBefore(now.subtract(const Duration(hours: 1)))) continue;
    if (h.precipitationProbability >= 40 ||
        [51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99].contains(h.weatherCode)) {
      return _Rain(
        h.precipitationProbability < 40 ? 40 : h.precipitationProbability,
        DateFormat.j().format(h.time),
        l.condition(weatherKind(h.weatherCode)),
      );
    }
    if (h.time.isAfter(now.add(const Duration(hours: 14)))) break;
  }
  return null;
}
