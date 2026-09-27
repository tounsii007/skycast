import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/l10n/app_localizations.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/widgets/glass_card.dart';
import '../../../../core/design/glyph.dart';
import '../../../../core/design/icon_tile.dart';
import '../../../../shell/nav_provider.dart';
import '../../../ai/domain/copilot_engine.dart';
import '../../../severe/domain/alerts.dart';
import '../../../severe/presentation/severe_screen.dart';

class AiSummaryCard extends ConsumerWidget {
  final CopilotContext ctx;
  const AiSummaryCard({super.key, required this.ctx});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return GlassCard(
      strong: true,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(children: [
            Container(
              width: 34,
              height: 34,
              decoration: BoxDecoration(gradient: AppColors.brandGradient, borderRadius: BorderRadius.circular(11)),
              child: const Icon(Icons.auto_awesome, size: 17, color: Colors.white),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(context.l10n.t('sec.aiSummary'), style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: AppColors.ink)),
                Text('WEATHERVIO Copilot', style: TextStyle(fontSize: 12, color: AppColors.inkDim)),
              ]),
            ),
          ]),
          const SizedBox(height: 12),
          Text(summarize(ctx), style: TextStyle(fontSize: 13.5, height: 1.5, color: AppColors.inkSoft)),
          const SizedBox(height: 12),
          GestureDetector(
            onTap: () => ref.read(navIndexProvider.notifier).set(2),
            child: Container(
              width: double.infinity,
              padding: const EdgeInsets.symmetric(vertical: 11),
              decoration: BoxDecoration(color: AppColors.primary.withValues(alpha: 0.14), borderRadius: BorderRadius.circular(14)),
              child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [
                Text(context.l10n.t('lbl.askCopilot'), style: TextStyle(fontSize: 13.5, fontWeight: FontWeight.w600, color: AppColors.primary)),
                const SizedBox(width: 6),
                Icon(
                  Directionality.of(context) == TextDirection.rtl ? Icons.arrow_back_rounded : Icons.arrow_forward_rounded,
                  size: 16,
                  color: AppColors.primary,
                ),
              ]),
            ),
          ),
        ],
      ),
    );
  }
}

class AlertsPreview extends ConsumerWidget {
  final List<WeatherAlert> alerts;
  const AlertsPreview({super.key, required this.alerts});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    if (alerts.isEmpty) {
      return GlassCard(
        child: Row(children: [
          Container(
            width: 44,
            height: 44,
            decoration: BoxDecoration(color: AppColors.success.withValues(alpha: 0.12), borderRadius: BorderRadius.circular(14)),
            child: Icon(Icons.verified_user_rounded, color: AppColors.success),
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(context.l10n.t('lbl.allClear'), style: TextStyle(fontSize: 15, fontWeight: FontWeight.w600, color: AppColors.ink)),
              Text(context.l10n.t('lbl.noAlerts'), style: TextStyle(fontSize: 12.5, color: AppColors.inkDim)),
            ]),
          ),
        ]),
      );
    }
    final top = alerts.first;
    final color = severityColor(top.severity);
    final topDetail = top.value == null
        ? context.l10n.t(top.detailKey)
        : context.l10n.t(top.detailKey).replaceAll('{v}', '${top.value}');
    return GlassCard(
      borderColor: color.withValues(alpha: 0.45),
      onTap: () => Navigator.of(context).push(MaterialPageRoute(builder: (_) => const SevereScreen())),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(children: [
            GlyphTile(top.icon, size: IconTileSize.md, tint: color),
            const SizedBox(width: 10),
            Expanded(child: Text(context.l10n.t(top.titleKey), style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700, color: color))),
            if (alerts.length > 1)
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                decoration: BoxDecoration(color: color.withValues(alpha: 0.16), borderRadius: BorderRadius.circular(20)),
                child: Text('+${alerts.length - 1}', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: color)),
              ),
          ]),
          const SizedBox(height: 8),
          Text(topDetail, style: TextStyle(fontSize: 12.5, height: 1.45, color: AppColors.inkSoft)),
        ],
      ),
    );
  }
}
