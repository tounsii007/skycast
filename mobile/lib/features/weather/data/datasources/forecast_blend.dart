// Multi-model ENSEMBLE BLENDING for forecast accuracy.
//
// A single weather model (Open-Meteo's `best_match`) is a commodity; a blend of
// several independent global models (ECMWF, ICON, GFS, GEM …) measurably beats any
// one of them — the multi-model mean cancels each model's idiosyncratic errors.
// This is how an aggregator reaches accuracy competitive with vendors that run
// their own model.
//
// When Open-Meteo is asked for `&models=a,b,c`, every variable is returned suffixed
// per model (e.g. `temperature_2m_ecmwf_ifs025`). These pure helpers blend those
// per-model keys; if none are present (single-model response, or a passthrough that
// dropped `models`) they fall back to the plain base key — so they NEVER regress.
//
// Continuous variables (temperature, wind, precipitation, uv …) are averaged.
// Categorical codes (weather_code) take the model CONSENSUS (mode), since averaging
// codes is meaningless. Deterministic fields (is_day, sunrise/sunset) take the first
// model — every model agrees on the sun.

double _num(dynamic v) =>
    v == null ? double.nan : (v is num ? v.toDouble() : double.tryParse('$v') ?? double.nan);

/// Mean of the finite values; NaN when there are none.
double meanFinite(Iterable<double> xs) {
  var sum = 0.0;
  var n = 0;
  for (final x in xs) {
    if (x.isFinite) {
      sum += x;
      n++;
    }
  }
  return n == 0 ? double.nan : sum / n;
}

/// Per-model suffixed keys present for [base] in [block], in [models] order.
List<String> _presentKeys(Map block, String base, List<String> models) =>
    [for (final m in models) if (block['${base}_$m'] != null) '${base}_$m'];

/// Blended scalar: mean of finite per-model values → base key → [fallback].
double blendScalar(Map block, String base, List<String> models, {double fallback = 0}) {
  final keys = _presentKeys(block, base, models);
  if (keys.isNotEmpty) {
    final m = meanFinite(keys.map((k) => _num(block[k])));
    if (m.isFinite) return m;
  }
  final b = _num(block[base]);
  return b.isFinite ? b : fallback;
}

/// Blended series: element-wise mean of the per-model arrays → base array → [].
List<double> blendSeries(Map block, String base, List<String> models) {
  final arrays = [
    for (final k in _presentKeys(block, base, models))
      if (block[k] is List) block[k] as List,
  ];
  if (arrays.isEmpty) {
    final b = block[base];
    return b is List ? [for (final v in b) _finiteOr0(_num(v))] : <double>[];
  }
  final n = arrays.map((a) => a.length).reduce((a, b) => a < b ? a : b);
  return [
    for (var i = 0; i < n; i++) _finiteOr0(meanFinite(arrays.map((a) => _num(a[i])))),
  ];
}

double _finiteOr0(double x) => x.isFinite ? x : 0.0;

/// Consensus integer code: the most frequent per-model value (ties → first model,
/// i.e. model-priority order) → base key → [fallback].
int blendCodeScalar(Map block, String base, List<String> models, {int fallback = 0}) {
  final codes = [
    for (final k in _presentKeys(block, base, models))
      if (_num(block[k]).isFinite) _num(block[k]).toInt(),
  ];
  final m = _mode(codes);
  if (m != null) return m;
  final b = _num(block[base]);
  return b.isFinite ? b.toInt() : fallback;
}

/// Element-wise consensus codes for a series → base array → [].
List<int> blendCodeSeries(Map block, String base, List<String> models) {
  final arrays = [
    for (final k in _presentKeys(block, base, models))
      if (block[k] is List) block[k] as List,
  ];
  if (arrays.isEmpty) {
    final b = block[base];
    return b is List ? [for (final v in b) _num(v).isFinite ? _num(v).toInt() : 0] : <int>[];
  }
  final n = arrays.map((a) => a.length).reduce((a, b) => a < b ? a : b);
  return [
    for (var i = 0; i < n; i++)
      _mode([
            for (final a in arrays)
              if (_num(a[i]).isFinite) _num(a[i]).toInt(),
          ]) ??
          0,
  ];
}

/// Most frequent element; ties resolved by FIRST appearance (so passing values in
/// model-priority order makes the highest-priority model win a tie). null if empty.
int? _mode(List<int> xs) {
  if (xs.isEmpty) return null;
  final counts = <int, int>{};
  for (final x in xs) {
    counts[x] = (counts[x] ?? 0) + 1;
  }
  int? best;
  var bestCount = 0;
  for (final x in xs) {
    final c = counts[x]!;
    if (c > bestCount) {
      best = x;
      bestCount = c;
    }
  }
  return best;
}

/// First present per-model value for [base] (deterministic fields like is_day /
/// sunrise / sunset), else the base key.
dynamic firstOf(Map block, String base, List<String> models) {
  for (final m in models) {
    final v = block['${base}_$m'];
    if (v != null) return v;
  }
  return block[base];
}

/// First present per-model ARRAY for [base], else the base array, else [].
List firstListOf(Map block, String base, List<String> models) {
  final v = firstOf(block, base, models);
  return v is List ? v : const [];
}

/// Spread (max−min) of the finite per-model values at scalar [base]; 0 when fewer
/// than two models contribute. A small spread = high model agreement = high
/// confidence; a large spread flags an uncertain forecast.
double modelSpread(Map block, String base, List<String> models) {
  final vals = [
    for (final k in _presentKeys(block, base, models))
      if (_num(block[k]).isFinite) _num(block[k]),
  ];
  if (vals.length < 2) return 0;
  vals.sort();
  return vals.last - vals.first;
}
