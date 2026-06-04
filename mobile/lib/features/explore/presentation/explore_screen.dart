import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/l10n/app_localizations.dart';
import '../../../core/providers/app_providers.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/flag.dart';
import '../../../core/utils/units.dart';
import '../../../core/utils/weather_codes.dart';
import '../../../core/widgets/glass_card.dart';
import '../../../core/widgets/skeleton.dart';
import '../../../core/widgets/weather_glyph.dart';
import '../../../shell/nav_provider.dart';
import '../../weather/domain/entities/weather_entities.dart';
import '../../weather/presentation/providers/weather_providers.dart';
import '../domain/travel_data.dart';
import '../domain/travel_scoring.dart';

enum _Cat { cities, beaches, ski }

class _Ranked {
  final Destination dest;
  final CurrentBrief brief;
  final int score;
  _Ranked(this.dest, this.brief, this.score);
}

class ExploreScreen extends ConsumerStatefulWidget {
  const ExploreScreen({super.key});
  @override
  ConsumerState<ExploreScreen> createState() => _ExploreScreenState();
}

class _ExploreScreenState extends ConsumerState<ExploreScreen> {
  _Cat _cat = _Cat.cities;
  List<_Ranked> _ranked = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _fetch();
  }

  List<Destination> get _list => switch (_cat) {
        _Cat.cities => kCities,
        _Cat.beaches => kBeaches,
        _Cat.ski => kSki,
      };

  int _score(CurrentBrief b) => switch (_cat) {
        _Cat.cities => comfortScore(b),
        _Cat.beaches => beachScore(b),
        _Cat.ski => skiScore(b),
      };

  Future<void> _fetch() async {
    setState(() => _loading = true);
    final repo = ref.read(weatherRepositoryProvider);
    final futures = _list.map((d) async {
      try {
        final brief = await repo.getCurrentBrief(d.lat, d.lon);
        return _Ranked(d, brief, _score(brief));
      } catch (_) {
        return null;
      }
    });
    final results = (await Future.wait(futures)).whereType<_Ranked>().toList()
      ..sort((a, b) => b.score.compareTo(a.score));
    if (!mounted) return;
    setState(() {
      _ranked = results;
      _loading = false;
    });
  }

  void _pick(_Cat c) {
    setState(() => _cat = c);
    _fetch();
  }

  @override
  Widget build(BuildContext context) {
    final units = ref.watch(unitsProvider);
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        bottom: false,
        child: Column(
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
              height: 40,
              child: ListView(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.symmetric(horizontal: 16),
                children: [
                  _chip(context.l10n.t('exp.cities'), _Cat.cities, Icons.location_city_rounded),
                  _chip(context.l10n.t('exp.beaches'), _Cat.beaches, Icons.beach_access_rounded),
                  _chip(context.l10n.t('exp.ski'), _Cat.ski, Icons.downhill_skiing_rounded),
                ],
              ),
            ),
            const SizedBox(height: 12),
            Expanded(
              child: _loading
                  ? ListView(
                      padding: const EdgeInsets.fromLTRB(16, 0, 16, 120),
                      children: const [Skeleton(height: 120), SizedBox(height: 14), Skeleton(height: 120), SizedBox(height: 14), Skeleton(height: 120)],
                    )
                  : RefreshIndicator(
                      color: AppColors.primary,
                      backgroundColor: AppColors.surface,
                      onRefresh: _fetch,
                      child: ListView.separated(
                        padding: const EdgeInsets.fromLTRB(16, 0, 16, 120),
                        itemCount: _ranked.length,
                        separatorBuilder: (_, _) => const SizedBox(height: 12),
                        itemBuilder: (_, i) => _card(_ranked[i], i, units),
                      ),
                    ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _chip(String label, _Cat c, IconData icon) {
    final active = _cat == c;
    return Padding(
      padding: const EdgeInsetsDirectional.only(end: 8),
      child: GestureDetector(
        onTap: () => _pick(c),
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
          decoration: BoxDecoration(
            color: active ? AppColors.primary.withValues(alpha: 0.2) : AppColors.surface,
            borderRadius: BorderRadius.circular(20),
            border: Border.all(color: active ? AppColors.primary.withValues(alpha: 0.5) : AppColors.border),
          ),
          child: Row(children: [
            Icon(icon, size: 16, color: active ? AppColors.primary : AppColors.inkSoft),
            const SizedBox(width: 6),
            Text(label, style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: active ? AppColors.primary : AppColors.inkSoft)),
          ]),
        ),
      ),
    );
  }

  Widget _card(_Ranked r, int i, UnitSystem units) {
    final sl = scoreLabel(r.score);
    final info = weatherInfo(r.brief.weatherCode);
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
              Text(flagEmoji(r.dest.countryCode), style: const TextStyle(fontSize: 26)),
              const SizedBox(width: 12),
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(r.dest.name, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: AppColors.ink)),
                  Text(r.dest.country, style: const TextStyle(fontSize: 12, color: AppColors.inkDim)),
                ]),
              ),
              if (i == 0)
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
                FittedBox(fit: BoxFit.scaleDown, child: Text(sl.label, style: TextStyle(fontSize: 12, color: sl.color))),
              ]),
            ],
          ),
          const SizedBox(height: 10),
          Divider(color: AppColors.border, height: 1),
          const SizedBox(height: 10),
          Row(children: [
            const Icon(Icons.beach_access_outlined, size: 13, color: AppColors.inkDim),
            const SizedBox(width: 4),
            Text('${r.brief.precipProbMax}%', style: const TextStyle(fontSize: 12, color: AppColors.inkDim)),
            const SizedBox(width: 14),
            const Icon(Icons.air_rounded, size: 13, color: AppColors.inkDim),
            const SizedBox(width: 4),
            Text('${r.brief.windSpeed.round()} km/h', style: const TextStyle(fontSize: 12, color: AppColors.inkDim)),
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
    ).animate().fadeIn(duration: 300.ms, delay: (i * 40).ms).moveY(begin: 10, end: 0);
  }
}
