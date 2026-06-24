import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/l10n/app_localizations.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/flag.dart';
import '../../../core/utils/log.dart';
import '../../../core/utils/weather_codes.dart';
import '../../../core/widgets/error_retry.dart';
import '../../../core/widgets/glass_card.dart';
import '../../../core/widgets/sky_app_bar.dart';
import '../../../core/widgets/skeleton.dart';
import '../../../core/widgets/weather_background.dart';
import '../../weather/domain/entities/weather_entities.dart';
import '../../weather/presentation/providers/weather_providers.dart';
import '../data/world_cities.dart';
import '../domain/countries.dart';

/// Country list derived once from the bundled world-cities asset.
final countriesProvider = FutureProvider<List<CountrySummary>>((ref) async {
  final cities = await ref.watch(worldCitiesProvider.future);
  return buildCountries(cities);
});

/// Interactive country browser (web `/countries` parity): every country we know,
/// with its flag, representative city and city count — searchable and filterable
/// by continent. Tapping a country sets the live location to its largest city.
class CountriesScreen extends ConsumerStatefulWidget {
  const CountriesScreen({super.key});
  @override
  ConsumerState<CountriesScreen> createState() => _CountriesScreenState();
}

class _CountriesScreenState extends ConsumerState<CountriesScreen> {
  String _query = '';
  String _continent = 'all';
  final _searchCtrl = TextEditingController();

  @override
  void dispose() {
    _searchCtrl.dispose();
    super.dispose();
  }

  void _open(CountrySummary c) {
    HapticFeedback.selectionClick();
    final cap = c.capital;
    ref.read(selectedPlaceProvider.notifier).select(GeoPlace(
          id: 0,
          name: cap.name,
          latitude: cap.lat,
          longitude: cap.lon,
          country: c.name,
          countryCode: c.cc,
          timezone: 'auto',
          population: cap.pop,
        ));
    ScaffoldMessenger.of(context)
      ..clearSnackBars()
      ..showSnackBar(SnackBar(
        content: Text('${flagEmoji(c.cc)}  ${cap.name}, ${c.name}'),
        behavior: SnackBarBehavior.floating,
        duration: const Duration(seconds: 2),
      ));
    Navigator.of(context).popUntil((r) => r.isFirst);
  }

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final async = ref.watch(countriesProvider);

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: SkyAppBar(l.t('title.countries')),
      body: WeatherBackground(
        kind: WeatherKind.clear,
        isDay: true,
        child: async.when(
          loading: () => const SkeletonList(),
          error: (e, st) {
            logError('countries', e, st);
            return ErrorRetry(onRetry: () => ref.invalidate(countriesProvider));
          },
          data: (all) {
            final list = filterCountries(all, _query, _continent);
            return Column(children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 8, 16, 0),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(l.t('sub.countries'), style: TextStyle(fontSize: 13, color: AppColors.inkDim)),
                  const SizedBox(height: 12),
                  _searchField(l),
                  const SizedBox(height: 10),
                  _continentRow(l),
                ]),
              ),
              const SizedBox(height: 6),
              Expanded(
                child: list.isEmpty
                    ? ErrorRetry(message: l.t('exp.noResults'), icon: Icons.travel_explore_rounded)
                    : GridView.builder(
                        padding: const EdgeInsets.fromLTRB(16, 6, 16, 32),
                        gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(
                          maxCrossAxisExtent: 220,
                          mainAxisSpacing: 12,
                          crossAxisSpacing: 12,
                          childAspectRatio: 2.5,
                        ),
                        itemCount: list.length,
                        itemBuilder: (_, i) => _CountryCard(country: list[i], l: l, onTap: () => _open(list[i])),
                      ),
              ),
            ]);
          },
        ),
      ),
    );
  }

  Widget _searchField(AppLocalizations l) => TextField(
        controller: _searchCtrl,
        onChanged: (v) => setState(() => _query = v),
        textInputAction: TextInputAction.search,
        style: TextStyle(color: AppColors.ink, fontSize: 14),
        decoration: InputDecoration(
          hintText: l.t('countries.search'),
          hintStyle: TextStyle(color: AppColors.inkDim, fontSize: 14),
          prefixIcon: Icon(Icons.search_rounded, color: AppColors.inkDim, size: 20),
          suffixIcon: _query.isEmpty
              ? null
              : IconButton(
                  icon: Icon(Icons.close_rounded, color: AppColors.inkDim, size: 18),
                  onPressed: () => setState(() {
                    _query = '';
                    _searchCtrl.clear();
                  }),
                ),
          isDense: true,
          filled: true,
          fillColor: AppColors.surface.withValues(alpha: 0.6),
          contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 11),
          enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: BorderSide(color: AppColors.border)),
          focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: BorderSide(color: AppColors.primary)),
        ),
      );

  Widget _continentRow(AppLocalizations l) => SizedBox(
        height: 36,
        child: ListView.separated(
          scrollDirection: Axis.horizontal,
          itemCount: continentCodes.length,
          separatorBuilder: (_, _) => const SizedBox(width: 8),
          itemBuilder: (_, i) {
            final code = continentCodes[i];
            final selected = _continent == code;
            return ChoiceChip(
              label: Text(l.t(continentKey(code))),
              selected: selected,
              onSelected: (_) => setState(() => _continent = code),
              showCheckmark: false,
              labelStyle: TextStyle(
                fontSize: 12.5,
                fontWeight: FontWeight.w600,
                color: selected ? AppColors.primary : AppColors.inkDim,
              ),
              backgroundColor: AppColors.surface.withValues(alpha: 0.5),
              selectedColor: AppColors.primary.withValues(alpha: 0.18),
              side: BorderSide(color: selected ? AppColors.primary.withValues(alpha: 0.5) : AppColors.border),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(99)),
              visualDensity: VisualDensity.compact,
            );
          },
        ),
      );
}

class _CountryCard extends StatelessWidget {
  final CountrySummary country;
  final AppLocalizations l;
  final VoidCallback onTap;
  const _CountryCard({required this.country, required this.l, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return GlassCard(
      padding: EdgeInsets.zero,
      onTap: onTap,
      semanticLabel: country.name,
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
        child: Row(children: [
          Text(flagEmoji(country.cc), style: const TextStyle(fontSize: 30)),
          const SizedBox(width: 11),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisAlignment: MainAxisAlignment.center, children: [
              Text(country.name, maxLines: 1, overflow: TextOverflow.ellipsis,
                  style: TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: AppColors.ink)),
              const SizedBox(height: 2),
              Text('${country.capital.name} · ${country.cityCount} ${l.t('countries.cities')}',
                  maxLines: 1, overflow: TextOverflow.ellipsis,
                  style: TextStyle(fontSize: 11.5, color: AppColors.inkDim)),
            ]),
          ),
        ]),
      ),
    );
  }
}
