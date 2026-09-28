import 'dart:async';
import '../../../../core/network/upstream.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:geolocator/geolocator.dart';
import '../../../../core/l10n/app_localizations.dart';
import '../../../../core/providers/app_providers.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/utils/flag.dart';
import '../../../../core/widgets/glass_card.dart';
import '../../../../core/design/notice.dart';
import '../../domain/entities/weather_entities.dart';
import '../providers/weather_providers.dart';

/// Opens the city search sheet. By default selecting a place sets the global
/// [selectedPlaceProvider]; pass [onPicked] to instead receive the chosen place
/// (e.g. the Compare view picking a second city) without changing the app's place.
Future<void> showCitySearch(BuildContext context, {void Function(GeoPlace)? onPicked}) {
  return showModalBottomSheet(
    context: context,
    isScrollControlled: true,
    backgroundColor: Colors.transparent,
    builder: (_) => _CitySearchSheet(onPicked: onPicked),
  );
}

class _CitySearchSheet extends ConsumerStatefulWidget {
  final void Function(GeoPlace)? onPicked;
  const _CitySearchSheet({this.onPicked});
  @override
  ConsumerState<_CitySearchSheet> createState() => _CitySearchSheetState();
}

class _CitySearchSheetState extends ConsumerState<_CitySearchSheet> {
  final _controller = TextEditingController();
  Timer? _debounce;
  List<GeoPlace> _results = [];
  bool _loading = false;
  /// The last geocode threw. Kept apart from an empty result so the sheet can say
  /// which of the two happened.
  bool _failed = false;
  bool _locating = false;

  @override
  void dispose() {
    _debounce?.cancel();
    _controller.dispose();
    super.dispose();
  }

  void _onChanged(String q) {
    _debounce?.cancel();
    if (q.trim().length < 2) {
      setState(() {
        _results = [];
        _loading = false;
        _failed = false;
      });
      return;
    }
    setState(() => _loading = true);
    final lang = Localizations.localeOf(context).languageCode;
    _debounce = Timer(const Duration(milliseconds: 280), () async {
      try {
        final r = await ref.read(weatherRepositoryProvider).geocode(q, language: lang);
        if (mounted) setState(() { _results = r; _failed = false; });
      } catch (_) {
        // Swallowing this made a dead network look exactly like "no such place":
        // the list simply stayed empty and said nothing either way.
        if (mounted) setState(() { _results = const []; _failed = true; });
      } finally {
        if (mounted) setState(() => _loading = false);
      }
    });
  }

  void _select(GeoPlace p) {
    if (widget.onPicked != null) {
      widget.onPicked!(p);
    } else {
      ref.read(selectedPlaceProvider.notifier).select(p);
    }
    Navigator.of(context).pop();
  }

