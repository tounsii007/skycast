import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/features/outlook/domain/contour.dart';

void main() {
  group('contourLevels', () {
    test('emits 4-degree bands within the value range', () {
      expect(contourLevels(1, 13), [4.0, 8.0, 12.0]);
    });
    test('is empty when no band multiple falls inside the range', () {
      expect(contourLevels(1.0, 3.0), isEmpty); // ceil(1/4)*4 = 4 > 3
    });
    test('caps at the requested maximum number of levels', () {
      expect(contourLevels(0, 100, step: 4, max: 5).length, 5);
    });
  });

  group('marchingSquares', () {
    test('no segments when every corner is below or above the threshold', () {
      expect(marchingSquares([0, 0, 0, 0], 2, [5]), isEmpty); // all below
      expect(marchingSquares([10, 10, 10, 10], 2, [5]), isEmpty); // all above
    });
    test('a single corner above the threshold yields one crossing segment', () {
      // row-major 2x2: tl=10 (>5), the other three = 0  -> marching case 8
      final segs = marchingSquares([10, 0, 0, 0], 2, [5]);
      expect(segs.length, 1);
    });
    test('a saddle (two opposite corners) yields two segments', () {
      // tl=0, tr=10, bl=10, br=0  -> idx 5 (saddle) -> two segments
      final segs = marchingSquares([0, 10, 10, 0], 2, [5]);
      expect(segs.length, 2);
    });
    test('all segment endpoints stay within the lattice bounds', () {
      for (final (a, b) in marchingSquares([0, 10, 10, 0], 2, [5])) {
        for (final p in [a, b]) {
          expect(p.dx, inInclusiveRange(0, 1));
          expect(p.dy, inInclusiveRange(0, 1));
        }
      }
    });
  });
}
