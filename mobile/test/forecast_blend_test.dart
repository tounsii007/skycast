import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/features/weather/data/datasources/forecast_blend.dart';

// Multi-model blending math — the accuracy core. Pure functions over the (possibly
// per-model-suffixed) Open-Meteo response maps.

const m = ['best_match', 'ecmwf', 'icon'];

void main() {
  group('meanFinite', () {
    test('averages finite values, ignoring NaN', () {
      expect(meanFinite([10, 12, 14]), 12);
      expect(meanFinite([10, double.nan, 14]), 12);
      expect(meanFinite([double.nan]).isNaN, true);
      expect(meanFinite(const []).isNaN, true);
    });
  });

  group('blendScalar', () {
    test('means the per-model values', () {
      expect(blendScalar({'t_best_match': 10, 't_ecmwf': 12, 't_icon': 14}, 't', m), 12);
    });
    test('falls back to the base key when no per-model keys', () {
      expect(blendScalar({'t': 5}, 't', m), 5);
    });
    test('uses fallback when nothing is present', () {
      expect(blendScalar({}, 't', m, fallback: -1), -1);
    });
    test('ignores a model that reported null', () {
      expect(blendScalar({'t_best_match': 10, 't_ecmwf': null, 't_icon': 14}, 't', m), 12);
    });
  });

  group('blendSeries', () {
    test('element-wise mean across models', () {
      expect(blendSeries({'t_ecmwf': [10, 20], 't_icon': [12, 22]}, 't', m), [11, 21]);
    });
    test('truncates to the shortest model array', () {
      expect(blendSeries({'t_ecmwf': [10, 20, 30], 't_icon': [12, 22]}, 't', m), [11, 21]);
    });
    test('falls back to the base array', () {
      expect(blendSeries({'t': [1, 2, 3]}, 't', m), [1, 2, 3]);
    });
    test('empty when nothing present', () {
      expect(blendSeries({}, 't', m), isEmpty);
    });
  });

  group('blendCodeScalar / Series (consensus, not average)', () {
    test('scalar takes the modal code', () {
      expect(blendCodeScalar({'w_best_match': 3, 'w_ecmwf': 3, 'w_icon': 95}, 'w', m), 3);
    });
    test('a tie favours the first (highest-priority) model', () {
      expect(blendCodeScalar({'w_best_match': 3, 'w_ecmwf': 95}, 'w', m), 3);
    });
    test('falls back to the base code', () {
      expect(blendCodeScalar({'w': 61}, 'w', m), 61);
    });
    test('series takes the modal code per hour', () {
      expect(
        blendCodeSeries({'w_best_match': [3, 95], 'w_ecmwf': [3, 80], 'w_icon': [45, 95]}, 'w', m),
        [3, 95],
      );
    });
  });

  group('firstOf / firstListOf (deterministic fields)', () {
    test('returns the first present model in priority order', () {
      expect(firstOf({'is_day_ecmwf': 1}, 'is_day', m), 1);
    });
    test('falls back to the base key', () {
      expect(firstOf({'is_day': 0}, 'is_day', m), 0);
      expect(firstListOf({'sunrise': ['06:00']}, 'sunrise', m), ['06:00']);
    });
  });

  group('modelSpread (confidence signal)', () {
    test('is max−min of the per-model values', () {
      expect(modelSpread({'t_best_match': 10, 't_ecmwf': 14, 't_icon': 11}, 't', m), 4);
    });
    test('is 0 with fewer than two models', () {
      expect(modelSpread({'t_best_match': 10}, 't', m), 0);
      expect(modelSpread({'t': 5}, 't', m), 0);
    });
  });
}
