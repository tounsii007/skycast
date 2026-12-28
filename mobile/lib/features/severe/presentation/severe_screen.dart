import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/l10n/app_localizations.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/compass.dart';
import '../../../core/utils/weather_codes.dart';
import '../../../core/widgets/charts.dart';
import '../../../core/widgets/error_retry.dart';
import '../../../core/widgets/glass_card.dart';
import '../../../core/design/glyph.dart';
import '../../../core/design/icon_tile.dart';
import '../../../core/design/section_heading.dart';
import '../../../core/design/notice.dart';
import '../../../core/design/view_scaffold.dart';
import '../../../core/design/explore_more.dart';
import '../../../core/design/pill.dart';
import '../../../core/widgets/skeleton.dart';
import '../../../shell/view_links.dart';
import '../../home/presentation/widgets/nowcast_card.dart';
import '../../weather/domain/entities/weather_entities.dart';
import '../../weather/presentation/providers/weather_providers.dart';
import '../domain/alerts.dart';
import '../domain/hazards.dart';
import '../domain/official_warning.dart';
import '../../../core/network/warnings_api.dart';
import '../../../core/l10n/product_states.dart';

class SevereScreen extends ConsumerWidget {
  const SevereScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l10n;
    final async = ref.watch(forecastProvider);
    final forecast = async.asData?.value;
    final air = ref.watch(airQualityProvider).asData?.value;
    final alerts = forecast == null ? <WeatherAlert>[] : deriveAlerts(forecast, air);
    final official = ref.watch(officialWarningsProvider).asData?.value ?? const <OfficialWarning>[];
    final warningState = ref.watch(officialWarningsResultProvider);
    final warningStatus = warningState.asData?.value.status;

