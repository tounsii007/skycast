import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/l10n/app_localizations.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/log.dart';
import '../../../core/utils/units.dart';
import '../../../core/utils/weather_codes.dart';
import '../../../core/widgets/arc_gauge.dart';
import '../../../core/widgets/saved_data_banner.dart';
import '../../../core/widgets/card_edge.dart';
import '../../../core/widgets/charts.dart';
import '../../../core/widgets/error_retry.dart';
import '../../../core/widgets/glass_card.dart';
import '../../../core/widgets/sky_app_bar.dart';
import '../../../core/widgets/skeleton.dart';
import '../../../core/widgets/weather_background.dart';
import '../../weather/presentation/providers/weather_providers.dart';
import '../domain/garden.dart';
import '../domain/pro_data.dart';
import '../domain/pro_insights.dart';

class ProScreen extends ConsumerWidget {
  const ProScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l10n;
    final u = ref.watch(unitsProvider);
    final fc = ref.watch(forecastProvider).asData?.value;
    final dataAsync = ref.watch(proDataProvider);

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: SkyAppBar(l.t('title.pro')),
      body: WeatherBackground(
        kind: fc != null ? weatherKind(fc.current.weatherCode) : WeatherKind.clear,
        isDay: fc?.current.isDay ?? true,
        child: dataAsync.when(
          loading: () => const SkeletonList(),
          error: (e, st) {
            logError('pro', e, st);
            return ErrorRetry(onRetry: () => ref.invalidate(proDataProvider));
          },
          data: (d) {
            if (d.hourly.isEmpty) {
              return ErrorRetry(onRetry: () => ref.invalidate(proDataProvider));
            }
            final p = ProInsights.from(d);
            return RefreshIndicator(
              color: AppColors.primary,
              backgroundColor: AppColors.surface,
              onRefresh: () async {
                ref.invalidate(proDataProvider);
                await ref.read(proDataProvider.future);
              },
              child: ListView(
              padding: const EdgeInsets.fromLTRB(16, 6, 16, 120),
              children: [
                const SavedDataBanner(tag: proTag),
                Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: Text(l.t('sub.pro'), style: TextStyle(fontSize: 13, color: AppColors.inkDim)),
                ),
                _temp48(context, p, u),
                _gap(),
                _section(context, 'pro.grpEnergy'),
                _solar(context, p),
                _gap(),
                _windEnergy(context, p, u),
                _gap(),
                _windDir(context, p, u),
                _gap(),
                _degreeDays(context, p),
                _gap(),
                _section(context, 'pro.grpHazards'),
                _aviation(context, p, u),
                _gap(),
                _storm(context, p, u),
                _gap(),
                _fire(context, p, u),
                _gap(),
                _fog(context, p, u),
                _gap(),
                _section(context, 'pro.grpGarden'),
                _agri(context, p, u),
                _gap(),
                _garden(context, p),
                _gap(),
                _vpd(context, p),
                _gap(),
                _section(context, 'pro.grpSky'),
                _uv(context, p),
                _gap(),
                _precip(context, p),
                if (p.waveHeight != null && p.waveHeight! > 0) ...[
                  _gap(),
                  _section(context, 'pro.grpMarine'),
                  _marine(context, p, u),
                ],
              ].animate(interval: 50.ms).fadeIn(duration: 280.ms).slideY(begin: 0.06, curve: Curves.easeOutCubic),
            ),
            );
          },
        ),
      ),
    );
  }

  Widget _gap() => const SizedBox(height: 12);

  Widget _section(BuildContext c, String key) => Padding(
        padding: const EdgeInsets.only(top: 4, bottom: 10, left: 2),
        child: SectionLabel(c.l10n.t(key)),
      );

  Widget _card({required String title, required Color edge, required Widget child}) {
    return EdgeCard(
      edgeColor: edge,
      variant: CardEdgeVariant.breathe,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SectionLabel(title),
          const SizedBox(height: 12),
          child,
        ],
      ),
    );
  }

  Widget _big(String value, String unit, Color color) => RichText(
        text: TextSpan(children: [
          TextSpan(text: value, style: TextStyle(fontSize: 30, fontWeight: FontWeight.w300, color: AppColors.ink)),
          TextSpan(text: ' $unit', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: color)),
        ]),
      );

  Widget _meta(String text) =>
      Text(text, style: TextStyle(fontSize: 12, color: AppColors.inkDim));

  Widget _chip(String text, Color color, bool on) => Container(
        padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4),
        decoration: BoxDecoration(
          color: (on ? color : AppColors.inkDim).withValues(alpha: 0.15),
          borderRadius: BorderRadius.circular(20),
        ),
        child: Text(text, style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: on ? color : AppColors.inkDim)),
      );

  // --- cards ---
  Widget _temp48(BuildContext c, ProInsights p, UnitSystem u) {
    final l = c.l10n;
    final times = [for (final _ in p.temp48) ''];
    return _card(
      title: l.t('pro.temp48'),
      edge: AppColors.warning,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          HeatStrip(
            values: p.temp48,
            colorFor: tempColor,
            isDay: p.isDay48,
            times: times,
            formatValue: (v) => fmtTemp(v, u),
            tickEvery: 6,
            tickLabel: (i) => '+${i}h',
            height: 34,
          ),
          const SizedBox(height: 8),
          _meta('${l.t('pro.now')} ${fmtTemp(p.temp48.isNotEmpty ? p.temp48.first : 0, u)} · '
              '${l.t('pro.peak')} ${fmtTemp(p.temp48.isEmpty ? 0 : p.temp48.reduce((a, b) => a > b ? a : b), u)}'),
        ],
      ),
    );
  }

  Widget _solar(BuildContext c, ProInsights p) {
    final l = c.l10n;
    return _card(
      title: l.t('pro.solar'),
      edge: ProBand.high,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _big(p.kWhPerKWp.toStringAsFixed(1), 'kWh/kWp', ProBand.high),
          const SizedBox(height: 4),
          _meta('${l.t('pro.peak')} ${p.peakGHI.round()} W/m² · ${l.t('pro.now')} ${p.nowGHI.round()} W/m²'),
          const SizedBox(height: 10),
          Sparkline(values: p.solarSeries, color: ProBand.high, zeroBaseline: true, interactive: true, formatValue: (v) => '${v.round()} W/m²'),
        ],
      ),
    );
  }

  Widget _windEnergy(BuildContext c, ProInsights p, UnitSystem u) {
    final l = c.l10n;
    return _card(
      title: l.t('pro.windEnergy'),
      edge: AppColors.accent,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _big((p.cfNow * 100).round().toString(), '% ${l.t('pro.now')}', AppColors.accent),
          const SizedBox(height: 4),
          _meta('${l.t('pro.hubWind')} ${fmtSpeed(p.now100, u)} ${speedUnit(u)} · ${l.t('pro.avg')} ${(p.avgCF24 * 100).round()}%'),
          const SizedBox(height: 10),
          Sparkline(values: p.cfSeries, color: AppColors.accent, zeroBaseline: true, interactive: true, formatValue: (v) => '${v.round()}%'),
        ],
      ),
    );
  }

  Widget _windDir(BuildContext c, ProInsights p, UnitSystem u) {
    final l = c.l10n;
    final dir = compass(p.prevailingIdx * 22.5);
    final spd = p.rose.isNotEmpty ? p.rose[p.prevailingIdx].speed : 0.0;
    return _card(
      title: l.t('pro.windDir'),
      edge: ProBand.info,
      child: Row(
        children: [
          WindRose(rose: [for (final r in p.rose) RoseSector(r.freq, r.speed)], colorFor: p.windColor, size: 120),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(l.t('pro.prevailing'), style: TextStyle(fontSize: 12, color: AppColors.inkDim)),
                Text(dir, style: TextStyle(fontSize: 28, fontWeight: FontWeight.w700, color: AppColors.ink)),
                const SizedBox(height: 4),
                _meta('${fmtSpeed(spd, u)} ${speedUnit(u)}'),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _aviation(BuildContext c, ProInsights p, UnitSystem u) {
    final l = c.l10n;
    final color = p.flightColor();
    final cat = p.flightCat.name.toUpperCase();
    return _card(
      title: l.t('pro.aviation'),
      edge: AppColors.accent,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                decoration: BoxDecoration(color: color.withValues(alpha: 0.18), borderRadius: BorderRadius.circular(12)),
                child: Text(cat, style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800, color: color)),
              ),
              const Spacer(),
              _meta('${fmtDist(p.visNowKm, u)} ${distUnit(u)}'),
            ],
          ),
          const SizedBox(height: 10),
          Sparkline(values: p.visSeries, color: color, zeroBaseline: true, interactive: true, formatValue: (v) => '${fmtDist(v, u)} ${distUnit(u)}'),
        ],
      ),
    );
  }

  Widget _precip(BuildContext c, ProInsights p) {
    final l = c.l10n;
    return _card(
      title: l.t('pro.precip'),
      edge: AppColors.accent,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _big('${p.popPeak.round()}', '% ${l.t('pro.peak')}', AppColors.accent),
          const SizedBox(height: 10),
          BarSeries(
            values: p.pop24,
            max: 100,
            colorFor: (v, i) => const Color(0xFF4CC9FF).withValues(alpha: 0.3 + 0.55 * (v.clamp(0, 100)) / 100),
            formatValue: (v) => '${v.round()}%',
            tickEvery: 6,
            tickLabel: (i) => '+${i}h',
          ),
        ],
      ),
    );
  }

  Widget _agri(BuildContext c, ProInsights p, UnitSystem u) {
    final l = c.l10n;
    return _card(
      title: l.t('pro.agri'),
      edge: ProBand.good,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Wrap(spacing: 8, runSpacing: 8, children: [
            _chip('${l.t('pro.frostRisk')}: ${p.frost ? l.t('pro.yes') : l.t('pro.no')}', p.frost ? AppColors.danger : ProBand.good, true),
            _chip('${l.t('pro.spray')}: ${p.sprayOk ? l.t('pro.yes') : l.t('pro.no')}', p.sprayOk ? ProBand.good : AppColors.warning, true),
          ]),
          const SizedBox(height: 10),
          _meta('${l.t('pro.gdd')} ${p.gdd.toStringAsFixed(1)} · ${l.t('pro.et0')} ${fmtPrecip(p.et0, u)} ${precipUnit(u)}'),
          const SizedBox(height: 10),
          Sparkline(values: p.rainSeries, color: ProBand.good, zeroBaseline: true, height: 44),
        ],
      ),
    );
  }

  /// Garden decision helper — five go/caution verdicts (water/frost/mow/sow/fungus)
  /// derived from the agriculture data (mirrors the web Pro garden helper).
  Widget _garden(BuildContext c, ProInsights p) {
    final l = c.l10n;
    final verdicts = gardenVerdictsFrom(p);
    return _card(
      title: l.t('pro.garden'),
      edge: ProBand.good,
      child: Wrap(
        spacing: 8,
        runSpacing: 8,
        children: [
          for (final v in verdicts)
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
              decoration: BoxDecoration(
                color: (v.favourable ? ProBand.good : AppColors.warning).withValues(alpha: 0.12),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: (v.favourable ? ProBand.good : AppColors.warning).withValues(alpha: 0.4)),
              ),
              child: Row(mainAxisSize: MainAxisSize.min, children: [
                Icon(v.favourable ? Icons.check_circle_rounded : Icons.warning_amber_rounded,
                    size: 15, color: v.favourable ? ProBand.good : AppColors.warning),
                const SizedBox(width: 6),
                Text(l.t(v.key),
                    style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.ink)),
              ]),
            ),
        ],
      ),
    );
  }

  Widget _degreeDays(BuildContext c, ProInsights p) {
    final l = c.l10n;
    final color = p.heating ? ProBand.bad : AppColors.accent;
    return _card(
      title: l.t('pro.degreeDays'),
      edge: color,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(children: [
            Expanded(child: _ddBox(l.t('pro.heating'), p.hdd, ProBand.bad)),
            const SizedBox(width: 10),
            Expanded(child: _ddBox(l.t('pro.cooling'), p.cdd, AppColors.accent)),
          ]),
          const SizedBox(height: 10),
          Sparkline(values: p.ddSeries, color: color, zeroBaseline: true),
        ],
      ),
    );
  }

  Widget _ddBox(String label, double v, Color color) => Container(
        padding: const EdgeInsets.all(10),
        decoration: BoxDecoration(color: AppColors.glassFill, borderRadius: BorderRadius.circular(12), border: Border.all(color: AppColors.border)),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(label, style: TextStyle(fontSize: 11, color: AppColors.inkDim)),
          Text(v.toStringAsFixed(1), style: TextStyle(fontSize: 20, fontWeight: FontWeight.w700, color: color)),
        ]),
      );

  Widget _fire(BuildContext c, ProInsights p, UnitSystem u) {
    final l = c.l10n;
    final band = p.fireBand();
    return _card(
      title: l.t('pro.fire'),
      edge: band.color,
      child: Row(
        children: [
          ArcGauge(value: p.fireRisk.toDouble(), max: 100, color: band.color, label: '${p.fireRisk}', sublabel: l.t(band.text), size: 104, thickness: 9),
          const SizedBox(width: 16),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              _meta('RH ${p.fireRh.round()}% · ${fmtSpeed(p.fireGust, u)} ${speedUnit(u)}'),
              const SizedBox(height: 8),
              if (p.redFlag) _chip(l.t('pro.redFlag'), AppColors.danger, true),
            ]),
          ),
        ],
      ),
    );
  }

  Widget _uv(BuildContext c, ProInsights p) {
    final l = c.l10n;
    final band = p.uvBand();
    return _card(
      title: l.t('pro.uvc'),
      edge: band.color,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(children: [
            ArcGauge(value: p.uvPeak, max: 12, color: band.color, label: p.uvPeak.round().toString(), sublabel: l.t(band.text), size: 104, thickness: 9),
            const SizedBox(width: 16),
            Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              _meta('${l.t('pro.now')} ${p.uvNow.round()}'),
              const SizedBox(height: 4),
              _meta('${l.t('pro.burnTime')} ~${p.burnMin} min'),
            ])),
          ]),
          const SizedBox(height: 10),
          Sparkline(values: p.uvSeries, color: band.color, zeroBaseline: true),
        ],
      ),
    );
  }

  Widget _storm(BuildContext c, ProInsights p, UnitSystem u) {
    final l = c.l10n;
    final band = p.stormBand();
    return _card(
      title: l.t('pro.storm'),
      edge: band.color,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(children: [
            _big('${p.maxCape.round()}', 'J/kg', band.color),
            const Spacer(),
            _chip(l.t(band.text), band.color, true),
          ]),
          const SizedBox(height: 6),
          _meta('${l.t('pro.peak')} ${p.peakProb.round()}% · ${fmtSpeed(p.maxGust, u)} ${speedUnit(u)}${p.lightning ? ' · ⚡ ${l.t('pro.lightning')}' : ''}'),
          const SizedBox(height: 10),
          Sparkline(values: p.capeSeries, color: band.color, zeroBaseline: true),
        ],
      ),
    );
  }

  Widget _vpd(BuildContext c, ProInsights p) {
    final l = c.l10n;
    final band = p.vpdBand();
    return _card(
      title: l.t('pro.vpd'),
      edge: band.color,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(children: [
            ArcGauge(value: p.vpdNow, max: 2.5, color: band.color, label: p.vpdNow.toStringAsFixed(1), sublabel: l.t(band.text), size: 104, thickness: 9),
            const SizedBox(width: 16),
            Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              _meta('${l.t('pro.optimalHours')}: ${p.vpdOptimalHours}'),
              const SizedBox(height: 4),
              _meta('${l.t('pro.peak')} ${p.vpdPeak.toStringAsFixed(1)} kPa'),
            ])),
          ]),
          const SizedBox(height: 10),
          Sparkline(values: p.vpdSeries, color: band.color, zeroBaseline: true, band: const SparklineBand(0.8, 1.2, color: ProBand.good)),
        ],
      ),
    );
  }

  Widget _fog(BuildContext c, ProInsights p, UnitSystem u) {
    final l = c.l10n;
    final band = p.fogBand();
    return _card(
      title: l.t('pro.fog'),
      edge: band.color,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(children: [
            ArcGauge(value: p.fogRisk.toDouble(), max: 100, color: band.color, label: '${p.fogRisk}', sublabel: l.t(band.text), size: 104, thickness: 9),
            const SizedBox(width: 16),
            Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              _meta('Δ ${p.fogSpread.toStringAsFixed(1)}°C · RH ${p.fogRh.round()}%'),
              const SizedBox(height: 4),
              if (p.fogOnset != null) _meta('${l.t('pro.onset')} ${p.fogOnset}'),
              if (p.lowVis) _meta('${p.visM.round()} m'),
            ])),
          ]),
          const SizedBox(height: 10),
          Sparkline(values: p.fogSeries, color: band.color, zeroBaseline: true),
        ],
      ),
    );
  }

  Widget _marine(BuildContext c, ProInsights p, UnitSystem u) {
    final l = c.l10n;
    final imperial = u == UnitSystem.imperial;
    final h = p.waveHeight ?? 0;
    final hVal = imperial ? h * 3.28084 : h;
    return _card(
      title: l.t('pro.marine'),
      edge: ProBand.info,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _big(hVal.toStringAsFixed(1), '${imperial ? 'ft' : 'm'} · ${l.t('pro.wave')}', ProBand.info),
          const SizedBox(height: 6),
          _meta('${l.t('pro.period')} ${(p.wavePeriod ?? 0).toStringAsFixed(0)} s'
              '${p.waveDirection != null ? ' · ${l.t('pro.swell')} ${compass(p.waveDirection!)}' : ''}'),
        ],
      ),
    );
  }
}
