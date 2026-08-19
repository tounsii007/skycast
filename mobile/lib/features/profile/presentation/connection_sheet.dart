import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/l10n/app_localizations.dart';
import '../../../core/network/backend_health.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/widgets/glass_card.dart';

/// "Connection" diagnostics — which tier of the deployed stack this build can actually
/// reach. The app degrades quietly by design (every backend call falls back), which is
/// right for users and awful for diagnosis: a phone on a captive-portal Wi-Fi, a build
/// carrying a stale `--dart-define` origin and a genuinely down container all look the
/// same from the outside. This names the one that is true.
Future<void> showConnectionSheet(BuildContext context) => showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => const _ConnectionSheet(),
    );

class _ConnectionSheet extends ConsumerWidget {
  const _ConnectionSheet();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l10n;
    final probes = ref.watch(backendProbeProvider);

    return GlassCard(
      strong: true,
      radius: 28,
      padding: const EdgeInsets.fromLTRB(18, 16, 18, 24),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Center(
            child: Container(
              width: 40,
              height: 4,
              decoration: BoxDecoration(color: AppColors.border, borderRadius: BorderRadius.circular(2)),
            ),
          ),
          const SizedBox(height: 14),
          SectionLabel(l.t('diag.title')),
          const SizedBox(height: 4),
          Text(l.t('diag.sub'), style: TextStyle(fontSize: 12.5, height: 1.4, color: AppColors.inkDim)),
          const SizedBox(height: 14),
          Row(children: [
            Icon(Icons.dns_outlined, size: 16, color: AppColors.inkSoft),
            const SizedBox(width: 8),
            Text('${l.t('diag.origin')}:', style: TextStyle(fontSize: 12.5, color: AppColors.inkDim)),
            const SizedBox(width: 6),
            Expanded(
              child: Text(
                configuredOrigin,
                style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w600, color: AppColors.ink),
                overflow: TextOverflow.ellipsis,
              ),
            ),
          ]),
          const SizedBox(height: 14),
          probes.when(
            loading: () => const Padding(
              padding: EdgeInsets.symmetric(vertical: 26),
              child: Center(child: CircularProgressIndicator(strokeWidth: 2)),
            ),
            error: (_, _) => Padding(
              padding: const EdgeInsets.symmetric(vertical: 18),
              child: Text(l.t('diag.unreachable'), style: TextStyle(fontSize: 13, color: AppColors.danger)),
            ),
            data: (results) => Column(
              children: [for (final r in results) _ProbeRow(result: r)],
            ),
          ),
          const SizedBox(height: 12),
          Align(
            alignment: AlignmentDirectional.centerEnd,
            child: TextButton.icon(
              onPressed: () => ref.invalidate(backendProbeProvider),
              icon: const Icon(Icons.refresh_rounded, size: 18),
              label: Text(l.t('diag.recheck')),
            ),
          ),
        ],
      ),
    );
  }
}

class _ProbeRow extends StatelessWidget {
  final ProbeResult result;
  const _ProbeRow({required this.result});

  @override
  Widget build(BuildContext context) {
    final l = context.l10n;
    final (icon, color, label) = switch (result.state) {
      ProbeState.ok => (Icons.check_circle_rounded, AppColors.success, l.t('diag.ok')),
      ProbeState.unexpected => (Icons.error_outline_rounded, AppColors.warning, l.t('diag.unexpected')),
      ProbeState.unreachable => (Icons.cloud_off_rounded, AppColors.danger, l.t('diag.unreachable')),
    };
    // Latency is only meaningful for a surface that actually answered — on a timeout it
    // would just restate the timeout constant.
    final trailing = result.healthy ? '${result.latency.inMilliseconds} ms' : (result.detail ?? label);

    return Semantics(
      label: '${l.t('diag.probe.${result.id}')}: $label',
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: 7),
        child: Row(children: [
          Icon(icon, size: 18, color: color),
          const SizedBox(width: 10),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(l.t('diag.probe.${result.id}'),
                  style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600, color: AppColors.ink)),
              Text(label, style: TextStyle(fontSize: 11.5, color: color)),
            ]),
          ),
          const SizedBox(width: 8),
          Text(trailing, style: TextStyle(fontSize: 11.5, color: AppColors.inkDim)),
        ]),
      ),
    );
  }
}
