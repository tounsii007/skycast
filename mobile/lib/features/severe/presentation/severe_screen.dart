import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/l10n/app_localizations.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/weather_codes.dart';
import '../../../core/widgets/glass_card.dart';
import '../../../core/widgets/weather_background.dart';
import '../../weather/presentation/providers/weather_providers.dart';
import '../domain/alerts.dart';

class SevereScreen extends ConsumerWidget {
  const SevereScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l10n;
    final forecast = ref.watch(forecastProvider).asData?.value;
    final air = ref.watch(airQualityProvider).asData?.value;
    final alerts = forecast == null ? <WeatherAlert>[] : deriveAlerts(forecast, air);

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: _bar(context, l.t('title.severe')),
      body: WeatherBackground(
        kind: forecast != null ? weatherKind(forecast.current.weatherCode) : WeatherKind.clear,
        isDay: forecast?.current.isDay ?? true,
        child: ListView(
        padding: const EdgeInsets.fromLTRB(16, 8, 16, 32),
        children: [
          Text(l.t('sub.severe'), style: const TextStyle(fontSize: 13, color: AppColors.inkDim)),
          const SizedBox(height: 14),
          if (forecast != null) ...[
            _disclaimer(l),
            const SizedBox(height: 16),
          ],
          if (forecast == null)
            const Center(child: Padding(padding: EdgeInsets.all(40), child: CircularProgressIndicator()))
          else if (alerts.isEmpty)
            _allClear(l)
          else ...[
            SectionLabel(l.t('sec.activeAlerts')),
            const SizedBox(height: 10),
            ...alerts.asMap().entries.map((e) => _alertCard(l, e.value, e.key)),
          ],
          const SizedBox(height: 22),
          SectionLabel(l.t('sec.safety')),
          const SizedBox(height: 10),
          ...['safe.1', 'safe.2', 'safe.3'].map((k) => _safetyTip(l.t(k))),
          if (forecast != null) ...[
            const SizedBox(height: 18),
            Text(l.t('severe.source'),
                style: TextStyle(fontSize: 11.5, height: 1.4, color: AppColors.inkDim.withValues(alpha: 0.85))),
          ],
        ],
      ),
      ),
    );
  }

  Widget _disclaimer(AppLocalizations l) => GlassCard(
        borderColor: AppColors.warning.withValues(alpha: 0.45),
        child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          const Padding(
            padding: EdgeInsets.only(top: 1),
            child: Icon(Icons.info_outline_rounded, size: 18, color: AppColors.warning),
          ),
          const SizedBox(width: 10),
          Expanded(
            child: Text(l.t('severe.disclaimer'),
                style: const TextStyle(fontSize: 12.5, height: 1.45, color: AppColors.inkSoft)),
          ),
        ]),
      );

  Widget _allClear(AppLocalizations l) => GlassCard(
        strong: true,
        child: Column(children: [
          Container(
            width: 64, height: 64,
            decoration: BoxDecoration(color: AppColors.success.withValues(alpha: 0.12), borderRadius: BorderRadius.circular(20)),
            child: const Icon(Icons.verified_user_rounded, color: AppColors.success, size: 32),
          ),
          const SizedBox(height: 14),
          Text(l.t('lbl.allClear'), style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: AppColors.ink)),
          const SizedBox(height: 4),
          Text(l.t('lbl.noAlerts'), textAlign: TextAlign.center, style: const TextStyle(fontSize: 13, color: AppColors.inkDim)),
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
            Text(a.icon, style: const TextStyle(fontSize: 22)),
            const SizedBox(width: 10),
            Expanded(child: Text(l.t(a.titleKey), style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: color))),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
              decoration: BoxDecoration(color: color.withValues(alpha: 0.16), borderRadius: BorderRadius.circular(20)),
              child: Text('${l.t('lbl.estimated')} · ${l.t('sev.${a.severity.name}')}',
                  style: TextStyle(fontSize: 10, fontWeight: FontWeight.w700, color: color)),
            ),
          ]),
          const SizedBox(height: 8),
          Text(detail, style: const TextStyle(fontSize: 13, height: 1.45, color: AppColors.inkSoft)),
        ]),
      ),
    ).animate().fadeIn(duration: 300.ms, delay: (i * 60).ms).slideY(begin: 0.1, end: 0);
  }

  Widget _safetyTip(String text) => Padding(
        padding: const EdgeInsets.only(bottom: 8),
        child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          const Padding(padding: EdgeInsets.only(top: 2), child: Icon(Icons.check_circle_outline_rounded, size: 18, color: AppColors.success)),
          const SizedBox(width: 10),
          Expanded(child: Text(text, style: const TextStyle(fontSize: 13.5, height: 1.4, color: AppColors.inkSoft))),
        ]),
      );

  static PreferredSizeWidget _bar(BuildContext context, String title) => AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(icon: const Icon(Icons.arrow_back_rounded, color: AppColors.ink), tooltip: MaterialLocalizations.of(context).backButtonTooltip, onPressed: () => Navigator.of(context).pop()),
        title: Text(title, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: AppColors.ink)),
      );
}