    return ViewScaffold(
      icon: Icons.warning_amber_rounded,
      title: l.t('title.severe'),
      description: l.t('sub.severe'),
      tint: AppColors.warning,
      backgroundKind: forecast != null ? weatherKind(forecast.current.weatherCode) : WeatherKind.clear,
      backgroundIsDay: forecast?.current.isDay ?? true,
      onRefresh: () async {
        ref.invalidate(forecastProvider);
        ref.invalidate(airQualityProvider);
        ref.invalidate(officialWarningsResultProvider);
        await ref.read(forecastProvider.future);
      },
      note: forecast == null ? null : FreshnessNote(l.t('severe.source')),
      footer: ExploreMore(
        title: exploreMoreTitle(context),
        links: relatedTo(context, AppView.severe),
      ),
      children: [
          if (warningStatus != WarningStatus.ok) ...[
            Text(productState(l.code, warningState.isLoading ? 'loadingWarnings' : switch (warningStatus) {
              WarningStatus.partial => 'warningsPartial',
              WarningStatus.unsupported => 'warningsUnsupported',
              _ => 'warningsUnavailable',
            })),
            if (!warningState.isLoading && warningStatus != WarningStatus.unsupported)
              TextButton(onPressed: () => ref.invalidate(officialWarningsResultProvider), child: Text(productState(l.code, 'retry'))),
            const SizedBox(height: 16),
          ],
          if (official.isNotEmpty) ...[
            SectionHeading(l.t('sec.officialWarnings'), top: 0),
            ...official.asMap().entries.map((e) => _officialCard(l, e.value, e.key)),
            const SizedBox(height: 22),
          ],
          // A failed forecast used to spin here for ever: the screen read only the data
          // case, so an error and a still-loading load looked identical — and this is
          // the screen a user opens BECAUSE they expect bad weather.
          if (async.hasError)
            ErrorRetry(
              subtitle: l.t('lbl.checkConnection'),
              onRetry: () => ref.invalidate(forecastProvider),
            )
          else if (forecast == null)
            const SkeletonBlocks()
          else ...[
            // Radar precip nowcast (next 2 h) — the immediate "is it about to rain" signal.
            if (forecast.nowcast.isNotEmpty) ...[
              NowcastCard(forecast: forecast, units: ref.watch(unitsProvider)),
              const SizedBox(height: 16),
            ],
            // 24h hazard outlook — six risk gauges derived from the forecast.
            _hazardMatrix(l, forecast),
            const SizedBox(height: 16),
            _stormMotion(l, forecast),
            const SizedBox(height: 16),
            _disclaimer(l),
            const SizedBox(height: 16),
            if (alerts.isEmpty && official.isEmpty && warningStatus == WarningStatus.ok)
              _allClear(l)
            else if (alerts.isNotEmpty) ...[
              SectionHeading(l.t('sec.activeAlerts'), top: 0),
              ...alerts.asMap().entries.map((e) => _alertCard(l, e.value, e.key)),
            ],
          ],
          const SizedBox(height: 22),
          SectionHeading(l.t('sec.safety'), top: 0),
          ...['safe.1', 'safe.2', 'safe.3'].map((k) => _safetyTip(l.t(k))),
        ],
    );
  }

  /// Steering-wind (storm-motion) readout: the direction weather is being carried,
  /// with a rotated arrow. Mirrors the web SevereView StormMotion (simplified — uses the
  /// surface wind as the steering proxy).
  Widget _stormMotion(AppLocalizations l, Forecast forecast) {
    final c = forecast.current;
    final calm = c.windSpeed < 3;
    // Was a second, English-only eight-point table. Taking the coarse token from the
    // one rose is also what keeps the two from ever disagreeing.
    final card = compassLtr(compassCardinal(c.windDirection, l.code), l.code);
    return GlassCard(
      child: Row(children: [
        Icon(Icons.navigation_rounded, size: 22, color: AppColors.primary),
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(l.t('sec.stormMotion'),
                  style: TextStyle(fontSize: 12.5, color: AppColors.inkDim)),
              const SizedBox(height: 2),
              Text(
                calm ? l.t('storm.calm') : '$card · ${c.windSpeed.round()} km/h',
                style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700, color: AppColors.ink),
              ),
            ],
          ),
        ),
        if (!calm)
          Transform.rotate(
            // wind_direction is where wind comes FROM; motion points the opposite way.
            angle: ((c.windDirection + 180) % 360) * 3.14159265 / 180,
            child: Icon(Icons.arrow_upward_rounded, size: 26, color: AppColors.primary),
          ),
      ]),
    );
  }

  Widget _hazardMatrix(AppLocalizations l, Forecast forecast) {
    final hazards = computeHazards(forecast);
    Color bandColor(int band) =>
        band == 2 ? AppColors.danger : (band == 1 ? AppColors.warning : AppColors.success);
    return GlassCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          CardHeading(l.t('sec.hazards')),
          const SizedBox(height: 12),
          Builder(builder: (context) {
            final sev = hourlySeverity(forecast);
            if (sev.length < 3) return const SizedBox.shrink();
            return Padding(
              padding: const EdgeInsets.only(bottom: 14),
              child: HeatStrip(
                values: sev,
                colorFor: (v) => v >= 66
                    ? AppColors.danger
                    : (v >= 33 ? AppColors.warning : AppColors.success),
                formatValue: (v) => '${v.round()}',
                tickEvery: 6,
                tickLabel: (i) => '+${i}h',
                height: 26,
              ),
            );
          }),
          LayoutBuilder(builder: (context, c) {
            const cols = 3;
            const gap = 10.0;
            final w = (c.maxWidth - gap * (cols - 1)) / cols;
            return Wrap(
              spacing: gap,
              runSpacing: gap,
              children: [
                for (final h in hazards)
                  SizedBox(
                    width: w,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(l.t(h.key), style: TextStyle(fontSize: 11.5, color: AppColors.inkDim)),
                        const SizedBox(height: 5),
                        Text('${h.risk}',
                            style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: bandColor(h.band))),
                        const SizedBox(height: 5),
                        ClipRRect(
                          borderRadius: BorderRadius.circular(4),
                          child: LinearProgressIndicator(
                            value: h.risk / 100,
                            minHeight: 5,
                            backgroundColor: AppColors.border,
                            valueColor: AlwaysStoppedAnimation(bandColor(h.band)),
                          ),
                        ),
                      ],
                    ),
                  ),
              ],
            );
          }),
        ],
      ),
    );
  }

  Widget _disclaimer(AppLocalizations l) =>
      Notice(l.t('severe.disclaimer'), tone: NoticeTone.warn);

  Widget _allClear(AppLocalizations l) => GlassCard(
        strong: true,
        child: Column(children: [
          IconTile(Icons.verified_user_rounded, tint: AppColors.success, size: IconTileSize.xl),
          const SizedBox(height: 14),
          Text(l.t('lbl.allClear'), style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: AppColors.ink)),
          const SizedBox(height: 4),
          Text(l.t('lbl.noAlerts'), textAlign: TextAlign.center, style: TextStyle(fontSize: 13, color: AppColors.inkDim)),
        ]),
      );

  Widget _alertCard(AppLocalizations l, WeatherAlert a, int i) {
    final color = severityColor(a.severity);
    final detail = a.value == null ? l.t(a.detailKey) : l.t(a.detailKey).replaceAll('{v}', '${a.value}');
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: GlassCard(
        borderColor: color.withValues(alpha: 0.5),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Row(children: [
            GlyphTile(a.icon, size: IconTileSize.md, tint: color),
            const SizedBox(width: 10),
            Expanded(child: Text(l.t(a.titleKey), style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: color))),
            // Non-flexible beside an Expanded title, and the sev.* values are
            // CAPITALS — the widest type in the app. It took up to 36 % of the row.
            Flexible(
              child: Pill('${l.t('lbl.estimated')} · ${l.t('sev.${a.severity.name}')}', tint: color),
            ),
          ]),
          const SizedBox(height: 8),
          Text(detail, style: TextStyle(fontSize: 13, height: 1.45, color: AppColors.inkSoft)),
        ]),
      ),
    ).animate().fadeIn(duration: 300.ms, delay: (i * 60).ms).slideY(begin: 0.1, end: 0);
  }

  /// An OFFICIAL warning card — badged with the issuing authority (e.g. "DWD",
  /// "NWS") rather than the "estimated" label the derived cards carry.
  Widget _officialCard(AppLocalizations l, OfficialWarning w, int i) {
    final color = severityColor(w.severity);
    final badge = w.source.isEmpty
        ? l.t('sev.${w.severity.name}')
        : '${w.source} · ${l.t('sev.${w.severity.name}')}';
    final body = w.detail.isNotEmpty ? w.detail : w.area;
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: GlassCard(
        borderColor: color.withValues(alpha: 0.6),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Row(children: [
            GlyphTile(w.icon, size: IconTileSize.md, tint: color),
            const SizedBox(width: 10),
            Expanded(child: Text(w.title, style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: color))),
            Pill(badge, tint: color),
          ]),
          if (body.isNotEmpty) ...[
            const SizedBox(height: 8),
            Text(body, style: TextStyle(fontSize: 13, height: 1.45, color: AppColors.inkSoft)),
          ],
        ]),
      ),
    ).animate().fadeIn(duration: 300.ms, delay: (i * 60).ms).slideY(begin: 0.1, end: 0);
  }

  Widget _safetyTip(String text) => Padding(
        padding: const EdgeInsets.only(bottom: 8),
        child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Padding(padding: EdgeInsets.only(top: 2), child: Icon(Icons.check_circle_outline_rounded, size: 18, color: AppColors.success)),
          const SizedBox(width: 10),
          Expanded(child: Text(text, style: TextStyle(fontSize: 13.5, height: 1.4, color: AppColors.inkSoft))),
        ]),
      );

}
