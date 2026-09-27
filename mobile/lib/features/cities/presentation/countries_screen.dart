import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/l10n/app_localizations.dart';
import '../../../core/providers/app_providers.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/flag.dart';
import '../../../core/utils/log.dart';
import '../../../core/utils/units.dart';
import '../../../core/utils/weather_codes.dart';
import '../../../core/widgets/error_retry.dart';
import '../../../core/widgets/glass_card.dart';
import '../../../core/widgets/sky_app_bar.dart';
import '../../../core/widgets/skeleton.dart';
import '../../../core/widgets/weather_background.dart';
import '../../../core/design/view_scaffold.dart';
import '../../outlook/presentation/outlook_screen.dart';
import '../../weather/domain/entities/weather_entities.dart';
import '../../weather/presentation/providers/weather_providers.dart';
import '../data/world_cities.dart';
import '../domain/countries.dart';

/// Country list derived once from the bundled world-cities asset.
final countriesProvider = FutureProvider<List<CountrySummary>>((ref) async {
  final cities = await ref.watch(worldCitiesProvider.future);
  return buildCountries(cities);
});

/// Live current temperature for each country's representative city, keyed by cc.
/// Fetched in batched (≤50-coord) requests — one shot, then session-cached — and
/// degrades gracefully: a chunk that fails (e.g. a rate-limit 429) just leaves
/// those countries without a temperature instead of erroring the whole view.
final countryBriefsProvider = FutureProvider<Map<String, CurrentBrief>>((ref) async {
  final countries = await ref.watch(countriesProvider.future);
  final repo = ref.read(weatherRepositoryProvider);
  final out = <String, CurrentBrief>{};
  const chunk = 50;
  for (var i = 0; i < countries.length; i += chunk) {
    final part = countries.sublist(i, math.min(i + chunk, countries.length));
    try {
      final briefs = await repo.getCurrentBriefs(part.map((c) => [c.capital.lat, c.capital.lon]).toList());
      for (var j = 0; j < part.length; j++) {
        final b = j < briefs.length ? briefs[j] : null;
        if (b != null) out[part[j].cc] = b;
      }
    } catch (_) {
      // graceful — skip this chunk's temperatures
    }
  }
  return out;
});

/// Interactive country browser (web `/countries` parity): every country we know,
/// with its flag, representative city and city count — searchable and filterable
/// by continent. Tapping a country sets the live location to its largest city.
class CountriesScreen extends ConsumerStatefulWidget {
  const CountriesScreen({super.key});
  @override
  ConsumerState<CountriesScreen> createState() => _CountriesScreenState();
}

enum _Sort { population, name, temp }

class _CountriesScreenState extends ConsumerState<CountriesScreen> {
  String _query = '';
  String _continent = 'all';
  _Sort _sort = _Sort.population;
  final _searchCtrl = TextEditingController();

  String _sortLabel(AppLocalizations l, _Sort s) => switch (s) {
        _Sort.population => l.t('sort.population'),
        _Sort.name => l.t('sort.name'),
        _Sort.temp => l.t('sec.temperature'),
      };

  @override
  void dispose() {
    _searchCtrl.dispose();
    super.dispose();
  }

  /// Sets the live location to [city] (in country [c]) and returns to the root.
  void _selectCity(City city, CountrySummary c) {
    HapticFeedback.selectionClick();
    ref.read(selectedPlaceProvider.notifier).select(GeoPlace(
          id: 0,
          name: city.name,
          latitude: city.lat,
          longitude: city.lon,
          country: c.name,
          countryCode: c.cc,
          timezone: 'auto',
          population: city.pop,
        ));
    ScaffoldMessenger.of(context)
      ..clearSnackBars()
      ..showSnackBar(SnackBar(
        content: Text('${flagEmoji(c.cc)}  ${city.name}, ${c.name}'),
        behavior: SnackBarBehavior.floating,
        duration: const Duration(seconds: 2),
      ));
    Navigator.of(context).popUntil((r) => r.isFirst);
  }

