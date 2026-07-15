import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/utils/units.dart';
import 'package:weathervio_mobile/core/utils/weather_codes.dart';
import 'package:weathervio_mobile/features/ai/domain/copilot_engine.dart';
import 'package:weathervio_mobile/features/ai/domain/copilot_i18n.dart';
import 'package:weathervio_mobile/features/weather/domain/entities/weather_entities.dart';

CopilotContext ctxFor(String lang) {
  final now = DateTime(2026, 6, 3, 12);
  return CopilotContext(
    lang: lang,
    units: UnitSystem.metric,
    place: const GeoPlace(
      id: 1,
      name: 'Stockholm',
      latitude: 59.33,
      longitude: 18.06,
      country: 'Sweden',
      countryCode: 'SE',
      timezone: 'Europe/Stockholm',
    ),
    forecast: Forecast(
      latitude: 59.33,
      longitude: 18.06,
      timezone: 'Europe/Stockholm',
      current: CurrentWeather(
        time: now,
        temperature: 22,
        apparentTemperature: 20,
        weatherCode: 61, // rain
        isDay: true,
        windSpeed: 18,
        windDirection: 220,
        windGusts: 30,
        humidity: 60,
        pressure: 1012,
        precipitation: 0.4,
        cloudCover: 75,
        uvIndex: 7,
        visibility: 12000,
      ),
      hourly: [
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
        DayPoint(
          date: now.add(const Duration(days: 1)),
          weatherCode: 2,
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
  test('summaries are localized per language, not English fallback', () {
    final en = summarize(ctxFor('en'));
    // English summary mentions rain + place.
    expect(en.toLowerCase(), contains('stockholm'));

    expect(summarize(ctxFor('de')), contains(' und '));
    expect(summarize(ctxFor('sv')), contains(' och '));
    expect(summarize(ctxFor('it')), contains(' e '));
    expect(summarize(ctxFor('pl')), contains(' i '));
    // Cyrillic script proves a non-Latin localization is active.
    expect(summarize(ctxFor('ru')), matches(RegExp(r'[А-Яа-я]')));
    expect(summarize(ctxFor('el')), matches(RegExp(r'[Α-Ωα-ω]')));
    expect(summarize(ctxFor('bg')), matches(RegExp(r'[А-Яа-я]')));
  });

  test('intent keywords resolve in each language → localized answers', () {
    // Ask about rain in each language using that language's own word; expect
    // the umbrella answer in that language (rain is imminent in the fixture).
    expect(answer('yağmur var mı?', ctxFor('tr')), contains('şemsiye'));
    expect(answer('будет дождь?', ctxFor('ru')), contains('зонт'));
    expect(answer('θα βρέξει;', ctxFor('el')), contains('ομπρέλα'));
    expect(answer('czy będzie deszcz?', ctxFor('pl')), contains('parasol'));
    expect(answer('pioverà?', ctxFor('it')), contains('ombrello'));
    expect(answer('blir det regn?', ctxFor('sv')), contains('paraply'));
  });

  test('every supported language produces non-empty prose for all intents', () {
    const langs = [
      'en', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'pl', 'ru', 'uk', 'ro', 'el',
      'cs', 'sk', 'hu', 'sv', 'da', 'fi', 'nb', 'bg', 'hr', 'sl', 'lt', 'lv',
      'et', 'ca', 'is', 'tr', 'ar',
    ];
    for (final lang in langs) {
      final ctx = ctxFor(lang);
      expect(summarize(ctx).trim(), isNotEmpty, reason: 'summary $lang');
      final recs = recommendations(ctx);
      expect(recs.clothing, isNotEmpty, reason: 'clothing $lang');
      expect(recs.activity, isNotEmpty, reason: 'activity $lang');
      expect(recs.health, isNotEmpty, reason: 'health $lang');
      // Generic question falls through to the localized fallback.
      expect(answer('???', ctx).trim(), isNotEmpty, reason: 'fallback $lang');
    }
  });

  test('copilot is active for ja/zh/ko/vi with localized weather words + keywords', () {
    // Ported 1:1 from the web copilot-i18n (parity): condition/uv/aqi words + keywords
    // are localized; the prose templates deliberately fall back to English (as on web).
    const expected = {
      'ja': '雨',
      'zh': '雨',
      'ko': '비',
      'vi': 'mưa',
    };
    expected.forEach((lang, rainWord) {
      final l = CopilotL10n(lang);
      expect(l.lang, lang, reason: '$lang must be an active copilot locale');
      expect(l.condition(WeatherKind.rain), rainWord);
      expect(l.keywords('rain'), isNotEmpty, reason: '$lang rain keywords');
    });
  });
}
