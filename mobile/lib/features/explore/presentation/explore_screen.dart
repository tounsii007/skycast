import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/l10n/app_localizations.dart';
import '../../../core/providers/app_providers.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/flag.dart';
import '../../../core/utils/log.dart';
import '../../../core/utils/units.dart';
import '../../../core/utils/weather_codes.dart';
import '../../../core/widgets/glass_card.dart';
import '../../../core/widgets/skeleton.dart';
import '../../../core/widgets/weather_background.dart';
import '../../../core/widgets/weather_glyph.dart';
import '../../../shell/nav_provider.dart';
import '../../weather/domain/entities/weather_entities.dart';
import '../../weather/presentation/providers/weather_providers.dart';
import '../domain/travel_data.dart';
import '../domain/travel_scoring.dart';

class _Ranked {
  final Destination dest;
  final CurrentBrief brief;
  final int score;
  _Ranked(this.dest, this.brief, this.score);
}

const _catIcons = {
  TravelCat.nearby: Icons.my_location_rounded,
  TravelCat.cities: Icons.location_city_rounded,
  TravelCat.middleEast: Icons.mosque_rounded,
  TravelCat.africa: Icons.explore_rounded,
  TravelCat.asia: Icons.public_rounded,
  TravelCat.hottest: Icons.local_fire_department_rounded,
  TravelCat.coldest: Icons.ac_unit_rounded,
  TravelCat.warnings: Icons.warning_amber_rounded,
  TravelCat.party: Icons.celebration_rounded,
  TravelCat.beaches: Icons.beach_access_rounded,
  TravelCat.islands: Icons.holiday_village_rounded,
  TravelCat.ski: Icons.downhill_skiing_rounded,
  TravelCat.mountains: Icons.terrain_rounded,
  TravelCat.historic: Icons.account_balance_rounded,
  TravelCat.lake: Icons.water_rounded,
  TravelCat.worldcup: Icons.emoji_events_rounded,
  TravelCat.industrial: Icons.factory_rounded,
};

const _catKeys = {
  TravelCat.nearby: 'exp.nearby', TravelCat.cities: 'exp.cities', TravelCat.middleEast: 'exp.middleEast',
  TravelCat.africa: 'exp.africa', TravelCat.asia: 'exp.asia', TravelCat.hottest: 'exp.hottest',
  TravelCat.coldest: 'exp.coldest', TravelCat.warnings: 'exp.warnings', TravelCat.party: 'exp.party',
  TravelCat.beaches: 'exp.beaches', TravelCat.islands: 'exp.islands', TravelCat.ski: 'exp.ski',
  TravelCat.mountains: 'exp.mountains', TravelCat.historic: 'exp.historic', TravelCat.lake: 'exp.lake',
  TravelCat.worldcup: 'exp.worldcup', TravelCat.industrial: 'exp.industrial',
};

const _regionKeys = {
  TravelRegion.worldwide: 'exp.r.worldwide', TravelRegion.europe: 'exp.r.europe',
  TravelRegion.americas: 'exp.r.americas', TravelRegion.asia: 'exp.r.asia',
  TravelRegion.africa: 'exp.r.africa', TravelRegion.oceania: 'exp.r.oceania',
};

bool _skiSeasonActive(int month, double lat) =>
    lat >= 0 ? (month >= 11 || month <= 4) : (month >= 6 && month <= 10);

/// Client-side re-sort axis for travel results (web iter51) — applied after the
/// briefs are fetched, no refetch. `comfort` = the category's natural order.
enum SortCrit { comfort, warm, clear, dry, calm, dayHigh, dayLow }

class ExploreScreen extends ConsumerStatefulWidget {
  const ExploreScreen({super.key});
  @override
  ConsumerState<ExploreScreen> createState() => _ExploreScreenState();
}

class _ExploreScreenState extends ConsumerState<ExploreScreen> {
  TravelCat _cat = TravelCat.cities;
  TravelRegion _region = TravelRegion.worldwide;
  int _radiusIdx = 1;
  int _wcYear = 2026;
  SortCrit _sort = SortCrit.comfort;
  List<_Ranked> _ranked = [];
  bool _loading = true;
  String _lastKey = '';
  int _fetchSeq = 0;

