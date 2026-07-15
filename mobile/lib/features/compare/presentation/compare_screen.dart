import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/l10n/app_localizations.dart';
import '../../../core/providers/app_providers.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/units.dart';
import '../../../core/widgets/glass_card.dart';
import '../../../core/widgets/sky_app_bar.dart';
import '../../weather/domain/entities/weather_entities.dart';
import '../../weather/presentation/providers/weather_providers.dart';
import '../../weather/presentation/widgets/city_search_sheet.dart';
import '../domain/compare_logic.dart';

/// City-vs-city current-weather comparison (mobile counterpart of the web /compare tool).
/// Place A defaults to the app's current place; place B is picked. Both briefs are fetched
/// live and diffed metric-by-metric with a headline verdict.
class CompareScreen extends ConsumerStatefulWidget {
  const CompareScreen({super.key});
  @override
  ConsumerState<CompareScreen> createState() => _CompareScreenState();
}

class _CompareScreenState extends ConsumerState<CompareScreen> {
  GeoPlace? _a;
  GeoPlace? _b;
  Future<List<CurrentBrief?>>? _future;

  @override
  void initState() {
    super.initState();
    _a = ref.read(selectedPlaceProvider);
    _refresh();
  }

  void _refresh() {
    final a = _a, b = _b;
    if (a == null || b == null) {
      _future = null;
      return;
    }
    final repo = ref.read(weatherRepositoryProvider);
    _future = Future.wait([
      repo.getCurrentBrief(a.latitude, a.longitude).then<CurrentBrief?>((v) => v).catchError((_) => null),
      repo.getCurrentBrief(b.latitude, b.longitude).then<CurrentBrief?>((v) => v).catchError((_) => null),
    ]);
  }

  void _pick(bool isA) {
    HapticFeedback.selectionClick();
    showCitySearch(context, onPicked: (p) {
      setState(() {
        if (isA) {
          _a = p;
        } else {
          _b = p;
        }
        _refresh();
      });
    });
  }

