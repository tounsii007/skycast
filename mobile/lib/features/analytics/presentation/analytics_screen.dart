import 'package:fl_chart/fl_chart.dart';
import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import '../../../core/l10n/app_localizations.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/units.dart';
import '../../../core/utils/weather_codes.dart';
import '../../../core/widgets/glass_card.dart';
import '../../../core/widgets/error_retry.dart';
import '../../../core/widgets/skeleton.dart';
import '../../../core/widgets/sky_app_bar.dart';
import '../../../core/widgets/weather_background.dart';
import '../../weather/domain/entities/weather_entities.dart';
import '../../weather/presentation/providers/weather_providers.dart';

enum _Tab { temperature, precipitation, wind }

class AnalyticsScreen extends ConsumerStatefulWidget {
  const AnalyticsScreen({super.key});
  @override
  ConsumerState<AnalyticsScreen> createState() => _AnalyticsScreenState();
}

class _AnalyticsScreenState extends ConsumerState<AnalyticsScreen> {
  _Tab _tab = _Tab.temperature;

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final units = ref.watch(unitsProvider);
    final forecastAsync = ref.watch(forecastProvider);
    final forecast = forecastAsync.asData?.value;

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: SkyAppBar(l.t('title.analytics')),
      body: WeatherBackground(
        kind: forecast != null ? weatherKind(forecast.current.weatherCode) : WeatherKind.clear,
        isDay: forecast?.current.isDay ?? true,
        child: forecastAsync.hasError && forecast == null
          ? ErrorRetry(
              subtitle: l.t('lbl.checkConnection'),
              onRetry: () => ref.invalidate(forecastProvider),
            )
          : forecast == null
          ? const SkeletonList()
          : RefreshIndicator(
              color: AppColors.primary,
              backgroundColor: AppColors.surface,
              onRefresh: () async {
                ref.invalidate(forecastProvider);
                await ref.read(forecastProvider.future);
              },
              child: ListView(
              padding: const EdgeInsets.fromLTRB(16, 8, 16, 32),
              children: [
                Text(l.t('sub.analytics'), style: TextStyle(fontSize: 13, color: AppColors.inkDim)),
                const SizedBox(height: 14),
                _tabs(l),
                const SizedBox(height: 16),
                GlassCard(
                  strong: true,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      AnimatedSwitcher(
                        duration: const Duration(milliseconds: 250),
                        child: _tab == _Tab.temperature
                            ? Column(key: const ValueKey('legend'), crossAxisAlignment: CrossAxisAlignment.start, children: [_legend(l), const SizedBox(height: 8)])
                            : const SizedBox.shrink(key: ValueKey('nolegend')),
                      ),
                      SizedBox(
                        height: 240,
                        child: RepaintBoundary(
                          child: AnimatedSwitcher(
                            duration: const Duration(milliseconds: 350),
                            switchInCurve: Curves.easeOutCubic,
                            child: KeyedSubtree(key: ValueKey(_tab), child: _chart(forecast, units)),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 16),
                _summary(forecast, units, l),
              ],
            ),
            ),
      ),
    );
  }

  Widget _tabs(AppLocalizations l) {
    return SizedBox(
      width: double.infinity,
      child: SegmentedButton<_Tab>(
        segments: [
          ButtonSegment(value: _Tab.temperature, label: Text(l.t('sec.temperature'))),
          ButtonSegment(value: _Tab.precipitation, label: Text(l.t('sec.precipitation'))),
          ButtonSegment(value: _Tab.wind, label: Text(l.t('sec.wind'))),
        ],
        selected: {_tab},
        onSelectionChanged: (s) => setState(() => _tab = s.first),
        showSelectedIcon: false,
        style: ButtonStyle(
          backgroundColor: WidgetStateProperty.resolveWith((st) =>
              st.contains(WidgetState.selected) ? AppColors.primary.withValues(alpha: 0.2) : AppColors.surface),
          foregroundColor: WidgetStateProperty.resolveWith((st) =>
              st.contains(WidgetState.selected) ? AppColors.primary : AppColors.inkDim),
          textStyle: WidgetStateProperty.all(const TextStyle(fontSize: 12.5, fontWeight: FontWeight.w600)),
          side: WidgetStateProperty.all(BorderSide(color: AppColors.border)),
          shape: WidgetStateProperty.all(RoundedRectangleBorder(borderRadius: BorderRadius.circular(12))),
          visualDensity: VisualDensity.compact,
        ),
      ),
    );
  }

  Widget _legend(AppLocalizations l) => Row(
        children: [
          _legendItem(AppColors.hot, Icons.arrow_upward_rounded, l.t('an.warmest')),
          const SizedBox(width: 16),
          _legendItem(AppColors.cold, Icons.arrow_downward_rounded, l.t('an.coldest')),
        ],
      );

  Widget _legendItem(Color color, IconData icon, String label) => Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(width: 14, height: 3, decoration: BoxDecoration(color: color, borderRadius: BorderRadius.circular(2))),
          const SizedBox(width: 5),
          Icon(icon, size: 13, color: color),
          const SizedBox(width: 3),
          Text(label, style: TextStyle(fontSize: 12, color: AppColors.inkSoft)),
        ],
      );

  Widget _chart(Forecast f, UnitSystem units) {
    final days = f.daily;
    final bottomTitles = FlTitlesData(
      show: true,
      topTitles: const AxisTitles(sideTitles: SideTitles(showTitles: false)),
      rightTitles: const AxisTitles(sideTitles: SideTitles(showTitles: false)),
      leftTitles: AxisTitles(sideTitles: SideTitles(showTitles: true, reservedSize: 34, getTitlesWidget: _leftLabel)),
      bottomTitles: AxisTitles(sideTitles: SideTitles(
        showTitles: true, reservedSize: 22, interval: 2,
        getTitlesWidget: (v, meta) {
          final i = v.toInt();
          if (i < 0 || i >= days.length) return const SizedBox.shrink();
          return Padding(padding: const EdgeInsets.only(top: 6), child: Text(DateFormat('E').format(days[i].date), style: TextStyle(fontSize: 9, color: AppColors.inkDim)));
        },
      )),
    );
    final grid = FlGridData(show: true, drawVerticalLine: false, getDrawingHorizontalLine: (_) => const FlLine(color: Color(0x148FA8D6), strokeWidth: 1));
    final border = FlBorderData(show: false);

    if (_tab == _Tab.precipitation) {
      return BarChart(BarChartData(
        alignment: BarChartAlignment.spaceAround,
        maxY: 100,
        titlesData: bottomTitles,
        gridData: grid,
        borderData: border,
        barTouchData: BarTouchData(enabled: false),
        barGroups: [
          for (var i = 0; i < days.length; i++)
            BarChartGroupData(x: i, barRods: [
              BarChartRodData(toY: days[i].precipitationProbability.toDouble(), color: AppColors.accent, width: 7, borderRadius: BorderRadius.circular(3)),
            ]),
        ],
      ));
    }

    final List<FlSpot> primary;
    List<FlSpot>? secondary;
    Color color1, color2 = AppColors.primary;
    if (_tab == _Tab.temperature) {
      primary = [for (var i = 0; i < days.length; i++) FlSpot(i.toDouble(), toTemp(days[i].tempMax, units))];
      secondary = [for (var i = 0; i < days.length; i++) FlSpot(i.toDouble(), toTemp(days[i].tempMin, units))];
      color1 = AppColors.hot;
      color2 = AppColors.cold;
    } else {
      primary = [for (var i = 0; i < days.length; i++) FlSpot(i.toDouble(), toSpeed(days[i].windSpeedMax, units))];
      color1 = AppColors.violet;
    }

    return LineChart(LineChartData(
      titlesData: bottomTitles,
      gridData: grid,
      borderData: border,
      lineTouchData: const LineTouchData(enabled: false),
      lineBarsData: [
        LineChartBarData(spots: primary, isCurved: true, color: color1, barWidth: 3, dotData: const FlDotData(show: false), belowBarData: BarAreaData(show: true, color: color1.withValues(alpha: 0.12))),
        if (secondary != null)
          LineChartBarData(spots: secondary, isCurved: true, color: color2, barWidth: 3, dashArray: const [6, 4], dotData: const FlDotData(show: false)),
      ],
    ));
  }

  static Widget _leftLabel(double value, TitleMeta meta) =>
      Text(value.toInt().toString(), style: TextStyle(fontSize: 9, color: AppColors.inkDim));

  Widget _summary(Forecast f, UnitSystem units, AppLocalizations l) {
    final warmest = f.daily.reduce((a, b) => a.tempMax >= b.tempMax ? a : b);
    final coldest = f.daily.reduce((a, b) => a.tempMin <= b.tempMin ? a : b);
    final avg = f.daily.map((d) => (d.tempMax + d.tempMin) / 2).reduce((a, b) => a + b) / f.daily.length;
    final items = [
      (l.t('an.warmest'), fmtTemp(warmest.tempMax, units), DateFormat.MMMEd().format(warmest.date), AppColors.hot),
      (l.t('an.coldest'), fmtTemp(coldest.tempMin, units), DateFormat.MMMEd().format(coldest.date), AppColors.cold),
      (l.t('an.average'), fmtTemp(avg, units), '', AppColors.primary),
    ];
    return Column(
      children: items.map((it) => Padding(
        padding: const EdgeInsets.only(bottom: 10),
        child: GlassCard(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
          child: Row(children: [
            Container(width: 8, height: 8, decoration: BoxDecoration(color: it.$4, shape: BoxShape.circle)),
            const SizedBox(width: 12),
            Expanded(child: Text(it.$1, style: TextStyle(fontSize: 14, color: AppColors.inkSoft))),
            if (it.$3.isNotEmpty) Flexible(child: Text(it.$3, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 12, color: AppColors.inkDim))),
            const SizedBox(width: 10),
            Text(it.$2, style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: it.$4)),
          ]),
        ),
      )).toList().animate(interval: 70.ms).fadeIn(duration: 280.ms).slideX(begin: 0.05, end: 0, curve: Curves.easeOutCubic),
    );
  }
}