  List<double> _radiusKm(UnitSystem u) =>
      u == UnitSystem.imperial ? const [48.3, 96.6, 144.8, 201.2] : const [50, 100, 150, 200];
  List<String> _radiusLabels(UnitSystem u) =>
      u == UnitSystem.imperial ? const ['30 mi', '60 mi', '90 mi', '125 mi'] : const ['50 km', '100 km', '150 km', '200 km'];

  String _selKey(GeoPlace p) => '$_cat|$_region|$_radiusIdx|$_wcYear|${p.latitude.toStringAsFixed(2)},${p.longitude.toStringAsFixed(2)}';

  List<Destination> _base(TravelData td, GeoPlace place, UnitSystem units) {
    if (_cat == TravelCat.nearby) {
      final cands = nearbyCandidates(td.nearbyPool, place.latitude, place.longitude, keep: 120);
      final km = _radiusKm(units);
      final radius = km[_radiusIdx];
      final minKm = _radiusIdx > 0 ? km[_radiusIdx - 1] : 0.0;
      return sliceNearby(cands, radius, minKm: minKm, max: 24).map((e) => e.dest).toList();
    }
    var l = td.list(categoryKey(_cat)!);
    if (_cat == TravelCat.worldcup) {
      l = l.where((d) => yearsInBlurb(d.blurb).contains(_wcYear)).toList();
    } else {
      l = l.where((d) => inRegion(d.countryCode, _region)).toList();
    }
    if (_cat == TravelCat.ski) {
      final m = DateTime.now().month;
      l = l.where((d) => _skiSeasonActive(m, d.lat)).toList();
    }
    return l.take(36).toList();
  }

  int _score(CurrentBrief b) {
    switch (_cat) {
      case TravelCat.beaches:
      case TravelCat.islands:
        return beachScore(b);
      case TravelCat.ski:
        return skiScore(b);
      default:
        return comfortScore(b);
    }
  }

  double _sortKey(CurrentBrief b, SortCrit s) => switch (s) {
        SortCrit.comfort => _score(b).toDouble(),
        SortCrit.warm => b.temperature,
        SortCrit.clear => -b.cloudCover.toDouble(),
        SortCrit.dry => -b.precipProbMax.toDouble(),
        SortCrit.calm => -b.windSpeed,
        SortCrit.dayHigh => b.tempMax,
        SortCrit.dayLow => -b.tempMin,
      };

  // Order a ranked list by the active sort criterion. warnings keeps its severity
  // filter+sort; comfort honours the hottest/coldest categories' intrinsic order.
  List<_Ranked> _order(List<_Ranked> list) {
    if (_cat == TravelCat.warnings) {
      return list.where((r) => warningScore(r.brief) > 0).toList()
        ..sort((a, b) => warningScore(b.brief).compareTo(warningScore(a.brief)));
    }
    if (_sort != SortCrit.comfort) {
      return list..sort((a, b) => _sortKey(b.brief, _sort).compareTo(_sortKey(a.brief, _sort)));
    }
    switch (_cat) {
      case TravelCat.hottest:
        return list..sort((a, b) => b.brief.tempMax.compareTo(a.brief.tempMax));
      case TravelCat.coldest:
        return list..sort((a, b) => a.brief.tempMax.compareTo(b.brief.tempMax));
      default:
        return list..sort((a, b) => b.score.compareTo(a.score));
    }
  }

  void _resort() => setState(() => _ranked = _order([..._ranked]));

