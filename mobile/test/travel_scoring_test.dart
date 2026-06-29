import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/features/explore/domain/travel_scoring.dart';
import 'package:weathervio_mobile/features/weather/domain/entities/weather_entities.dart';

CurrentBrief brief({
  double temp = 20,
  double app = 20,
  int code = 0,
  bool day = true,
  double wind = 5,
  int rh = 50,
  double uv = 3,
  int pop = 0,
  double tmax = 24,
  double tmin = 14,
  int cloud = 0,
}) =>
    CurrentBrief(
      temperature: temp,
      apparentTemperature: app,
      weatherCode: code,
      isDay: day,
      windSpeed: wind,
      humidity: rh,
      uvIndexMax: uv,
      precipProbMax: pop,
      tempMax: tmax,
      tempMin: tmin,
      cloudCover: cloud,
    );

void main() {
  group('briefWarning severity', () {
    test('severe (2) for storm, gale, extreme heat and cold', () {
      expect(briefWarning(brief(code: 95)), 2); // thunderstorm
      expect(briefWarning(brief(wind: 65)), 2); // gale
      expect(briefWarning(brief(tmax: 40)), 2); // extreme heat
      expect(briefWarning(brief(app: -18)), 2); // extreme cold
    });
    test('notable (1) for heavy precip, strong wind, hot and cold', () {
      expect(briefWarning(brief(code: 65, pop: 80)), 1);
      expect(briefWarning(brief(wind: 45)), 1);
      expect(briefWarning(brief(tmax: 35)), 1);
      expect(briefWarning(brief(app: -10)), 1);
    });
    test('none (0) for a calm, mild day', () {
      expect(briefWarning(brief()), 0);
    });
  });

  group('warnReason mirrors briefWarning branch order', () {
    test('maps each driver to its reason', () {
      expect(warnReason(brief(code: 95)), 'storm');
      expect(warnReason(brief(wind: 65)), 'wind');
      expect(warnReason(brief(tmax: 40)), 'heat');
      expect(warnReason(brief(app: -18)), 'cold');
      expect(warnReason(brief(code: 65, pop: 80)), 'precip');
      expect(warnReason(brief()), isNull);
    });
  });

  group('warningScore', () {
    test('zero when calm; higher for more dangerous conditions', () {
      expect(warningScore(brief()), 0);
      expect(
        warningScore(brief(code: 95, wind: 70)) > warningScore(brief(wind: 45)),
        isTrue,
      );
    });
  });

  group('comfort / beach / ski scores', () {
    test('always clamp into 0..100', () {
      for (final s in [comfortScore(brief()), beachScore(brief()), skiScore(brief())]) {
        expect(s, inInclusiveRange(0, 100));
      }
    });
    test('comfort: a calm clear day beats a thunderstorm', () {
      expect(
        comfortScore(brief(app: 22, code: 0)) > comfortScore(brief(app: 22, code: 95)),
        isTrue,
      );
    });
    test('beach: warm and clear beats cold and rainy', () {
      expect(
        beachScore(brief(tmax: 30, code: 0)) > beachScore(brief(tmax: 15, code: 63)),
        isTrue,
      );
    });
    test('ski: snowy and cold beats warm and rainy', () {
      expect(
        skiScore(brief(tmax: -2, code: 75)) > skiScore(brief(tmax: 12, code: 63)),
        isTrue,
      );
    });
  });

  group('scoreLabel buckets', () {
    test('maps score to a label', () {
      expect(scoreLabel(90).label, 'Excellent');
      expect(scoreLabel(20).label, 'Poor');
    });
  });
}
