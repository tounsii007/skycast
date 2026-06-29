import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/core/utils/hot.dart';

void main() {
  test('isHotC: at or above 33C is hot', () {
    expect(isHotC(33), isTrue);
    expect(isHotC(40), isTrue);
    expect(isHotC(32.9), isFalse);
    expect(isHotC(20), isFalse);
    expect(isHotC(-5), isFalse);
  });

  test('isHotC: non-finite values are never hot', () {
    expect(isHotC(double.nan), isFalse);
    expect(isHotC(double.infinity), isFalse);
  });
}
