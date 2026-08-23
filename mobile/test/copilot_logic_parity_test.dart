// Cross-engine LOGIC drift guard (mobile side). Runs the mobile copilot engine
// against the SAME shared/fixtures/copilot-logic.json the web vitest suite uses,
// so the two engines' ALGORITHMS (outdoor scoring, the per-weather activity set,
// clothing thresholds, AQI banding) stay locked. The shared/i18n drift gate only
// locks DATA, not logic — this fixture guards the logic.
import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/utils/units.dart';
import 'package:weathervio_mobile/features/ai/domain/copilot_engine.dart';
import 'package:weathervio_mobile/features/weather/domain/entities/weather_entities.dart';

/// Strip emoji variation selectors so the icon compare is selector-agnostic.
String _noVS(String s) => s.replaceAll('️', '');

CopilotContext _ctxFor(Map<String, dynamic> c, {AirQuality? air}) {
  final at = (c['apparentTemperature'] as num? ?? 20).toDouble();
  return CopilotContext(
    lang: 'en',
    units: UnitSystem.metric,
    air: air,
    place: const GeoPlace(
      id: 1,
      name: 'Test',
      latitude: 0,
      longitude: 0,
      country: 'X',
      countryCode: 'X',
      timezone: 'UTC',
    ),
    forecast: Forecast(
      latitude: 0,
      longitude: 0,
      timezone: 'UTC',
      current: CurrentWeather(
        time: DateTime(2026, 6, 14, 12),
        temperature: at,
        apparentTemperature: at,
        weatherCode: (c['weatherCode'] as num? ?? 0).toInt(),
        isDay: true,
        windSpeed: (c['windSpeed'] as num? ?? 10).toDouble(),
        windDirection: 90,
        windGusts: (c['windSpeed'] as num? ?? 10).toDouble() + 5,
        humidity: 50,
        pressure: 1013,
        precipitation: 0,
        cloudCover: 0,
        uvIndex: (c['uvIndex'] as num? ?? 3).toDouble(),
        visibility: 20000,
      ),
      // `rainProbNext3h` (optional) becomes one hour at the current time, which is
      // what outdoorScore's near-term rain window reads. Cases without it keep an
      // empty series, so their expected scores are the pre-rain-term ones.
      hourly: c['rainProbNext3h'] == null
          ? const []
          : [
              HourPoint(
                DateTime(2026, 6, 14, 12),
                at,
                (c['weatherCode'] as num? ?? 0).toInt(),
                (c['rainProbNext3h'] as num).toInt(),
                true,
                (c['windSpeed'] as num? ?? 10).toDouble(),
              ),
            ],
      daily: const [],
    ),
  );
}

AirQuality _airWith(num aqi) => AirQuality(
      aqi: aqi.toDouble(),
      pm25: 12,
      pm10: 18,
      ozone: 30,
      no2: 20,
      so2: 5,
      co: 0.3,
      pollen: const {},
    );

void main() {
  final fx = jsonDecode(
    File('../shared/fixtures/copilot-logic.json').readAsStringSync(),
  ) as Map<String, dynamic>;

  group('copilot logic parity (shared fixture)', () {
    test('outdoorScore matches the fixture for every case', () {
      for (final c in (fx['scoreCases'] as List).cast<Map<String, dynamic>>()) {
        expect(outdoorScore(_ctxFor(c)), c['score'], reason: 'score: ${c['name']}');
      }
    });

    test('activity recommendation icons match the fixture for every case', () {
      for (final c in (fx['activityCases'] as List).cast<Map<String, dynamic>>()) {
        final icons =
            recommendations(_ctxFor(c)).activity.map((r) => _noVS(r.icon)).toList();
        final want =
            (c['icons'] as List).cast<String>().map(_noVS).toList();
        expect(icons, want, reason: 'activity: ${c['name']}');
      }
    });

    test('clothing recommendation icon matches the fixture for every case', () {
      for (final c in (fx['clothingCases'] as List).cast<Map<String, dynamic>>()) {
        final icon = _noVS(recommendations(_ctxFor(c)).clothing.first.icon);
        expect(icon, _noVS(c['icon'] as String), reason: 'clothing: ${c['name']}');
      }
    });

    test('AQI band label (English) matches the fixture for every case', () {
      for (final c in (fx['aqiCases'] as List).cast<Map<String, dynamic>>()) {
        final a = answerIntent('air', _ctxFor({}, air: _airWith(c['aqi'] as num)));
        expect(a, contains(c['labelEn'] as String), reason: 'aqi ${c['aqi']}');
      }
    });
  });
}
