import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/features/weather/data/datasources/nowcast_blend.dart';

// Short-range radar-nowcast blending — behaviourally mirrors web `nowcast-blend.test.ts`
// so the two platforms produce the same near-term precipitation.

void main() {
  group('extractNowcast', () {
    test('returns [] when there is no minutely_15 block', () {
      expect(extractNowcast({'current': {'time': '2026-07-03T09:00'}}), isEmpty);
      expect(extractNowcast({}), isEmpty);
      expect(extractNowcast(null), isEmpty);
    });

    test('takes the next N buckets at/after current.time with mm + probability', () {
      final body = {
        'current': {'time': '2026-07-03T09:05'},
        'minutely_15': {
          'time': ['2026-07-03T08:45', '2026-07-03T09:00', '2026-07-03T09:15', '2026-07-03T09:30'],
          'precipitation': [1.0, 0.5, 0.2, 0],
          'precipitation_probability': [90, 80, 40, 10],
        },
      };
      final out = extractNowcast(body, count: 2);
      // now = 09:05; first bucket with time >= now is 09:15 (09:00 is past).
      expect(out.length, 2);
      expect(out[0].precipitation, 0.2);
      expect(out[0].precipitationProbability, 40);
      expect(out[1].precipitation, 0);
      expect(out[1].precipitationProbability, 10);
    });

    test('coerces null/missing precip to 0 and rounds probability', () {
      final out = extractNowcast({
        'current': {'time': '2026-07-03T09:00'},
        'minutely_15': {
          'time': ['2026-07-03T09:00'],
          'precipitation': [null],
          'precipitation_probability': [55.6],
        },
      });
      expect(out[0].precipitation, 0);
      expect(out[0].precipitationProbability, 56);
    });
  });

  group('nowcastWeight', () {
    test('decays linearly from 1 at k=0 to 0 at the horizon', () {
      expect(nowcastWeight(0, 2), 1);
      expect(nowcastWeight(1, 2), 0.5);
      expect(nowcastWeight(2, 2), 0);
      expect(nowcastWeight(0, 0), 0);
    });
  });

  group('alignMinutely15', () {
    test('sums 15-min precip into the matching hourly bucket', () {
      final hourly = ['2026-06-29T09:00', '2026-06-29T10:00'];
      final m15t = [
        '2026-06-29T09:00',
        '2026-06-29T09:15',
        '2026-06-29T09:30',
        '2026-06-29T09:45',
        '2026-06-29T10:00'
      ];
      final m15p = [0.1, 0.2, 0.0, 0.2, 1.0];
      final out = alignMinutely15(hourly, m15t, m15p);
      expect(out[0]!, closeTo(0.5, 1e-9));
      expect(out[1]!, closeTo(1.0, 1e-9));
    });

    test('leaves an uncovered hour null', () {
      expect(alignMinutely15(['2026-06-29T11:00'], ['2026-06-29T09:00'], [0.3]), [null]);
    });
  });

  group('blendNowcastPrecip', () {
    test('weights nowcast fully at fromIdx, half at +1, model at +2', () {
      final out = blendNowcastPrecip([5, 5, 5, 5], [1, 1, 1, 1], 0, blendHours: 2);
      expect(out[0], closeTo(1, 1e-9)); // k=0: 1*1 + 0*5
      expect(out[1], closeTo(3, 1e-9)); // k=1: 0.5*1 + 0.5*5
      expect(out[2], 5); // outside window
      expect(out[3], 5);
    });

    test('keeps model where nowcast is missing', () {
      final out = blendNowcastPrecip([5, 5], [null, null], 0, blendHours: 2);
      expect(out, [5, 5]);
    });
  });

  group('hourIndexFor', () {
    test('finds the hour bucket containing now, else 0', () {
      final t = ['2026-06-29T09:00', '2026-06-29T10:00', '2026-06-29T11:00'];
      expect(hourIndexFor(t, '2026-06-29T10:37'), 1);
      expect(hourIndexFor(t, '2026-06-29T23:00'), 0);
    });
  });

  group('applyNowcastToBody', () {
    test('blends near-term hourly precip in place', () {
      final body = {
        'current': {'time': '2026-06-29T09:00'},
        'hourly': {
          'time': ['2026-06-29T09:00', '2026-06-29T10:00', '2026-06-29T11:00'],
          'precipitation': [5.0, 5.0, 5.0],
        },
        'minutely_15': {
          'time': [
            '2026-06-29T09:00', '2026-06-29T09:15', '2026-06-29T09:30', '2026-06-29T09:45',
            '2026-06-29T10:00', '2026-06-29T10:15', '2026-06-29T10:30', '2026-06-29T10:45',
          ],
          'precipitation': [0.25, 0.25, 0.25, 0.25, 0.5, 0.5, 0.5, 0.5],
        },
      };
      applyNowcastToBody(body, blendHours: 2);
      final out = (body['hourly'] as Map)['precipitation'] as List;
      expect((out[0] as double), closeTo(1.0, 1e-9)); // nowcast full: bucket sum 1.0
      expect((out[1] as double), closeTo(3.5, 1e-9)); // 0.5*2.0 + 0.5*5.0
      expect((out[2] as double), 5.0); // untouched
    });

    test('is a no-op without minutely_15', () {
      final body = {
        'current': {'time': '2026-06-29T09:00'},
        'hourly': {
          'time': ['2026-06-29T09:00'],
          'precipitation': [5.0],
        },
      };
      applyNowcastToBody(body);
      expect(((body['hourly'] as Map)['precipitation'] as List)[0], 5.0);
    });
  });
}
