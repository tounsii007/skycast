// Unit tests for the weather copilot logic in
// lib/features/ai/domain/ (copilot_engine.dart + copilot_i18n.dart).
//
// Coverage:
//  1. Intent detection — representative free-typed phrases in several
//     languages (en + de + fr + ar) resolve to the expected intent key.
//  2. Reachability — every intent that answerIntent() switches on is
//     reachable as an output of detectIntent().
//  3. Robustness — answer(), summarize() and recommendations() run without
//     throwing for a minimal-but-valid CopilotContext built from the real
//     entity classes, across a few realistic context variants.
//
// Note: the `week` intent formats weekday names via DateFormat.E(lang) from
// package:intl, which throws LocaleDataException unless locale date symbols
// are loaded. We call initializeDateFormatting() once in setUpAll so the
// "runs without throwing" guarantees hold for that intent too. This is test
// harness setup only; lib/ is untouched.

import 'package:flutter_test/flutter_test.dart';
import 'package:intl/date_symbol_data_local.dart';
import 'package:weathervio_mobile/core/utils/units.dart';
import 'package:weathervio_mobile/features/ai/domain/copilot_engine.dart';
import 'package:weathervio_mobile/features/weather/domain/entities/weather_entities.dart';

/// The complete set of intent keys that [answerIntent] has an explicit
/// `case` for, plus the implicit `default` ('fallback'). Kept in sync with
/// the switch in copilot_engine.dart. Each of these must be producible by
/// [detectIntent] (verified by the reachability test below).
const _switchIntents = <String>[
  'rain',
  'wear',
  'outdoor',
  'uv',
  'air',
  'allergy',
  'wind',
  'tomorrow',
  'week',
  'temp',
  'greeting',
  'where',
  'fallback', // default branch
];

/// Builds a minimal, internally-consistent [CopilotContext] from the real
/// entity classes. [air] is optional (the engine treats null air as
/// "no data"); [singleDay] drops the second daily entry to exercise the
/// one-day edge case (tomorrow/week must still not throw).
CopilotContext buildContext(
  String lang, {
  AirQuality? air,
  bool singleDay = false,
}) {
  final now = DateTime(2026, 6, 3, 12);
  return CopilotContext(
    lang: lang,
    units: UnitSystem.metric,
    air: air,
    place: const GeoPlace(
      id: 1,
      name: 'Berlin',
      latitude: 52.52,
      longitude: 13.40,
      country: 'Germany',
      countryCode: 'DE',
      timezone: 'Europe/Berlin',
    ),
    forecast: Forecast(
      latitude: 52.52,
      longitude: 13.40,
      timezone: 'Europe/Berlin',
      current: CurrentWeather(
        time: now,
        temperature: 22,
        apparentTemperature: 20,
        weatherCode: 61, // slight rain -> WeatherKind.rain
        isDay: true,
        windSpeed: 18,
        windDirection: 220,
        windGusts: 30,
        humidity: 60,
        pressure: 1012,
        precipitation: 0.4,
        cloudCover: 75,
        uvIndex: 7, // "high" band -> exercises UV advice branch
        visibility: 12000,
      ),
      hourly: [
        // Imminent rain so the umbrella "yes" branch of _nextRain is live.
        HourPoint(now.add(const Duration(hours: 1)), 21, 61, 70, true, 18),
        HourPoint(now.add(const Duration(hours: 3)), 20, 63, 80, true, 20),
      ],
      daily: [
        DayPoint(
          date: now,
          weatherCode: 61,
          tempMax: 24,
          tempMin: 14,
          precipitationProbability: 70,
          precipitationSum: 3,
          sunrise: now.subtract(const Duration(hours: 6)),
          sunset: now.add(const Duration(hours: 9)),
          uvIndexMax: 7,
          windSpeedMax: 28,
        ),
        if (!singleDay)
          DayPoint(
            date: now.add(const Duration(days: 1)),
            weatherCode: 2, // partly cloudy
            tempMax: 26,
            tempMin: 15,
            precipitationProbability: 20,
            precipitationSum: 0,
            sunrise: now.add(const Duration(hours: 18)),
            sunset: now.add(const Duration(hours: 33)),
            uvIndexMax: 6,
            windSpeedMax: 20,
          ),
      ],
    ),
  );
}