  Future<void> _fetch(TravelData td, GeoPlace place, UnitSystem units) async {
    final seq = ++_fetchSeq;
    setState(() => _loading = true);
    final base = _base(td, place, units);
    final repo = ref.read(weatherRepositoryProvider);
    final briefs = <CurrentBrief?>[];
    const chunk = 50;
    for (var i = 0; i < base.length; i += chunk) {
      final part = base.sublist(i, math.min(i + chunk, base.length));
      try {
        briefs.addAll(await repo.getCurrentBriefs(part.map((d) => [d.lat, d.lon]).toList()));
      } catch (e, st) {
        logError('explore.briefs', e, st);
        briefs.addAll(List.filled(part.length, null));
      }
    }
    if (seq != _fetchSeq || !mounted) return;

    var ranked = <_Ranked>[];
    for (var i = 0; i < base.length; i++) {
      final b = i < briefs.length ? briefs[i] : null;
      if (b == null) continue;
      ranked.add(_Ranked(base[i], b, _score(b)));
    }
    ranked = _order(ranked);
    setState(() {
      _ranked = ranked;
      _loading = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    final units = ref.watch(unitsProvider);
    final place = ref.watch(selectedPlaceProvider);
    final tdAsync = ref.watch(travelDataProvider);
    final fc = ref.watch(forecastProvider).asData?.value;

    return Scaffold(
      backgroundColor: AppColors.background,
      body: WeatherBackground(
        kind: fc != null ? weatherKind(fc.current.weatherCode) : WeatherKind.clear,
        isDay: fc?.current.isDay ?? true,
        child: SafeArea(
          bottom: false,
          child: tdAsync.when(
            loading: () => const Center(child: CircularProgressIndicator()),
            error: (_, _) => Center(child: Text(context.l10n.t('lbl.couldntLoad'), style: const TextStyle(color: AppColors.inkDim))),
            data: (td) {
              final key = _selKey(place);
              if (key != _lastKey) {
                _lastKey = key;
                if (_cat == TravelCat.worldcup) {
                  final eds = worldCupEditions(td.list('WORLDCUP'));
                  if (!eds.contains(_wcYear)) _wcYear = eds.first;
                }
                WidgetsBinding.instance.addPostFrameCallback((_) {
                  if (mounted) _fetch(td, place, units);
                });
              }
              return Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Padding(
                    padding: const EdgeInsets.fromLTRB(16, 10, 16, 2),
                    child: Text(context.l10n.t('title.explore'), style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w700, color: AppColors.ink)),
                  ),
                  Padding(
                    padding: const EdgeInsets.fromLTRB(16, 0, 16, 12),
                    child: Text(context.l10n.t('sub.explore'), style: const TextStyle(fontSize: 13, color: AppColors.inkDim)),
                  ),
                  SizedBox(
                    height: 38,
                    child: ListView(
                      scrollDirection: Axis.horizontal,
                      padding: const EdgeInsets.symmetric(horizontal: 16),
                      children: TravelCat.values
                          .map((c) => _catChip(context, c))
                          .toList(),
                    ),
                  ),
                  if (_cat != TravelCat.warnings) ...[
                    const SizedBox(height: 8),
                    _sortRow(context),
                  ],
                  const SizedBox(height: 8),
                  _secondaryControls(context, td, units),
                  const SizedBox(height: 8),
                  Expanded(
                    child: _loading
                        ? ListView(
                            padding: const EdgeInsets.fromLTRB(16, 0, 16, 120),
                            children: const [Skeleton(height: 120), SizedBox(height: 14), Skeleton(height: 120), SizedBox(height: 14), Skeleton(height: 120)],
                          )
                        : _ranked.isEmpty
                            ? Center(child: Text(context.l10n.t('exp.noResults'), style: const TextStyle(color: AppColors.inkDim)))
                            : RefreshIndicator(
                                color: AppColors.primary,
                                backgroundColor: AppColors.surface,
                                onRefresh: () => _fetch(td, place, units),
                                child: ListView.separated(
                                  padding: const EdgeInsets.fromLTRB(16, 0, 16, 120),
                                  itemCount: _ranked.length,
                                  separatorBuilder: (_, _) => const SizedBox(height: 12),
                                  itemBuilder: (_, i) => _card(_ranked[i], i, units),
                                ),
                              ),
                  ),
                ],
              );
            },
          ),
        ),
      ),
    );
  }

  // Multi-criteria sort axis (web iter51) — re-sorts the visible results
  // client-side, no refetch. Hidden for warnings (severity-ordered).
  Widget _sortRow(BuildContext context) {
    const items = [
      (SortCrit.comfort, 'sort.comfort'),
      (SortCrit.warm, 'sort.warm'),
      (SortCrit.clear, 'sort.clear'),
      (SortCrit.dry, 'sort.dry'),
      (SortCrit.calm, 'sort.calm'),
      (SortCrit.dayHigh, 'sort.dayHigh'),
      (SortCrit.dayLow, 'sort.dayLow'),
    ];
    return SizedBox(
      height: 32,
      child: ListView(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.symmetric(horizontal: 16),
        children: [
          for (final (s, key) in items)
            _pill(context.l10n.t(key), _sort == s, () {
              if (_sort == s) return;
              setState(() => _sort = s);
              _resort();
            }),
        ],
      ),
    );
  }

  Widget _secondaryControls(BuildContext context, TravelData td, UnitSystem units) {
    if (_cat == TravelCat.nearby) {
      final labels = _radiusLabels(units);
      return SizedBox(
        height: 32,
        child: ListView(
          scrollDirection: Axis.horizontal,
          padding: const EdgeInsets.symmetric(horizontal: 16),
          children: List.generate(labels.length, (i) => _pill(labels[i], _radiusIdx == i, () {
                setState(() => _radiusIdx = i);
              })),
        ),
      );
    }
    if (_cat == TravelCat.worldcup) {
      final eds = worldCupEditions(td.list('WORLDCUP'));
      return SizedBox(
        height: 32,
        child: ListView(
          scrollDirection: Axis.horizontal,
          padding: const EdgeInsets.symmetric(horizontal: 16),
          children: eds.map((y) => _pill('$y', _wcYear == y, () => setState(() => _wcYear = y))).toList(),
        ),
      );
    }
    return SizedBox(
      height: 32,
      child: ListView(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.symmetric(horizontal: 16),
        children: TravelRegion.values
            .where((r) => r != TravelRegion.arab)
            .map((r) => _pill(context.l10n.t(_regionKeys[r]!), _region == r, () => setState(() => _region = r)))
            .toList(),
      ),
    );
  }

  Widget _pill(String label, bool active, VoidCallback onTap) => Padding(
        padding: const EdgeInsetsDirectional.only(end: 8),
        child: GestureDetector(
          onTap: () {
            HapticFeedback.selectionClick();
            onTap();
          },
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
            decoration: BoxDecoration(
              color: active ? AppColors.accent.withValues(alpha: 0.18) : AppColors.surface,
              borderRadius: BorderRadius.circular(18),
              border: Border.all(color: active ? AppColors.accent.withValues(alpha: 0.5) : AppColors.border),
            ),
            child: Text(label, style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: active ? AppColors.accent : AppColors.inkSoft)),
          ),
        ),
      );

  Widget _catChip(BuildContext context, TravelCat c) {
    final active = _cat == c;
    return Padding(
      padding: const EdgeInsetsDirectional.only(end: 8),
      child: GestureDetector(
        onTap: () {
          HapticFeedback.selectionClick();
          setState(() => _cat = c);
        },
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
          decoration: BoxDecoration(
            color: active ? AppColors.primary.withValues(alpha: 0.2) : AppColors.surface,
            borderRadius: BorderRadius.circular(20),
            border: Border.all(color: active ? AppColors.primary.withValues(alpha: 0.5) : AppColors.border),
          ),
          child: Row(children: [
            Icon(_catIcons[c], size: 16, color: active ? AppColors.primary : AppColors.inkSoft),
            const SizedBox(width: 6),
            Text(context.l10n.t(_catKeys[c]!), style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: active ? AppColors.primary : AppColors.inkSoft)),
          ]),
        ),
      ),
    );
  }

  String _scoreKey(int s) => s >= 80
      ? 'score.excellent'
      : s >= 65
          ? 'score.great'
          : s >= 50
              ? 'score.good'
              : s >= 35
                  ? 'score.fair'
                  : 'score.poor';

  // The concrete cause + value behind a travel warning (e.g. "38°", "60 km/h",
  // "Thunderstorm") — built from existing formatters/labels, zero new i18n.
  String _warnCause(CurrentBrief b, UnitSystem units) {
    switch (warnReason(b)) {
      case 'storm':
        return weatherInfo(b.weatherCode).short;
      case 'wind':
        return '${fmtSpeed(b.windSpeed, units)} ${speedUnit(units)}';
      case 'heat':
        return fmtTemp(b.tempMax, units);
      case 'cold':
        return fmtTemp(b.apparentTemperature, units);
      case 'precip':
        return '${b.precipProbMax}%';
      default:
        return context.l10n.t('travel.warning');
    }
  }

  Widget _card(_Ranked r, int i, UnitSystem units) {
    final sl = scoreLabel(r.score);
    final info = weatherInfo(r.brief.weatherCode);
    final showWarn = _cat == TravelCat.warnings;
    final warnSev = briefWarning(r.brief);
    final warnColor = warnSev >= 2 ? AppColors.danger : AppColors.warning;
    final warnCause = (showWarn && warnSev > 0) ? _warnCause(r.brief, units) : '';
    return GlassCard(
      onTap: () {
        ref.read(selectedPlaceProvider.notifier).select(GeoPlace(
              id: (r.dest.lat * 1000 + r.dest.lon).round(),
              name: r.dest.name,
              latitude: r.dest.lat,
              longitude: r.dest.lon,
              country: r.dest.country,
              countryCode: r.dest.countryCode,
              timezone: 'auto',
            ));
        ref.read(navIndexProvider.notifier).set(0);
      },
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              // Explicit leaderboard rank (1 = best for this tab's criterion),
              // score-tinted — pairs with the Top-pick badge on #1.
              Container(
                width: 22,
                height: 22,
                margin: const EdgeInsets.only(right: 10),
                alignment: Alignment.center,
                decoration: BoxDecoration(color: sl.color.withValues(alpha: 0.14), shape: BoxShape.circle),
                child: Text('${i + 1}', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w800, color: sl.color)),
              ),
              Text(flagEmoji(r.dest.countryCode), style: const TextStyle(fontSize: 26)),
              const SizedBox(width: 12),
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(r.dest.name, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: AppColors.ink)),
                  Text(r.dest.country, style: const TextStyle(fontSize: 12, color: AppColors.inkDim)),
                ]),
              ),
              if (showWarn && warnSev > 0)
                Tooltip(
                  message: '${warnSev >= 2 ? context.l10n.t('sev.warning') : context.l10n.t('sev.watch')} · $warnCause',
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4),
                    decoration: BoxDecoration(color: warnColor.withValues(alpha: 0.16), borderRadius: BorderRadius.circular(20)),
                    child: Row(mainAxisSize: MainAxisSize.min, children: [
                      Icon(Icons.warning_amber_rounded, size: 11, color: warnColor),
                      const SizedBox(width: 3),
                      Text(warnCause, style: TextStyle(fontSize: 10, fontWeight: FontWeight.w700, color: warnColor)),
                    ]),
                  ),
                )
              else if (i == 0)
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4),
                  decoration: BoxDecoration(color: AppColors.success.withValues(alpha: 0.15), borderRadius: BorderRadius.circular(20)),
                  child: Text(context.l10n.t('exp.topPick'), style: const TextStyle(fontSize: 10, fontWeight: FontWeight.w700, color: AppColors.success)),
                ),
            ],
          ),
          const SizedBox(height: 14),
          Row(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              WeatherGlyph(code: r.brief.weatherCode, isDay: r.brief.isDay, size: 34, glow: true),
              const SizedBox(width: 10),
              Text(fmtTemp(r.brief.temperature, units), style: const TextStyle(fontSize: 34, fontWeight: FontWeight.w300, color: AppColors.ink)),
              const Spacer(),
              Column(crossAxisAlignment: CrossAxisAlignment.end, children: [
                Text('${r.score}', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w700, color: sl.color)),
                FittedBox(fit: BoxFit.scaleDown, child: Text(context.l10n.t(_scoreKey(r.score)), style: TextStyle(fontSize: 12, color: sl.color))),
              ]),
            ],
          ),
          const SizedBox(height: 10),
          const Divider(color: AppColors.border, height: 1),
          const SizedBox(height: 10),
          Row(children: [
            const Icon(Icons.water_drop_outlined, size: 13, color: AppColors.inkDim),
            const SizedBox(width: 4),
            Text('${r.brief.precipProbMax}%', style: const TextStyle(fontSize: 12, color: AppColors.inkDim)),
            const SizedBox(width: 14),
            const Icon(Icons.air_rounded, size: 13, color: AppColors.inkDim),
            const SizedBox(width: 4),
            Text('${fmtSpeed(r.brief.windSpeed, units)} ${speedUnit(units)}', style: const TextStyle(fontSize: 12, color: AppColors.inkDim)),
            const Spacer(),
            Flexible(
              child: Text('${info.short}${r.dest.blurb != null ? ' · ${r.dest.blurb}' : ''}',
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(fontSize: 12, fontStyle: FontStyle.italic, color: AppColors.inkDim)),
            ),
          ]),
        ],
      ),
    ).animate().fadeIn(duration: 300.ms, delay: (i * 30).ms).moveY(begin: 10, end: 0);
  }
}