  Future<void> _useLocation() async {
    setState(() => _locating = true);
    final lang = Localizations.localeOf(context).languageCode;
    try {
      var perm = await Geolocator.checkPermission();
      if (perm == LocationPermission.denied) perm = await Geolocator.requestPermission();
      if (perm == LocationPermission.denied || perm == LocationPermission.deniedForever) {
        setState(() => _locating = false);
        return;
      }
      final pos = await Geolocator.getCurrentPosition(
        locationSettings: const LocationSettings(accuracy: LocationAccuracy.medium),
      );
      String name = 'Current location';
      String country = '';
      String cc = '';
      try {
        final j = await ref.read(dioClientProvider).getJson(
          Upstream.revgeo,
          query: {'latitude': pos.latitude, 'longitude': pos.longitude, 'localityLanguage': lang},
        ) as Map<String, dynamic>;
        name = (j['city'] ?? j['locality'] ?? j['principalSubdivision'] ?? name) as String;
        country = (j['countryName'] ?? '') as String;
        cc = (j['countryCode'] ?? '') as String;
      } catch (_) {}
      _select(GeoPlace(
        id: (pos.latitude * 1000 + pos.longitude).round(),
        name: name,
        latitude: pos.latitude,
        longitude: pos.longitude,
        country: country,
        countryCode: cc,
        timezone: 'auto',
      ));
    } catch (_) {
      if (mounted) setState(() => _locating = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final recents = ref.watch(recentsProvider);
    final favorites = ref.watch(favoritesProvider);
    final favNotifier = ref.read(favoritesProvider.notifier);
    final searching = _controller.text.trim().isNotEmpty;
    final list = searching
        ? _results
        : [...favorites, ...recents.where((r) => !favNotifier.isFavorite(r))];
    final bottom = MediaQuery.of(context).viewInsets.bottom;

    return Padding(
      padding: EdgeInsets.only(bottom: bottom),
      child: GlassCard(
        strong: true,
        radius: 28,
        padding: const EdgeInsets.fromLTRB(16, 14, 16, 20),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(width: 40, height: 4, decoration: BoxDecoration(color: AppColors.border, borderRadius: BorderRadius.circular(2))),
            const SizedBox(height: 14),
            TextField(
              controller: _controller,
              autofocus: true,
              onChanged: _onChanged,
              style: TextStyle(color: AppColors.ink),
              decoration: InputDecoration(
                hintText: context.l10n.t('lbl.searchHint'),
                hintStyle: TextStyle(color: AppColors.inkDim),
                prefixIcon: Icon(Icons.search_rounded, color: AppColors.inkDim),
                suffixIcon: _loading
                    ? const Padding(padding: EdgeInsets.all(14), child: SizedBox(width: 16, height: 16, child: CircularProgressIndicator(strokeWidth: 2)))
                    : (_controller.text.isEmpty
                        ? null
                        : IconButton(
                            icon: Icon(Icons.close_rounded, color: AppColors.inkDim, size: 18),
                            tooltip: MaterialLocalizations.of(context).deleteButtonTooltip,
                            onPressed: () {
                              _controller.clear();
                              _onChanged('');
                            },
                          )),
                filled: true,
                fillColor: AppColors.surface,
                border: OutlineInputBorder(borderRadius: BorderRadius.circular(16), borderSide: BorderSide.none),
              ),
            ),
            const SizedBox(height: 8),
            ListTile(
              onTap: _useLocation,
              contentPadding: EdgeInsets.zero,
              leading: Container(
                width: 38,
                height: 38,
                decoration: BoxDecoration(color: AppColors.primary.withValues(alpha: 0.15), borderRadius: BorderRadius.circular(12)),
                child: _locating
                    ? const Padding(padding: EdgeInsets.all(10), child: CircularProgressIndicator(strokeWidth: 2))
                    : Icon(Icons.my_location_rounded, size: 18, color: AppColors.primary),
              ),
              title: Text(context.l10n.t('lbl.useMyLocation'), style: TextStyle(fontSize: 14, fontWeight: FontWeight.w500, color: AppColors.ink)),
            ),
            if (list.isEmpty && !_loading)
              // The one list in the app that had neither state: on first run with no
              // saved places, on a search with no hit, and on a failed request it
              // showed a blank strip and left the reader to guess which.
              Padding(
                padding: const EdgeInsets.symmetric(vertical: 24),
                child: Notice(
                  _failed
                      ? context.l10n.t('lbl.checkConnection')
                      : searching
                          ? context.l10n.t('exp.noResults')
                          : context.l10n.t('lbl.searchHint'),
                  tone: _failed ? NoticeTone.warn : NoticeTone.info,
                  icon: _failed ? Icons.cloud_off_rounded : Icons.search_rounded,
                ),
              )
            else
            ConstrainedBox(
              constraints: BoxConstraints(maxHeight: MediaQuery.of(context).size.height * 0.42),
              child: ListView.builder(
                shrinkWrap: true,
                itemCount: list.length,
                itemBuilder: (_, i) {
                  final p = list[i];
                  return ListTile(
                    onTap: () => _select(p),
                    contentPadding: EdgeInsets.zero,
                    leading: Text(flagEmoji(p.countryCode), style: const TextStyle(fontSize: 22)),
                    title: Text(p.name, style: TextStyle(fontSize: 14.5, fontWeight: FontWeight.w500, color: AppColors.ink)),
                    subtitle: Text(p.subtitle, style: TextStyle(fontSize: 12, color: AppColors.inkDim)),
                    trailing: IconButton(
                      visualDensity: VisualDensity.compact,
                      icon: Icon(
                        favNotifier.isFavorite(p) ? Icons.star_rounded : Icons.star_outline_rounded,
                        size: 20,
                        color: favNotifier.isFavorite(p) ? AppColors.warning : AppColors.inkDim,
                      ),
                      onPressed: () {
                        HapticFeedback.selectionClick();
                        favNotifier.toggle(p);
                      },
                    ),
                  );
                },
              ),
            ),
          ],
        ),
      ),
    );
  }
}
