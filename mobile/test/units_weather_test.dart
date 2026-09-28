// Unit tests for the PURE logic in:
//   lib/core/utils/units.dart
//   lib/core/utils/weather_codes.dart
//
// These exercise the deterministic, side-effect-free helpers only:
// temperature / speed / distance conversion + formatting, compass bearings,
// the Magnus dew-point formula, UV & AQI band thresholds (including their exact
// inclusive/exclusive boundary semantics) with localized labels, the WMO
// weather-code -> WeatherKind mapping, and localizedCondition() across locales.
//
// Signatures verified against source before writing:
//   double toTemp(double c, UnitSystem u)
//   double toSpeed(double kmh, UnitSystem u)
//   double toDistance(double km, UnitSystem u)
//   String tempUnit/speedUnit/distUnit(UnitSystem u)
//   String fmtTemp(double c, UnitSystem u, {bool deg = true})
//   String fmtSpeed(double kmh, UnitSystem u)
//   String compass(num deg)
//   double dewPoint(double t, int rh)
//   Band aqiBand(double aqi) / Band uvBand(double uv)
//   String localizedUvBand(double uv, String lang)
//   String localizedAqiBand(double aqi, String lang)
//   WeatherKind weatherKind(int code) / WeatherInfo weatherInfo(int code)
//   String localizedCondition(WeatherKind kind, String lang)

import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/utils/units.dart';
import 'package:weathervio_mobile/core/utils/weather_codes.dart';