  void _swap() {
    HapticFeedback.selectionClick();
    setState(() {
      final t = _a;
      _a = _b;
      _b = t;
      _refresh();
    });
  }

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final units = ref.watch(unitsProvider);
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: SkyAppBar(l.t('title.compare'), actions: [
        if (_a != null && _b != null)
          IconButton(
            icon: const Icon(Icons.swap_horiz_rounded),
            tooltip: l.t('cmp.swap'),
            onPressed: _swap,
          ),
      ]),
      body: SafeArea(
        top: false,
        child: ListView(
          padding: const EdgeInsets.fromLTRB(16, 10, 16, 40),
          children: [
            Text(l.t('sub.compare'), style: TextStyle(fontSize: 13, color: AppColors.inkDim)),
            const SizedBox(height: 14),
            Row(children: [
              Expanded(child: _slot(l, _a, true)),
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 10),
                child: Text(l.t('cmp.vs'), style: TextStyle(fontSize: 13, fontWeight: FontWeight.w800, color: AppColors.inkDim)),
              ),
              Expanded(child: _slot(l, _b, false)),
            ]),
            const SizedBox(height: 16),
            if (_future == null)
              _hint(l)
            else
              FutureBuilder<List<CurrentBrief?>>(
                future: _future,
                builder: (context, snap) {
                  if (snap.connectionState != ConnectionState.done) {
                    return const Padding(padding: EdgeInsets.all(40), child: Center(child: CircularProgressIndicator()));
                  }
                  final data = snap.data ?? const [];
                  final a = data.isNotEmpty ? data[0] : null;
                  final b = data.length > 1 ? data[1] : null;
                  if (a == null || b == null) return _error(l);
                  return _results(l, units, a, b);
                },
              ),
          ],
        ),
      ),
    );
  }

  Widget _slot(AppLocalizations l, GeoPlace? p, bool isA) {
    return GestureDetector(
      onTap: () => _pick(isA),
      child: GlassCard(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 16),
        child: Column(children: [
          Icon(p == null ? Icons.add_location_alt_outlined : Icons.location_on_rounded,
              size: 20, color: AppColors.primary),
          const SizedBox(height: 8),
          Text(
            p?.name ?? l.t(isA ? 'cmp.pickA' : 'cmp.pickB'),
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            textAlign: TextAlign.center,
            style: TextStyle(fontSize: 14.5, fontWeight: FontWeight.w700, color: AppColors.ink),
          ),
          if (p != null && p.country.isNotEmpty)
            Text(p.country, maxLines: 1, overflow: TextOverflow.ellipsis,
                style: TextStyle(fontSize: 11.5, color: AppColors.inkDim)),
        ]),
      ),
    );
  }

  Widget _hint(AppLocalizations l) => Padding(
        padding: const EdgeInsets.symmetric(vertical: 40),
        child: Center(
          child: Text(l.t('cmp.pickB'),
              style: TextStyle(fontSize: 13.5, color: AppColors.inkDim)),
        ),
      );

  /// A fetch for one of the two places failed — offer a retry rather than the
  /// misleading "pick a place" hint.
  Widget _error(AppLocalizations l) => Padding(
        padding: const EdgeInsets.symmetric(vertical: 32),
        child: Center(
          child: Column(children: [
            Icon(Icons.cloud_off_rounded, size: 28, color: AppColors.inkDim),
            const SizedBox(height: 10),
            Text(l.t('lbl.couldntLoad'),
                style: TextStyle(fontSize: 13.5, color: AppColors.inkDim)),
            const SizedBox(height: 12),
            TextButton.icon(
              onPressed: () => setState(_refresh),
              icon: const Icon(Icons.refresh_rounded, size: 18),
              label: Text(l.t('lbl.retry')),
            ),
          ]),
        ),
      );

  Widget _results(AppLocalizations l, UnitSystem units, CurrentBrief a, CurrentBrief b) {
    final metrics = buildComparison(a, b);
    final winner = overallWinner(metrics);
    final verdict = switch (winner) {
      Side.a => l.t('cmp.nicerA').replaceAll('{city}', _a?.name ?? ''),
      Side.b => l.t('cmp.nicerB').replaceAll('{city}', _b?.name ?? ''),
      Side.tie => l.t('cmp.tie'),
    };
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        GlassCard(
          strong: true,
          child: Row(children: [
            Icon(winner == Side.tie ? Icons.balance_rounded : Icons.emoji_events_rounded,
                size: 20, color: AppColors.primary),
            const SizedBox(width: 10),
            Expanded(child: Text(verdict, style: TextStyle(fontSize: 15, fontWeight: FontWeight.w800, color: AppColors.ink))),
          ]),
        ),
        const SizedBox(height: 14),
        GlassCard(
          child: Column(
            children: [
              for (var i = 0; i < metrics.length; i++) ...[
                if (i > 0) Divider(height: 18, color: AppColors.border),
                _row(l, units, metrics[i]),
              ],
            ],
          ),
        ),
      ],
    );
  }

  Widget _row(AppLocalizations l, UnitSystem units, CompareMetric m) {
    final aWin = m.better == Side.a;
    final bWin = m.better == Side.b;
    String fmt(double v) => switch (m.labelKey) {
          'cmp.temp' || 'cmp.feels' => fmtTemp(v, units),
          'cmp.wind' => '${fmtSpeed(v, units)} ${speedUnit(units)}',
          'cmp.rain' || 'cmp.sun' || 'cmp.humidity' => '${m.fmt(v)}%',
          _ => m.fmt(v),
        };
    return Row(children: [
      Expanded(
        child: Text(fmt(m.a), textAlign: TextAlign.start,
            style: TextStyle(fontSize: 14, fontWeight: aWin ? FontWeight.w800 : FontWeight.w500,
                color: aWin ? AppColors.primary : AppColors.ink)),
      ),
      Expanded(
        flex: 2,
        child: Text(l.t(m.labelKey), textAlign: TextAlign.center,
            style: TextStyle(fontSize: 12, color: AppColors.inkDim)),
      ),
      Expanded(
        child: Text(fmt(m.b), textAlign: TextAlign.end,
            style: TextStyle(fontSize: 14, fontWeight: bWin ? FontWeight.w800 : FontWeight.w500,
                color: bWin ? AppColors.primary : AppColors.ink)),
      ),
    ]);
  }
}
