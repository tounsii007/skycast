import 'package:flutter/material.dart';

import '../core/design/explore_more.dart';
import '../core/l10n/app_localizations.dart';
import '../core/theme/app_colors.dart';
import '../features/air_quality/presentation/air_quality_screen.dart';
import '../features/air_quality/presentation/pollen_screen.dart';
import '../features/analytics/presentation/analytics_screen.dart';
import '../features/aviation/presentation/aviation_screen.dart';
import '../features/climate/presentation/climate_screen.dart';
import '../features/cities/presentation/countries_screen.dart';
import '../features/compare/presentation/compare_screen.dart';
import '../features/flood/presentation/flood_screen.dart';
import '../features/history/presentation/history_screen.dart';
import '../features/longrange/presentation/longrange_screen.dart';
import '../features/outlook/presentation/outlook_screen.dart';
import '../features/pro/presentation/pro_screen.dart';
import '../features/severe/presentation/severe_screen.dart';
import '../features/weather/presentation/hourly_detail_screen.dart';

/// The pushed views, each with the glyph, the name and the colour it is reached by.
///
/// Until this file the mapping lived in the settings list and nowhere else, which is
/// why every view was a dead end: the only way from one to another was back, then
/// down a list in a different tab. The same three facts about a view were also
/// written twice — once in the settings list and once in the view's own header.
/// The order is the one the settings list was curated in, because that list is now
/// generated from this enum.
enum AppView {
  pro,
  aviation,
  compare,
  countries,
  outlook,
  longrange,
  analytics,
  hourly,
  history,
  climate,
  airQuality,
  pollen,
  severe,
  flood,
}

extension AppViewMeta on AppView {
  IconData get icon => switch (this) {
        AppView.airQuality => Icons.eco_rounded,
        AppView.pollen => Icons.local_florist_rounded,
        AppView.severe => Icons.warning_amber_rounded,
        AppView.flood => Icons.water_rounded,
        AppView.climate => Icons.eco_outlined,
        AppView.history => Icons.history_rounded,
        AppView.longrange => Icons.timeline_rounded,
        AppView.aviation => Icons.flight_rounded,
        AppView.pro => Icons.workspace_premium_rounded,
        AppView.analytics => Icons.bar_chart_rounded,
        AppView.outlook => Icons.calendar_month_rounded,
        AppView.compare => Icons.compare_arrows_rounded,
        AppView.countries => Icons.flag_rounded,
        AppView.hourly => Icons.table_rows_rounded,
      };

  /// The l10n key the view's own header uses, so a link and its destination can
  /// never disagree about the name.
  String get titleKey => switch (this) {
        AppView.airQuality => 'title.airQuality',
        AppView.pollen => 'sec.pollen',
        AppView.severe => 'title.severe',
        AppView.flood => 'common.floodRisk',
        AppView.climate => 'page.climateTitle',
        AppView.history => 'page.historyTitle',
        AppView.longrange => 'page.longrangeTitle',
        AppView.aviation => 'page.flightTitle',
        // 'Pro analytics', not the bare 'Pro' the view's own header used to carry:
        // a page titled with one adjective says nothing about what is on it.
        AppView.pro => 'center.pro',
        AppView.analytics => 'title.analytics',
        AppView.outlook => 'title.outlook',
        AppView.compare => 'title.compare',
        AppView.countries => 'title.countries',
        AppView.hourly => 'title.hourlyDetail',
      };

  /// Group colour — the same one the view's head tile carries.
  Color get tint => switch (this) {
        AppView.airQuality || AppView.pollen || AppView.climate => AppColors.success,
        AppView.severe || AppView.pro => AppColors.warning,
        AppView.flood || AppView.aviation || AppView.outlook => AppColors.accent,
        AppView.longrange || AppView.compare => AppColors.violet,
        AppView.history || AppView.analytics || AppView.hourly => AppColors.primary,
        AppView.countries => AppColors.violet,
      };

  Widget _build() => switch (this) {
        AppView.airQuality => const AirQualityScreen(),
        AppView.pollen => const PollenScreen(),
        AppView.severe => const SevereScreen(),
        AppView.flood => const FloodScreen(),
        AppView.climate => const ClimateScreen(),
        AppView.history => const HistoryScreen(),
        AppView.longrange => const LongrangeScreen(),
        AppView.aviation => const AviationScreen(),
        AppView.pro => const ProScreen(),
        AppView.analytics => const AnalyticsScreen(),
        AppView.outlook => const OutlookScreen(),
        AppView.compare => const CompareScreen(),
        AppView.countries => const CountriesScreen(),
        AppView.hourly => const HourlyDetailScreen(),
      };

  void open(BuildContext context) => Navigator.of(context)
      .push(MaterialPageRoute<void>(builder: (_) => _build()));
}

/// Where to go from a view, curated rather than "everything else".
///
/// Three or four neighbours: what answers the next question a reader of this view
/// actually has. A list of all thirteen would be a second settings tab.
const Map<AppView, List<AppView>> _neighbours = {
  AppView.airQuality: [AppView.pollen, AppView.severe, AppView.pro],
  AppView.pollen: [AppView.airQuality, AppView.climate, AppView.history],
  AppView.severe: [AppView.flood, AppView.hourly, AppView.pro],
  AppView.flood: [AppView.severe, AppView.history, AppView.climate],
  AppView.climate: [AppView.history, AppView.longrange, AppView.compare],
  AppView.history: [AppView.climate, AppView.analytics, AppView.longrange],
  AppView.longrange: [AppView.outlook, AppView.climate, AppView.analytics],
  AppView.aviation: [AppView.hourly, AppView.severe, AppView.pro],
  AppView.pro: [AppView.aviation, AppView.severe, AppView.analytics],
  AppView.analytics: [AppView.hourly, AppView.history, AppView.longrange],
  AppView.outlook: [AppView.countries, AppView.compare, AppView.longrange],
  AppView.compare: [AppView.countries, AppView.outlook, AppView.climate],
  AppView.countries: [AppView.compare, AppView.outlook, AppView.climate],
  AppView.hourly: [AppView.analytics, AppView.severe, AppView.aviation],
};

/// The links for the [ExploreMore] card at the foot of [from].
List<ExploreLink> relatedTo(BuildContext context, AppView from) {
  final l = context.l10n;
  return [
    for (final v in _neighbours[from] ?? const <AppView>[])
      ExploreLink(
        icon: v.icon,
        label: l.t(v.titleKey),
        tint: v.tint,
        onTap: () => v.open(context),
      ),
  ];
}

/// The heading of that card. `sec.centers` is the phrase the settings list already
/// uses for this same set of views, in all 34 languages.
String exploreMoreTitle(BuildContext context) => context.l10n.t('sec.centers');
