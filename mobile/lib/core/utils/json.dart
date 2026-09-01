/// Readers for JSON that arrived from somewhere we do not control.
///
/// Every upstream payload in this app crosses two boundaries before a parser sees it:
/// a provider that occasionally changes a field's type or drops a block, and the
/// offline store, which can hand back a payload written by an older build. A hard
/// `as num` or `as Map<String, dynamic>` turns either of those into a red error screen
/// for a user whose network is perfectly fine.
///
/// So the rule these readers encode is: a value that cannot be read is missing, not
/// fatal. Missing is something the screens already know how to draw — a gap in a chart,
/// a dash in a table — and a partial screen beats no screen.
///
/// They are deliberately NOT a schema validator. Nothing here invents a plausible
/// number: the caller names the value that stands for "absent" (`0` where a total of
/// nothing is the truth, `double.nan` where the series must show a gap), and gets it
/// back unchanged.
library;

/// A double from anything number-shaped, or [or] when there is nothing to read.
///
/// Strings are parsed because upstreams do quote numbers ("12.3") in some responses and
/// two of this app's six parsers already tolerated it — being stricter on one screen
/// than another for the same field is the bug, not the tolerance.
///
/// A non-finite value (NaN, ±Infinity) that arrives literally is treated as absent
/// unless [or] is itself non-finite: infinities propagate silently through means, sums
/// and chart scales and end up drawing nothing at all.
double jnum(Object? v, {double or = 0}) {
  if (v is num) {
    final d = v.toDouble();
    if (d.isFinite || !or.isFinite) return d;
    return or;
  }
  if (v is String) {
    final d = double.tryParse(v);
    if (d != null && (d.isFinite || !or.isFinite)) return d;
  }
  if (v is bool) return v ? 1 : 0;
  return or;
}

/// An int from anything number-shaped, or [or]. Rounds rather than truncates: a weather
/// code arriving as 61.0 is 61, and an upstream that starts sending "61" is not a crash.
int jint(Object? v, {int or = 0}) {
  if (v is int) return v;
  if (v is num) return v.isFinite ? v.round() : or;
  if (v is String) {
    final i = int.tryParse(v);
    if (i != null) return i;
    final d = double.tryParse(v);
    if (d != null && d.isFinite) return d.round();
  }
  if (v is bool) return v ? 1 : 0;
  return or;
}

/// A map from [v], or an empty one. An absent block reads as a block with no fields,
/// which every parser here already handles — it is what a missing hour looks like.
Map<String, dynamic> jmap(Object? v) {
  if (v is Map<String, dynamic>) return v;
  if (v is Map) return v.map((k, value) => MapEntry('$k', value));
  return const {};
}

/// A list from [v], or an empty one.
List<dynamic> jlist(Object? v) => v is List ? v : const [];

/// The element at [i], or null when the list is shorter than the parser expects.
/// Ragged columns are the normal shape of a truncated response, not an exception.
Object? jat(List<dynamic> list, int i) => i >= 0 && i < list.length ? list[i] : null;

/// A string from [v], or [or]. Numbers are stringified — an id that arrives unquoted
/// is still that id.
String jstr(Object? v, {String or = ''}) {
  if (v is String) return v;
  if (v == null) return or;
  return '$v';
}

/// A list of strings, dropping nothing and stringifying what is not already text.
/// The timestamp columns are the one place where a silently shortened list would
/// misalign every series against it, so entries are kept positionally.
List<String> jstrs(Object? v) => [for (final e in jlist(v)) jstr(e)];

/// A DateTime from an ISO-8601 string, or null when it is missing or unparseable.
/// Callers decide whether a row without a timestamp is worth keeping.
DateTime? jdate(Object? v) {
  if (v is DateTime) return v;
  if (v is! String || v.isEmpty) return null;
  return DateTime.tryParse(v);
}

/// A block a parser genuinely cannot work without.
///
/// The counterweight to the readers above: leniency is right where absence is
/// representable (a gap in a series, a missing hour), and wrong where it would invent
/// a reading. An air-quality response with no `current` block is not "AQI 0, perfectly
/// clean air" — it is a broken response, and saying so names the missing block instead
/// of surfacing a type error from three frames deeper.
Map<String, dynamic> jrequire(Object? v, String what) {
  final m = jmap(v);
  if (m.isEmpty) throw FormatException('upstream response has no "$what" block');
  return m;
}
