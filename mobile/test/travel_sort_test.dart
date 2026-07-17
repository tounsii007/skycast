import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/features/explore/domain/travel_sort.dart';
import 'package:weathervio_mobile/features/weather/domain/entities/weather_entities.dart';

CurrentBrief brief({
  double temp = 20,
  double wind = 5,
  int pop = 0,
  double tmax = 24,
  double tmin = 14,
  int cloud = 0,
}) =>
    CurrentBrief(
      temperature: temp,
      apparentTemperature: temp,
      weatherCode: 0,
      isDay: true,
      windSpeed: wind,
      humidity: 50,
      uvIndexMax: 3,
      precipProbMax: pop,
      tempMax: tmax,
      tempMin: tmin,
      cloudCover: cloud,
    );

// Higher sortValue ranks first; this asserts the preferred case beats the worse.
void _prefers(SortCrit s, CurrentBrief better, CurrentBrief worse) {
  expect(sortValue(better, s, 0) > sortValue(worse, s, 0), isTrue);
}

void main() {
  test('comfort returns the passed score verbatim', () {
    expect(sortValue(brief(), SortCrit.comfort, 77), 77);
  });
  test('warm prefers the higher temperature', () {
    _prefers(SortCrit.warm, brief(temp: 30), brief(temp: 10));
  });
  test('clear prefers fewer clouds', () {
    _prefers(SortCrit.clear, brief(cloud: 10), brief(cloud: 90));
  });
  test('dry prefers the lower precipitation probability', () {
    _prefers(SortCrit.dry, brief(pop: 5), brief(pop: 80));
  });
  test('calm prefers the lower wind speed', () {
    _prefers(SortCrit.calm, brief(wind: 3), brief(wind: 40));
  });
  test('dayHigh prefers the higher daily max', () {
    _prefers(SortCrit.dayHigh, brief(tmax: 34), brief(tmax: 18));
  });
  test('dayLow prefers the lower daily min (coolest nights)', () {
    _prefers(SortCrit.dayLow, brief(tmin: 2), brief(tmin: 20));
  });

  group('activity axes rank cities by activity suitability', () {
    test('sortActivity maps only the activity criteria', () {
      expect(sortActivity(SortCrit.cycling), isNotNull);
      expect(sortActivity(SortCrit.comfort), isNull);
      expect(sortActivity(SortCrit.warm), isNull);
    });
    test('cycling prefers the milder, drier, calmer city', () {
      _prefers(SortCrit.cycling, brief(temp: 20, wind: 5, pop: 0, cloud: 10),
          brief(temp: 20, wind: 45, pop: 80, cloud: 90));
    });
    test('running prefers a cool day over a hot one', () {
      _prefers(SortCrit.running, brief(temp: 12), brief(temp: 34));
    });
    test('grilling prefers a warm dry evening over a cold wet one', () {
      _prefers(SortCrit.grilling, brief(temp: 25, pop: 0, cloud: 5),
          brief(temp: 8, pop: 90, cloud: 95));
    });
    test('activity scores land in the 0..100 band', () {
      final v = sortValue(brief(temp: 18), SortCrit.hiking, 0);
      expect(v, inInclusiveRange(0, 100));
    });
  });
}
