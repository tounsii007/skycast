import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/features/ai/domain/activity_score.dart';

// Mirrors web/src/lib/seo/activity-score.test.ts to lock the mobile↔web parity.
ActivityInput perfectFor(double temp) =>
    ActivityInput(temp: temp, windSpeed: 4, precipProb: 0, cloudCover: 5, weatherCode: 0);

void main() {
  group('activity-score', () {
    test('scores each activity high in its ideal band', () {
      expect(activityScore(Activity.running, perfectFor(12)), greaterThan(90));
      expect(activityScore(Activity.cycling, perfectFor(20)), greaterThan(90));
      expect(activityScore(Activity.grilling, perfectFor(25)), greaterThan(90));
    });

    test('penalises rain, wind and cold/heat', () {
      final base = activityScore(Activity.hiking, perfectFor(16));
      expect(
        activityScore(Activity.hiking,
            ActivityInput(temp: 16, windSpeed: 4, precipProb: 90, cloudCover: 5, weatherCode: 0)),
        lessThan(base),
      );
      expect(
        activityScore(Activity.hiking,
            ActivityInput(temp: 16, windSpeed: 40, precipProb: 0, cloudCover: 5, weatherCode: 0)),
        lessThan(base),
      );
      expect(activityScore(Activity.hiking, perfectFor(-5)), lessThan(base));
      expect(activityScore(Activity.hiking, perfectFor(38)), lessThan(base));
    });

    test('cycling weights wind more than running does', () {
      const windy = ActivityInput(temp: 18, windSpeed: 35, precipProb: 0, cloudCover: 10, weatherCode: 0);
      expect(activityScore(Activity.cycling, windy), lessThan(activityScore(Activity.running, windy)));
    });

    test('thunderstorms crater every activity', () {
      for (final a in kActivities) {
        expect(
          activityScore(a,
              const ActivityInput(temp: 22, windSpeed: 5, precipProb: 80, cloudCover: 90, weatherCode: 95)),
          lessThan(35),
        );
      }
    });

    test('clamps to 0-100 and bands sensibly', () {
      final s = activityScore(Activity.camping,
          const ActivityInput(temp: -30, windSpeed: 80, precipProb: 100, cloudCover: 100, weatherCode: 99));
      expect(s, inInclusiveRange(0, 100));
      expect(activityBand(85), ActivityBand.excellent);
      expect(activityBand(45), ActivityBand.fair);
      expect(activityBand(10), ActivityBand.poor);
    });
  });
}
