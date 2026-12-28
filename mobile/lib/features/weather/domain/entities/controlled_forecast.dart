typedef ForecastTemperature = ({DateTime time, double celsius});
typedef ForecastRange = ({DateTime date, double? minC, double? maxC});

class ControlledForecast {
  final String source;
  final Uri sourceUrl;
  final Uri? licenseUrl;
  final String? license;
  final DateTime checkedAt;
  final DateTime validUntil;
  final bool stale;
  final String? timezone;
  final ForecastTemperature? current;
  final List<ForecastTemperature> samples;
  final List<ForecastRange> days;

  const ControlledForecast._({
    required this.source,
    required this.sourceUrl,
    required this.licenseUrl,
    required this.license,
    required this.checkedAt,
    required this.validUntil,
    required this.stale,
    required this.timezone,
    required this.current,
    required this.samples,
    required this.days,
  });

  static ControlledForecast? fromJson(Object? value, DateTime now) {
    if (value is! Map) return null;
    final source = value['source'];
    final forecast = value['forecast'];
    final expires = _instant(value['validUntil']);
    final checked = _instant(value['checkedAt']);
    if (source is! Map ||
        forecast is! Map ||
        expires == null ||
        checked == null ||
        !expires.isAfter(now))
      return null;
    final name = source['name'];
    final url = _https(source['url']);
    if (name is! String || name.isEmpty || url == null) return null;
    final temperatures = _rows(forecast['samples'], 168)
        .map(_temperature)
        .whereType<ForecastTemperature>()
        .where((point) => !point.time.isBefore(now))
        .toList(growable: false);
    final days = <ForecastRange>[];
    for (final row in _rows(forecast['days'], 15)) {
      final date = row['date'];
      if (date is! String || !RegExp(r'^\d{4}-\d{2}-\d{2}$').hasMatch(date))
        continue;
      final time = DateTime.tryParse('${date}T00:00:00Z');
      final min = _number(row['minC']);
      final max = _number(row['maxC']);
      if (time == null || (min == null && max == null)) continue;
      days.add((date: time, minC: min, maxC: max));
    }
    final current = _temperature(value['current']);
    if (current == null && temperatures.isEmpty && days.isEmpty) return null;
    return ControlledForecast._(
      source: name,
      sourceUrl: url,
      license: source['license'] is String ? source['license'] as String : null,
      licenseUrl: _https(source['licenseUrl']),
      checkedAt: checked,
      validUntil: expires,
      stale: value['stale'] == true,
      timezone: forecast['timezone'] is String
          ? forecast['timezone'] as String
          : null,
      current: current,
      samples: List.unmodifiable(temperatures),
      days: List.unmodifiable(days),
    );
  }

  static Iterable<Map> _rows(Object? value, int limit) =>
      value is List ? value.take(limit).whereType<Map>() : const <Map>[];

  static ForecastTemperature? _temperature(Object? value) {
    if (value is! Map) return null;
    final time = _instant(value['time']);
    final temp = _number(value['temperatureC']);
    return time == null || temp == null ? null : (time: time, celsius: temp);
  }

  static double? _number(Object? value) =>
      value is num && value.isFinite ? value.toDouble() : null;

  static DateTime? _instant(Object? value) {
    final instant = value is String ? DateTime.tryParse(value) : null;
    return instant?.isUtc == true ? instant : null;
  }

  static Uri? _https(Object? value) {
    final uri = value is String ? Uri.tryParse(value) : null;
    return uri?.scheme == 'https' &&
            uri!.host.isNotEmpty &&
            uri.userInfo.isEmpty
        ? uri
        : null;
  }
}