  void _showSheet(CountrySummary c, CurrentBrief? brief, UnitSystem units) {
    showModalBottomSheet<void>(
      context: context,
      backgroundColor: Colors.transparent,
      isScrollControlled: true,
      builder: (_) => _CountrySheet(
        country: c,
        brief: brief,
        units: units,
        onSelectCity: (city) {
          Navigator.of(context).pop();
          _selectCity(city, c);
        },
        onOutlook: () {
          Navigator.of(context).pop();
          // Set location to the capital so Outlook opens on this country.
          ref.read(selectedPlaceProvider.notifier).select(GeoPlace(
                id: 0, name: c.capital.name, latitude: c.capital.lat, longitude: c.capital.lon,
                country: c.name, countryCode: c.cc, timezone: 'auto', population: c.capital.pop,
              ));
          Navigator.of(context).push(MaterialPageRoute(builder: (_) => const OutlookScreen()));
        },
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final async = ref.watch(countriesProvider);

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: const SkyAppBar(),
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
            final filtered = filterCountries(all, _query, _continent);
            final briefs = ref.watch(countryBriefsProvider).asData?.value ?? const <String, CurrentBrief>{};
            final units = ref.watch(unitsProvider);
            final list = [...filtered];
            switch (_sort) {
              case _Sort.population:
                break; // already population-desc from buildCountries
              case _Sort.name:
                list.sort((a, b) => a.name.compareTo(b.name));
              case _Sort.temp:
                list.sort((a, b) => (briefs[b.cc]?.temperature ?? double.negativeInfinity)
                    .compareTo(briefs[a.cc]?.temperature ?? double.negativeInfinity));
            }
            return Column(children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 8, 16, 0),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  ViewHeader(
                    icon: Icons.flag_rounded,
                    title: l.t('title.countries'),
                    description: l.t('sub.countries'),
                  ),
                  const SizedBox(height: 16),
                  _searchField(l),
                  const SizedBox(height: 10),
                  _continentRow(l),
                  const SizedBox(height: 10),
                  Row(children: [
                    Text('${list.length}', style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w700, color: AppColors.inkSoft)),
                    const SizedBox(width: 4),
                    Text(l.t('title.countries').toLowerCase(), style: TextStyle(fontSize: 12.5, color: AppColors.inkDim)),
                    const Spacer(),
                    _sortButton(l),
                  ]),
                ]),
              ),
              const SizedBox(height: 4),
              Expanded(
                child: RefreshIndicator(
                  color: AppColors.primary,
                  backgroundColor: AppColors.surface,
                  onRefresh: () async {
                    ref.invalidate(countryBriefsProvider);
                    await ref.read(countryBriefsProvider.future);
                  },
                  child: list.isEmpty
                      ? ListView(children: [
                          const SizedBox(height: 80),
                          ErrorRetry(message: l.t('exp.noResults'), icon: Icons.travel_explore_rounded),
                        ])
                      : GridView.builder(
                          padding: const EdgeInsets.fromLTRB(16, 6, 16, 32),
                          gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(
                            maxCrossAxisExtent: 220,
                            mainAxisSpacing: 12,
                            crossAxisSpacing: 12,
                            childAspectRatio: 2.5,
                          ),
                          itemCount: list.length,
                          itemBuilder: (_, i) => _CountryCard(
                            country: list[i],
                            brief: briefs[list[i].cc],
                            units: units,
                            l: l,
                            onTap: () => _showSheet(list[i], briefs[list[i].cc], units),
                          ),
                        ),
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

  Widget _sortButton(AppLocalizations l) => PopupMenuButton<_Sort>(
        initialValue: _sort,
        onSelected: (s) => setState(() => _sort = s),
        tooltip: l.t('sort.population'),
        color: AppColors.surfaceHi,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
        itemBuilder: (_) => [
          for (final s in _Sort.values)
            PopupMenuItem(
              value: s,
              child: Row(children: [
                Icon(s == _sort ? Icons.check_rounded : Icons.sort_rounded,
                    size: 16, color: s == _sort ? AppColors.primary : AppColors.inkDim),
                const SizedBox(width: 8),
                Text(_sortLabel(l, s), style: TextStyle(color: AppColors.ink, fontSize: 13)),
              ]),
            ),
        ],
        child: Row(mainAxisSize: MainAxisSize.min, children: [
          Icon(Icons.sort_rounded, size: 16, color: AppColors.primary),
          const SizedBox(width: 5),
          Text(_sortLabel(l, _sort), style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w600, color: AppColors.primary)),
          Icon(Icons.arrow_drop_down_rounded, size: 18, color: AppColors.primary),
        ]),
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
  final CurrentBrief? brief;
  final UnitSystem units;
  final AppLocalizations l;
  final VoidCallback onTap;
  const _CountryCard({required this.country, required this.brief, required this.units, required this.l, required this.onTap});

  @override
  Widget build(BuildContext context) {
    final b = brief;
    return GlassCard(
      padding: EdgeInsets.zero,
      onTap: onTap,
      semanticLabel: b == null ? country.name : '${country.name}, ${fmtTemp(b.temperature, units)}',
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
          if (b != null) ...[
            const SizedBox(width: 8),
            _TempChip(b: b, units: units),
          ],
        ]),
      ),
    );
  }
}