void main() {
  // ───────────────────────── Temperature conversion ─────────────────────────
  group('toTemp', () {
    test('metric is identity', () {
      expect(toTemp(0, UnitSystem.metric), 0);
      expect(toTemp(-12.5, UnitSystem.metric), -12.5);
      expect(toTemp(37.0, UnitSystem.metric), 37.0);
    });

    test('imperial applies C -> F (c * 1.8 + 32)', () {
      expect(toTemp(0, UnitSystem.imperial), closeTo(32, 1e-9));
      expect(toTemp(100, UnitSystem.imperial), closeTo(212, 1e-9));
      expect(toTemp(-40, UnitSystem.imperial), closeTo(-40, 1e-9)); // crossover
      expect(toTemp(37, UnitSystem.imperial), closeTo(98.6, 1e-9));
    });
  });

  // ───────────────────────────── Speed conversion ───────────────────────────
  group('toSpeed', () {
    test('metric is identity', () {
      expect(toSpeed(0, UnitSystem.metric), 0);
      expect(toSpeed(42.7, UnitSystem.metric), 42.7);
    });

    test('imperial applies km/h -> mph (* 0.621371)', () {
      expect(toSpeed(100, UnitSystem.imperial), closeTo(62.1371, 1e-4));
      expect(toSpeed(0, UnitSystem.imperial), 0);
      expect(toSpeed(50, UnitSystem.imperial), closeTo(31.06855, 1e-5));
    });
  });

  // ──────────────────────────── Distance conversion ─────────────────────────
  group('toDistance', () {
    test('metric is identity', () {
      expect(toDistance(0, UnitSystem.metric), 0);
      expect(toDistance(12.34, UnitSystem.metric), 12.34);
    });

    test('imperial applies km -> mi (* 0.621371)', () {
      expect(toDistance(1, UnitSystem.imperial), closeTo(0.621371, 1e-6));
      expect(toDistance(10, UnitSystem.imperial), closeTo(6.21371, 1e-5));
    });

    test('speed and distance share the same km->mi factor', () {
      expect(toDistance(80, UnitSystem.imperial),
          closeTo(toSpeed(80, UnitSystem.imperial), 1e-12));
    });
  });

  // ─────────────────────────────── Unit labels ──────────────────────────────
  group('unit label strings', () {
    test('tempUnit', () {
      expect(tempUnit(UnitSystem.metric), '°C');
      expect(tempUnit(UnitSystem.imperial), '°F');
    });
    test('speedUnit', () {
      expect(speedUnit(UnitSystem.metric), 'km/h');
      expect(speedUnit(UnitSystem.imperial), 'mph');
    });
    test('distUnit', () {
      expect(distUnit(UnitSystem.metric), 'km');
      expect(distUnit(UnitSystem.imperial), 'mi');
    });
  });

  // ──────────────────────────── fmtTemp formatting ──────────────────────────
  group('fmtTemp', () {
    test('rounds and appends degree symbol by default (metric)', () {
      expect(fmtTemp(20.4, UnitSystem.metric), '20°');
      expect(fmtTemp(20.5, UnitSystem.metric), '21°'); // round-half-up
      expect(fmtTemp(-0.4, UnitSystem.metric), '0°');
    });

    test('deg:false omits the degree symbol', () {
      expect(fmtTemp(20.4, UnitSystem.metric, deg: false), '20');
      expect(fmtTemp(20.5, UnitSystem.metric, deg: false), '21');
    });

    test('imperial converts then rounds', () {
      // 30°C -> 86°F exactly.
      expect(fmtTemp(30, UnitSystem.imperial), '86°');
      // 20°C -> 68°F exactly.
      expect(fmtTemp(20, UnitSystem.imperial, deg: false), '68');
      // 37°C -> 98.6°F -> rounds to 99.
      expect(fmtTemp(37, UnitSystem.imperial), '99°');
    });

    test('handles negative values with the degree glyph', () {
      expect(fmtTemp(-5.0, UnitSystem.metric), '-5°');
    });
  });

  // ──────────────────────────── fmtSpeed formatting ─────────────────────────
  group('fmtSpeed', () {
    test('metric rounds to nearest integer string', () {
      expect(fmtSpeed(12.4, UnitSystem.metric), '12');
      expect(fmtSpeed(12.5, UnitSystem.metric), '13');
      expect(fmtSpeed(0, UnitSystem.metric), '0');
    });

    test('imperial converts then rounds to integer string', () {
      // 100 km/h -> 62.1371 mph -> 62.
      expect(fmtSpeed(100, UnitSystem.imperial), '62');
      // 10 km/h -> 6.21 mph -> 6.
      expect(fmtSpeed(10, UnitSystem.imperial), '6');
    });
  });

  // ─────────────────────────────── compass() ────────────────────────────────
  group('compass', () {
    // The language is a required argument now: every call site had to be looked at when
    // the rose became per-language, and a forgotten one is a compile error rather than
    // an English label in a Greek sentence.
    test('cardinal bearings', () {
      expect(compass(0, 'en'), 'N');
      expect(compass(90, 'en'), 'E');
      expect(compass(180, 'en'), 'S');
      expect(compass(270, 'en'), 'W');
    });

    test('intercardinal + secondary intercardinal bearings', () {
      expect(compass(45, 'en'), 'NE');
      expect(compass(135, 'en'), 'SE');
      expect(compass(225, 'en'), 'SW');
      expect(compass(315, 'en'), 'NW');
      expect(compass(22.5, 'en'), 'NNE');
      expect(compass(247.5, 'en'), 'WSW');
    });

    test('wraps around the full circle (360 -> N)', () {
      expect(compass(360, 'en'), 'N');
      expect(compass(359, 'en'), 'N'); // 359/22.5=15.95 -> round 16 -> %16 = 0
      expect(compass(348.75, 'en'), 'N'); // exactly the NNW/N midpoint rounds to 16->N
    });

    test('rounds to the nearest of the 16 sectors', () {
      expect(compass(11, 'en'), 'N'); // <11.25 -> N
      expect(compass(12, 'en'), 'NNE'); // >11.25 -> NNE
    });

    test('an unknown or null language falls back to English, not to an empty label', () {
      expect(compass(90, null), 'E');
      expect(compass(90, 'xx'), 'E');
      // A BCP-47 tag is what Localizations hands out on some platforms.
      expect(compass(90, 'de-AT'), 'O');
    });
  });

  // ─────────────────────────────── dewPoint() ───────────────────────────────
  group('dewPoint (Magnus formula)', () {
    test('rh <= 0 returns the temperature unchanged (guard clause)', () {
      expect(dewPoint(15.0, 0), 15.0);
      expect(dewPoint(-3.5, -10), -3.5);
    });

    test('at 100% humidity dew point ~= air temperature', () {
      expect(dewPoint(20.0, 100), closeTo(20.0, 0.05));
      expect(dewPoint(0.0, 100), closeTo(0.0, 0.05));
      expect(dewPoint(30.0, 100), closeTo(30.0, 0.05));
    });

    test('dew point is below air temperature when humidity < 100%', () {
      final dp = dewPoint(25.0, 40);
      expect(dp, lessThan(25.0));
      // Reference value for 25C / 40% RH (Magnus, a=17.625,b=243.04) ~= 10.46C.
      expect(dp, closeTo(10.46, 0.1));
    });

    test('dew point increases monotonically with humidity at fixed temp', () {
      final low = dewPoint(20.0, 30);
      final mid = dewPoint(20.0, 60);
      final high = dewPoint(20.0, 90);
      expect(low, lessThan(mid));
      expect(mid, lessThan(high));
      expect(high, lessThan(20.0));
    });

    test('known reference: 30C / 50% RH ~= 18.45C', () {
      expect(dewPoint(30.0, 50), closeTo(18.45, 0.1));
    });
  });

  // ─────────────────────────── UV bands (thresholds) ────────────────────────
  group('uvBand thresholds (upper bound inclusive)', () {
    test('Low region: uv <= 2', () {
      expect(uvBand(0).label, 'Low');
      expect(uvBand(2).label, 'Low'); // boundary inclusive
    });

    test('Moderate region: 2 < uv <= 5', () {
      expect(uvBand(2.01).label, 'Moderate'); // just above the Low boundary
      expect(uvBand(3).label, 'Moderate');
      expect(uvBand(5).label, 'Moderate'); // boundary inclusive
    });

    test('High region: 5 < uv <= 7', () {
      expect(uvBand(5.01).label, 'High');
      expect(uvBand(7).label, 'High'); // boundary inclusive
    });

    test('Very high region: 7 < uv <= 10', () {
      expect(uvBand(7.01).label, 'Very high');
      expect(uvBand(10).label, 'Very high'); // boundary inclusive
    });

    test('Extreme region: uv > 10', () {
      expect(uvBand(10.01).label, 'Extreme');
      expect(uvBand(15).label, 'Extreme');
    });
  });

  // ────────────────────────── AQI bands (thresholds) ────────────────────────
  group('aqiBand thresholds (upper bound inclusive)', () {
    test('Good: aqi <= 50', () {
      expect(aqiBand(0).label, 'Good');
      expect(aqiBand(50).label, 'Good'); // boundary inclusive
    });

    test('Moderate: 50 < aqi <= 100', () {
      expect(aqiBand(50.01).label, 'Moderate');
      expect(aqiBand(100).label, 'Moderate'); // boundary inclusive
    });

    test('Unhealthy (sensitive): 100 < aqi <= 150', () {
      expect(aqiBand(100.01).label, 'Unhealthy (sensitive)');
      expect(aqiBand(150).label, 'Unhealthy (sensitive)'); // boundary inclusive
    });

    test('Unhealthy: 150 < aqi <= 200', () {
      expect(aqiBand(150.01).label, 'Unhealthy');
      expect(aqiBand(200).label, 'Unhealthy'); // boundary inclusive
    });

    test('Very unhealthy: 200 < aqi <= 300', () {
      expect(aqiBand(200.01).label, 'Very unhealthy');
      expect(aqiBand(300).label, 'Very unhealthy'); // boundary inclusive
    });

    test('Hazardous: aqi > 300', () {
      expect(aqiBand(300.01).label, 'Hazardous');
      expect(aqiBand(500).label, 'Hazardous');
    });
  });

  // ──────────────── Localized UV band labels at boundaries ───────────────────
  group('localizedUvBand boundaries + locales', () {
    test('English labels track the five UV tiers at boundaries', () {
      expect(localizedUvBand(2, 'en'), 'Low');
      expect(localizedUvBand(2.01, 'en'), 'Moderate');
      expect(localizedUvBand(5, 'en'), 'Moderate');
      expect(localizedUvBand(5.01, 'en'), 'High');
      expect(localizedUvBand(7, 'en'), 'High');
      expect(localizedUvBand(7.01, 'en'), 'Very high');
      expect(localizedUvBand(10, 'en'), 'Very high');
      expect(localizedUvBand(10.01, 'en'), 'Extreme');
    });

    test('German labels', () {
      expect(localizedUvBand(1, 'de'), 'Niedrig');
      expect(localizedUvBand(4, 'de'), 'Mäßig');
      expect(localizedUvBand(6, 'de'), 'Hoch');
      expect(localizedUvBand(9, 'de'), 'Sehr hoch');
      expect(localizedUvBand(12, 'de'), 'Extrem');
    });

    test('Arabic labels', () {
      expect(localizedUvBand(1, 'ar'), 'منخفض');
      expect(localizedUvBand(4, 'ar'), 'متوسط');
      expect(localizedUvBand(6, 'ar'), 'مرتفع');
      expect(localizedUvBand(9, 'ar'), 'مرتفع جدًا');
      expect(localizedUvBand(12, 'ar'), 'شديد');
    });

    test('unknown language falls back to English', () {
      expect(localizedUvBand(1, 'zz'), 'Low');
      expect(localizedUvBand(12, 'xx'), 'Extreme');
    });
  });

  // ──────────────── Localized AQI band labels at boundaries ──────────────────
  group('localizedAqiBand boundaries + locales', () {
    test('English labels track the six AQI tiers at boundaries', () {
      expect(localizedAqiBand(50, 'en'), 'Good');
      expect(localizedAqiBand(50.01, 'en'), 'Moderate');
      expect(localizedAqiBand(100, 'en'), 'Moderate');
      expect(localizedAqiBand(100.01, 'en'), 'Unhealthy (sens.)');
      expect(localizedAqiBand(150, 'en'), 'Unhealthy (sens.)');
      expect(localizedAqiBand(150.01, 'en'), 'Unhealthy');
      expect(localizedAqiBand(200, 'en'), 'Unhealthy');
      expect(localizedAqiBand(200.01, 'en'), 'Very unhealthy');
      expect(localizedAqiBand(300, 'en'), 'Very unhealthy');
      expect(localizedAqiBand(300.01, 'en'), 'Hazardous');
    });

    test('German labels at representative points', () {
      expect(localizedAqiBand(25, 'de'), 'Gut');
      expect(localizedAqiBand(75, 'de'), 'Mäßig');
      expect(localizedAqiBand(125, 'de'), 'Ungesund (empf.)');
      expect(localizedAqiBand(175, 'de'), 'Ungesund');
      expect(localizedAqiBand(250, 'de'), 'Sehr ungesund');
      expect(localizedAqiBand(400, 'de'), 'Gefährlich');
    });

    test('Arabic labels at representative points', () {
      expect(localizedAqiBand(25, 'ar'), 'جيدة');
      expect(localizedAqiBand(75, 'ar'), 'متوسطة');
      expect(localizedAqiBand(125, 'ar'), 'غير صحية (للفئات الحساسة)');
      expect(localizedAqiBand(175, 'ar'), 'غير صحية');
      expect(localizedAqiBand(250, 'ar'), 'غير صحية جدًا');
      expect(localizedAqiBand(400, 'ar'), 'خطيرة');
    });

    test('unknown language falls back to English', () {
      expect(localizedAqiBand(25, 'zz'), 'Good');
      expect(localizedAqiBand(400, 'xx'), 'Hazardous');
    });

    test('localized band index agrees with the canonical Band label region', () {
      // Spot-check that the localized index lines up with aqiBand()'s regions
      // for the English 'Good' / 'Moderate' tiers at the 50/100 edges.
      expect(aqiBand(50).label, 'Good');
      expect(localizedAqiBand(50, 'en'), 'Good');
      expect(aqiBand(100).label, 'Moderate');
      expect(localizedAqiBand(100, 'en'), 'Moderate');
    });
  });

  // ───────────────────── weatherKind() for WMO codes ────────────────────────
  group('weatherKind for representative WMO codes', () {
    test('clear / partly / cloudy', () {
      expect(weatherKind(0), WeatherKind.clear);
      expect(weatherKind(1), WeatherKind.partly);
      expect(weatherKind(2), WeatherKind.partly);
      expect(weatherKind(3), WeatherKind.cloudy);
    });

    test('fog codes', () {
      expect(weatherKind(45), WeatherKind.fog);
      expect(weatherKind(48), WeatherKind.fog);
    });

    test('drizzle codes (51-57)', () {
      expect(weatherKind(51), WeatherKind.drizzle);
      expect(weatherKind(53), WeatherKind.drizzle);
      expect(weatherKind(55), WeatherKind.drizzle);
      expect(weatherKind(56), WeatherKind.drizzle);
      expect(weatherKind(57), WeatherKind.drizzle);
    });

    test('rain codes (61-67, 80-82)', () {
      expect(weatherKind(61), WeatherKind.rain);
      expect(weatherKind(63), WeatherKind.rain);
      expect(weatherKind(65), WeatherKind.rain);
      expect(weatherKind(66), WeatherKind.rain);
      expect(weatherKind(67), WeatherKind.rain);
      expect(weatherKind(80), WeatherKind.rain);
      expect(weatherKind(81), WeatherKind.rain);
      expect(weatherKind(82), WeatherKind.rain);
    });

    test('snow codes (71-77, 85-86)', () {
      expect(weatherKind(71), WeatherKind.snow);
      expect(weatherKind(73), WeatherKind.snow);
      expect(weatherKind(75), WeatherKind.snow);
      expect(weatherKind(77), WeatherKind.snow);
      expect(weatherKind(85), WeatherKind.snow);
      expect(weatherKind(86), WeatherKind.snow);
    });

    test('thunder codes (95, 96, 99)', () {
      expect(weatherKind(95), WeatherKind.thunder);
      expect(weatherKind(96), WeatherKind.thunder);
      expect(weatherKind(99), WeatherKind.thunder);
    });

    test('unknown code falls back to cloudy kind', () {
      expect(weatherKind(-1), WeatherKind.cloudy);
      expect(weatherKind(7), WeatherKind.cloudy);
      expect(weatherKind(100), WeatherKind.cloudy);
    });
  });

  // ───────────────────────────── weatherInfo() ──────────────────────────────
  group('weatherInfo labels + fallback', () {
    test('known code returns its full info record', () {
      final info = weatherInfo(2);
      expect(info.label, 'Partly cloudy');
      expect(info.short, 'Partly cloudy');
      expect(info.kind, WeatherKind.partly);
    });

    test('code 0 is "Clear sky" / "Clear"', () {
      final info = weatherInfo(0);
      expect(info.label, 'Clear sky');
      expect(info.short, 'Clear');
      expect(info.kind, WeatherKind.clear);
    });

    test('unknown code returns the Unknown / dash fallback', () {
      final info = weatherInfo(12345);
      expect(info.label, 'Unknown');
      expect(info.short, '—');
      expect(info.kind, WeatherKind.cloudy);
    });
  });

  // ─────────────────────────── localizedCondition() ─────────────────────────
  group('localizedCondition across locales', () {
    test('English condition labels', () {
      expect(localizedCondition(WeatherKind.clear, 'en'), 'Clear');
      expect(localizedCondition(WeatherKind.partly, 'en'), 'Partly cloudy');
      expect(localizedCondition(WeatherKind.thunder, 'en'), 'Thunderstorm');
    });

    test('German: partly == "Teils bewölkt" (explicitly required)', () {
      expect(localizedCondition(WeatherKind.partly, 'de'), 'Teils bewölkt');
      expect(localizedCondition(WeatherKind.clear, 'de'), 'Klar');
      expect(localizedCondition(WeatherKind.cloudy, 'de'), 'Bewölkt');
      expect(localizedCondition(WeatherKind.rain, 'de'), 'Regen');
      expect(localizedCondition(WeatherKind.snow, 'de'), 'Schnee');
      expect(localizedCondition(WeatherKind.thunder, 'de'), 'Gewitter');
    });

    test('Arabic condition labels', () {
      expect(localizedCondition(WeatherKind.clear, 'ar'), 'صافٍ');
      expect(localizedCondition(WeatherKind.partly, 'ar'), 'غائم جزئيًا');
      expect(localizedCondition(WeatherKind.rain, 'ar'), 'مطر');
      expect(localizedCondition(WeatherKind.thunder, 'ar'), 'عاصفة رعدية');
    });

    test('French + Spanish spot checks', () {
      expect(localizedCondition(WeatherKind.partly, 'fr'), 'Partiellement nuageux');
      expect(localizedCondition(WeatherKind.rain, 'fr'), 'Pluie');
      expect(localizedCondition(WeatherKind.partly, 'es'), 'Parcialmente nublado');
      expect(localizedCondition(WeatherKind.snow, 'es'), 'Nieve');
    });

    test('unknown language falls back to English labels', () {
      expect(localizedCondition(WeatherKind.partly, 'zz'), 'Partly cloudy');
      expect(localizedCondition(WeatherKind.thunder, 'xx'), 'Thunderstorm');
    });

    test('every WeatherKind resolves to a non-empty label in en/de/ar', () {
      for (final lang in ['en', 'de', 'ar']) {
        for (final kind in WeatherKind.values) {
          expect(localizedCondition(kind, lang), isNotEmpty,
              reason: 'kind=$kind lang=$lang');
        }
      }
    });
  });

  // ─────────────── End-to-end: WMO code -> kind -> localized text ────────────
  group('code -> kind -> localizedCondition pipeline', () {
    test('WMO 2 (partly cloudy) localizes to German "Teils bewölkt"', () {
      final kind = weatherKind(2);
      expect(localizedCondition(kind, 'de'), 'Teils bewölkt');
    });

    test('WMO 95 (thunderstorm) localizes to German "Gewitter"', () {
      expect(localizedCondition(weatherKind(95), 'de'), 'Gewitter');
    });

    test('WMO 71 (snow) localizes to Arabic "ثلج"', () {
      expect(localizedCondition(weatherKind(71), 'ar'), 'ثلج');
    });

    test('conditions + UV + AQI localize for ja/zh/ko/vi (ported from web)', () {
      // Rain condition (WMO 61).
      expect(localizedCondition(weatherKind(61), 'ja'), '雨');
      expect(localizedCondition(weatherKind(61), 'zh'), '雨');
      expect(localizedCondition(weatherKind(61), 'ko'), '비');
      expect(localizedCondition(weatherKind(61), 'vi'), 'Mưa');
      // UV band (moderate) + AQI band (good).
      expect(localizedUvBand(4, 'ja'), '中程度');
      expect(localizedUvBand(4, 'ko'), '보통');
      expect(localizedAqiBand(25, 'zh'), '优');
      expect(localizedAqiBand(25, 'vi'), 'Tốt');
    });
  });
}