void main() {
  setUpAll(() async {
    // Load locale date symbols so DateFormat.E(lang) (used by the 'week'
    // intent) does not throw for any supported language.
    await initializeDateFormatting();
  });

  group('detectIntent — representative phrases map to expected intents', () {
    // For each language: a free-typed phrase -> the intent it should resolve
    // to. Phrases use that language's own vocabulary and are chosen to avoid
    // accidentally tripping a higher-priority intent's keywords.
    final byLanguage = <String, Map<String, String>>{
      'en': {
        'do i need an umbrella today': 'rain',
        'what should i wear': 'wear',
        'is it good for a hike': 'outdoor',
        'how strong is the uv': 'uv',
        'is the air quality ok': 'air',
        'any pollen allergy risk': 'allergy',
        'how windy is it': 'wind',
        'what about tomorrow': 'tomorrow',
        'show me the week ahead': 'week',
        'is it hot': 'temp',
        'hello there': 'greeting',
        'which city is this': 'where',
        'xyzzy qwerty blah': 'fallback',
      },
      'de': {
        'brauche ich einen schirm': 'rain',
        'was soll ich anziehen': 'wear',
        'gut zum wandern': 'outdoor',
        'wie stark ist die sonne': 'uv',
        'wie ist die luftqualität': 'air',
        'gibt es pollen': 'allergy',
        'wie windig ist es': 'wind',
        'und was ist mit morgen': 'tomorrow',
        'wie wird die woche': 'week',
        'ist es heiß': 'temp',
        'hallo zusammen': 'greeting',
        'welche stadt ist das': 'where',
        'qwertz asdf zzz': 'fallback',
      },
      'fr': {
        'ai-je besoin dun parapluie': 'rain',
        'que dois-je porter': 'wear',
        'bon pour une randonnée': 'outdoor',
        'le soleil est-il fort': 'uv',
        'comment est la pollution': 'air',
        'y a-t-il du pollen': 'allergy',
        'y a-t-il du vent': 'wind',
        'et demain alors': 'tomorrow',
        'comment sera la semaine': 'week',
        'fait-il chaud': 'temp',
        'bonjour à tous': 'greeting',
        'quelle ville est-ce': 'where',
        'azerty wxcv zzz': 'fallback',
      },
      'ar': {
        'هل أحتاج مظلة': 'rain',
        'ماذا ألبس': 'wear',
        'جيد للمشي': 'outdoor',
        'كيف الشمس': 'uv',
        'كيف تلوث الهواء': 'air',
        'هل يوجد لقاح': 'allergy',
        'كم الرياح': 'wind',
        'وماذا عن غدا': 'tomorrow',
        'كيف سيكون الأسبوع': 'week',
        'هل الجو حار': 'temp',
        'مرحبا بك': 'greeting',
        'أي مدينة هذه': 'where',
        'ززز ققق': 'fallback',
      },
    };

    byLanguage.forEach((lang, phrases) {
      group('lang=$lang', () {
        final ctx = buildContext(lang);
        phrases.forEach((phrase, expected) {
          test('"$phrase" -> $expected', () {
            expect(detectIntent(phrase, ctx), expected);
          });
        });
      });
    });

    test('English keywords also work inside another active language', () {
      // keywords() merges the active language's list with English, so a user
      // mixing English terms while lang=de still resolves correctly.
      final de = buildContext('de');
      expect(detectIntent('do i need an umbrella', de), 'rain');
      expect(detectIntent('how is the uv', de), 'uv');
    });
  });

  group('reachability — every answerIntent() case is reachable', () {
    // One detectIntent-producing phrase per switch case. detectIntent must
    // emit each of these intent keys for at least one input.
    final phraseForIntent = <String, String>{
      'rain': 'do i need an umbrella today',
      'wear': 'what should i wear',
      'outdoor': 'is it good for a hike',
      'uv': 'how strong is the uv',
      'air': 'is the air quality ok',
      'allergy': 'any pollen allergy risk',
      'wind': 'how windy is it',
      'tomorrow': 'what about tomorrow',
      'week': 'show me the week ahead',
      'temp': 'is it hot',
      'greeting': 'hello there',
      'where': 'which city is this',
      'fallback': 'xyzzy qwerty blah',
    };

    final ctx = buildContext('en');

    // The set actually produced by detectIntent across the sample inputs.
    final reached =
        phraseForIntent.values.map((p) => detectIntent(p, ctx)).toSet();

    for (final intent in _switchIntents) {
      test('intent "$intent" is produced by detectIntent', () {
        expect(
          reached,
          contains(intent),
          reason:
              'answerIntent() switches on "$intent" but no detectIntent input produced it',
        );
      });
    }

    test('each sampled phrase resolves to its own intent (no aliasing)', () {
      phraseForIntent.forEach((intent, phrase) {
        expect(detectIntent(phrase, ctx), intent,
            reason: 'phrase "$phrase" should map to "$intent"');
      });
    });
  });

  group('answer / summarize / recommendations run without throwing', () {
    final airUnhealthy = const AirQuality(
      aqi: 140, // > 100 -> health warning + 'a.airHigh' branch
      pm25: 55,
      pm10: 60,
      ozone: 30,
      no2: 20,
      so2: 5,
      co: 0.3,
      pollen: {'grass': 70, 'birch': 18, 'olive': 0},
    );

    // A spread of realistic contexts: default (no air), with unhealthy air,
    // and a single-day forecast (tomorrow/week have nothing to index into).
    final contexts = <String, CopilotContext>{
      'default/no-air': buildContext('en'),
      'with-air': buildContext('en', air: airUnhealthy),
      'single-day': buildContext('en', singleDay: true),
      'de/with-air': buildContext('de', air: airUnhealthy),
    };

    contexts.forEach((label, ctx) {
      test('summarize() [$label]', () {
        expect(() => summarize(ctx), returnsNormally);
        expect(summarize(ctx).trim(), isNotEmpty);
      });

      test('recommendations() [$label]', () {
        late Recommendations recs;
        expect(() => recs = recommendations(ctx), returnsNormally);
        expect(recs.clothing, isNotEmpty);
        expect(recs.activity, isNotEmpty);
        expect(recs.health, isNotEmpty);
        expect(recs.allergy, isNotEmpty);
      });

      test('answerIntent() for every switch intent [$label]', () {
        for (final intent in _switchIntents) {
          expect(() => answerIntent(intent, ctx), returnsNormally,
              reason: 'answerIntent("$intent") threw for $label');
          expect(answerIntent(intent, ctx).trim(), isNotEmpty,
              reason: 'answerIntent("$intent") was empty for $label');
        }
      });

      test('answer(text, ctx) round-trips representative questions [$label]',
          () {
        const questions = [
          'do i need an umbrella',
          'what should i wear',
          'is it good for a run',
          'how is the uv',
          'is the air ok',
          'any pollen',
          'how windy is it',
          'what about tomorrow',
          'the week ahead',
          'is it hot',
          'hello',
          'which city',
          'completely unrelated gibberish',
        ];
        for (final q in questions) {
          expect(() => answer(q, ctx), returnsNormally,
              reason: 'answer("$q") threw for $label');
          expect(answer(q, ctx).trim(), isNotEmpty,
              reason: 'answer("$q") was empty for $label');
        }
      });
    });
  });

  group('AQI banding — copilot uses the 6-band EPA scheme (web parity)', () {
    // Reuses buildContext('en') and only varies the AQI, so the assertions
    // read the copilot's `a.air` prose, whose {cat} comes from _aqiKey(aqi).
    CopilotContext ctxForAqi(double aqi) => buildContext(
          'en',
          air: AirQuality(
            aqi: aqi,
            pm25: 12,
            pm10: 18,
            ozone: 30,
            no2: 20,
            so2: 5,
            co: 0.3,
            pollen: const {},
          ),
        );

    test('101–150 is "unhealthy (sens.)", not plain "unhealthy"', () {
      expect(answerIntent('air', ctxForAqi(125)), contains('unhealthy (sens.)'));
    });

    test('boundary: 150 → sensitive, 151 → plain unhealthy', () {
      expect(answerIntent('air', ctxForAqi(150)), contains('(sens.)'));
      final s151 = answerIntent('air', ctxForAqi(151));
      expect(s151, contains('unhealthy'));
      expect(s151, isNot(contains('(sens.)')));
    });

    test('the full band ladder maps to the expected label', () {
      final ladder = <double, String>{
        25: 'good',
        75: 'moderate',
        125: 'unhealthy (sens.)',
        175: 'unhealthy',
        250: 'very unhealthy',
        400: 'hazardous',
      };
      ladder.forEach((aqi, label) {
        expect(answerIntent('air', ctxForAqi(aqi)), contains(label),
            reason: 'AQI $aqi should be labelled "$label"');
      });
    });

    test('the health recommendation card reuses the sensitive band', () {
      final health = recommendations(ctxForAqi(125)).health;
      expect(health.any((r) => r.title.contains('unhealthy (sens.)')), isTrue);
    });
  });

  group('outdoor score — escalating wind penalty (web parity)', () {
    // Clear sky, mild feels-like, low UV → no weather/temp/UV penalty, so the
    // score is exactly 100 minus the banded wind penalty. Isolates escalation.
    CopilotContext calmCtxWithWind(double windKmh) {
      final now = DateTime(2026, 6, 3, 12);
      return CopilotContext(
        lang: 'en',
        units: UnitSystem.metric,
        place: const GeoPlace(
          id: 1,
          name: 'Berlin',
          latitude: 52.52,
          longitude: 13.40,
          country: 'Germany',
          countryCode: 'DE',
          timezone: 'Europe/Berlin',
        ),
        forecast: Forecast(
          latitude: 52.52,
          longitude: 13.40,
          timezone: 'Europe/Berlin',
          current: CurrentWeather(
            time: now,
            temperature: 20,
            apparentTemperature: 20,
            weatherCode: 0, // clear -> no weather penalty
            isDay: true,
            windSpeed: windKmh,
            windDirection: 220,
            windGusts: windKmh + 10,
            humidity: 50,
            pressure: 1015,
            precipitation: 0,
            cloudCover: 0,
            uvIndex: 3, // < 9 -> no UV penalty
            visibility: 20000,
          ),
          hourly: const [],
          daily: const [],
        ),
      );
    }

    test('score is 100 minus the banded wind penalty', () {
      expect(outdoorScore(calmCtxWithWind(20)), 100); // calm   -> 0
      expect(outdoorScore(calmCtxWithWind(35)), 88); //  breeze -> -12
      expect(outdoorScore(calmCtxWithWind(50)), 70); //  strong -> -30
      expect(outdoorScore(calmCtxWithWind(70)), 55); //  gale   -> -45
      expect(outdoorScore(calmCtxWithWind(100)), 40); // storm  -> -60
    });

    test('a storm scores strictly lower than a near-gale', () {
      expect(
        outdoorScore(calmCtxWithWind(120)),
        lessThan(outdoorScore(calmCtxWithWind(60))),
      );
    });
  });

  group('activity recommendations — rich per-weather set (web parity)', () {
    CopilotContext ctxWith({
      required int code,
      required double feels,
      double wind = 10,
      double uv = 3,
    }) {
      final now = DateTime(2026, 6, 3, 12);
      return CopilotContext(
        lang: 'en',
        units: UnitSystem.metric,
        place: const GeoPlace(
          id: 1,
          name: 'Berlin',
          latitude: 52.52,
          longitude: 13.40,
          country: 'Germany',
          countryCode: 'DE',
          timezone: 'Europe/Berlin',
        ),
        forecast: Forecast(
          latitude: 52.52,
          longitude: 13.40,
          timezone: 'Europe/Berlin',
          current: CurrentWeather(
            time: now,
            temperature: feels,
            apparentTemperature: feels,
            weatherCode: code,
            isDay: true,
            windSpeed: wind,
            windDirection: 200,
            windGusts: wind + 5,
            humidity: 50,
            pressure: 1015,
            precipitation: 0,
            cloudCover: 50,
            uvIndex: uv,
            visibility: 20000,
          ),
          hourly: const [],
          daily: const [],
        ),
      );
    }

    test('returns three contextual ideas, not a single verdict', () {
      expect(recommendations(ctxWith(code: 95, feels: 18)).activity.length, 3);
      expect(recommendations(ctxWith(code: 0, feels: 20)).activity.length, 3);
    });

    test('thunder suggests indoor plans', () {
      final acts = recommendations(ctxWith(code: 95, feels: 18)).activity;
      expect(acts.map((a) => a.title),
          containsAll(<String>['Visit a museum', 'Catch a movie']));
    });

    test('a hot clear day suggests swimming + shade', () {
      final acts = recommendations(ctxWith(code: 0, feels: 32, uv: 5)).activity;
      expect(acts.first.title, 'Go swimming');
      expect(acts.map((a) => a.title), contains('Relax in the shade'));
    });
  });
}