/// Live current-temperature pill, tinted by the temperature ramp.
class _TempChip extends StatelessWidget {
  final CurrentBrief b;
  final UnitSystem units;
  const _TempChip({required this.b, required this.units});
  @override
  Widget build(BuildContext context) {
    final c = tempColor(b.temperature);
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 5),
      decoration: BoxDecoration(
        color: c.withValues(alpha: 0.16),
        borderRadius: BorderRadius.circular(99),
        border: Border.all(color: c.withValues(alpha: 0.4)),
      ),
      child: Text(fmtTemp(b.temperature, units),
          style: TextStyle(fontSize: 13, fontWeight: FontWeight.w800, color: c)),
    );
  }
}

/// Country detail sheet: capital live weather + the country's biggest cities as
/// tappable chips (each sets the live location) + an "Outlook" shortcut.
class _CountrySheet extends ConsumerWidget {
  final CountrySummary country;
  final CurrentBrief? brief;
  final UnitSystem units;
  final void Function(City) onSelectCity;
  final VoidCallback onOutlook;
  const _CountrySheet({required this.country, required this.brief, required this.units, required this.onSelectCity, required this.onOutlook});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l10n;
    final lang = Localizations.localeOf(context).languageCode;
    final b = brief;
    final cities = [
      for (final c in (ref.watch(worldCitiesProvider).asData?.value ?? const <City>[]))
        if (c.cc == country.cc) c,
    ]..sort((x, y) => y.pop.compareTo(x.pop));
    final top = cities.take(12).toList();

    return Container(
      decoration: BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [
            AppColors.isLight ? Colors.white : AppColors.surfaceHi,
            AppColors.surface,
          ],
        ),
        borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
        border: Border.all(color: AppColors.borderStrong),
      ),
      child: SafeArea(
        top: false,
        child: Padding(
          padding: const EdgeInsets.fromLTRB(18, 10, 18, 18),
          child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
            Center(child: Container(width: 40, height: 4, margin: const EdgeInsets.only(bottom: 14), decoration: BoxDecoration(color: AppColors.border, borderRadius: BorderRadius.circular(99)))),
            Row(children: [
              Text(flagEmoji(country.cc), style: const TextStyle(fontSize: 38)),
              const SizedBox(width: 12),
              Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(country.name, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: AppColors.ink)),
                Text('${country.capital.name} · ${country.cityCount} ${l.t('countries.cities')}', maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 12.5, color: AppColors.inkDim)),
              ])),
              if (b != null) _TempChip(b: b, units: units),
            ]),
            if (b != null) ...[
              const SizedBox(height: 12),
              Row(children: [
                Icon(weatherIconData(b.weatherCode, isDay: b.isDay), size: 20, color: AppColors.inkSoft),
                const SizedBox(width: 8),
                Expanded(child: Text(localizedCondition(weatherKind(b.weatherCode), lang), style: TextStyle(fontSize: 13, color: AppColors.inkSoft))),
                Icon(Icons.arrow_upward_rounded, size: 14, color: AppColors.hot),
                Text(fmtTemp(b.tempMax, units), style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.hot)),
                const SizedBox(width: 10),
                Icon(Icons.arrow_downward_rounded, size: 14, color: AppColors.cold),
                Text(fmtTemp(b.tempMin, units), style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.cold)),
              ]),
            ],
            const SizedBox(height: 14),
            Divider(color: AppColors.border, height: 1),
            const SizedBox(height: 14),
            if (top.isNotEmpty)
              Wrap(
                spacing: 8, runSpacing: 8,
                children: [for (final c in top) _cityChip(c)],
              ),
            const SizedBox(height: 16),
            SizedBox(
              width: double.infinity,
              child: FilledButton.icon(
                onPressed: onOutlook,
                icon: const Icon(Icons.calendar_month_rounded, size: 18),
                label: Text(l.t('center.outlook')),
                style: FilledButton.styleFrom(
                  backgroundColor: AppColors.primary.withValues(alpha: 0.18),
                  foregroundColor: AppColors.primary,
                  padding: const EdgeInsets.symmetric(vertical: 13),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                ),
              ),
            ),
          ]),
        ),
      ),
    );
  }

  Widget _cityChip(City c) => Material(
        color: Colors.transparent,
        child: InkWell(
          borderRadius: BorderRadius.circular(10),
          onTap: () => onSelectCity(c),
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 11, vertical: 8),
            decoration: BoxDecoration(
              color: AppColors.surfaceHi.withValues(alpha: 0.6),
              borderRadius: BorderRadius.circular(10),
              border: Border.all(color: AppColors.border),
            ),
            child: Text(c.name, style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w600, color: AppColors.ink)),
          ),
        ),
      );
}
