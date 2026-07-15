import 'package:flutter_test/flutter_test.dart';
import 'package:weathervio_mobile/features/pro/domain/garden.dart';

GardenVerdict _v(List<GardenVerdict> vs, String key) => vs.firstWhere((e) => e.key == key);

void main() {
  test('dry warm calm day → mow & sow favourable, no water needed', () {
    final v = gardenVerdicts(et0: 2, rainNext6h: 0, frost: false, minTonight: 14, vpdNow: 1.2, maxGust: 12);
    expect(_v(v, 'garden.mow').favourable, true);
    expect(_v(v, 'garden.sow').favourable, true);
    expect(_v(v, 'garden.frost').favourable, true);
  });

  test('high ET0 + no rain → watering needed (unfavourable)', () {
    final v = gardenVerdicts(et0: 5, rainNext6h: 0.2, frost: false, minTonight: 14, vpdNow: 1.2, maxGust: 12);
    expect(_v(v, 'garden.water').favourable, false);
  });

  test('frost tonight → frost + sow unfavourable', () {
    final v = gardenVerdicts(et0: 1, rainNext6h: 0, frost: true, minTonight: 1, vpdNow: 1.0, maxGust: 10);
    expect(_v(v, 'garden.frost').favourable, false);
    expect(_v(v, 'garden.sow').favourable, false);
    expect(_v(v, 'garden.mow').favourable, false); // frost blocks mowing
  });

  test('humid with rain → fungus risk (unfavourable)', () {
    final v = gardenVerdicts(et0: 1, rainNext6h: 2, frost: false, minTonight: 12, vpdNow: 0.2, maxGust: 10);
    expect(_v(v, 'garden.fungus').favourable, false);
  });

  test('windy day blocks mowing', () {
    final v = gardenVerdicts(et0: 2, rainNext6h: 0, frost: false, minTonight: 12, vpdNow: 1.0, maxGust: 45);
    expect(_v(v, 'garden.mow').favourable, false);
  });

  test('always returns the five verdicts', () {
    final v = gardenVerdicts(et0: 2, rainNext6h: 1, frost: false, minTonight: 10, vpdNow: 1, maxGust: 10);
    expect(v.map((e) => e.key), containsAll(['garden.water', 'garden.frost', 'garden.mow', 'garden.sow', 'garden.fungus']));
  });
}
