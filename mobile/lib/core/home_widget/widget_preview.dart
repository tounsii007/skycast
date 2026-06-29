import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../l10n/app_localizations.dart';
import '../l10n/locale_provider.dart';
import '../../features/weather/presentation/providers/weather_providers.dart';
import 'widget_payload.dart';
import 'widget_sync.dart';

/// A faithful in-app preview of the native home-screen widget. It renders from the
/// SAME [buildWidgetData] map the real widget consumes, so what the user sees here
/// matches the actual widget. Pure (no providers) → trivially widget-testable.
class WidgetPreviewCard extends StatelessWidget {
  const WidgetPreviewCard({super.key, required this.data});

  /// The widget payload (place, temp, condition, icon, high, low, updated).
  final Map<String, String> data;

  @override
  Widget build(BuildContext context) {
    final high = data['high'] ?? '';
    return AspectRatio(
      aspectRatio: 1.6,
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(24),
          gradient: const LinearGradient(
            colors: [Color(0xFF1E3A8A), Color(0xFF2563EB)],
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
          ),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(data['place'] ?? '—',
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(color: Colors.white, fontSize: 15, fontWeight: FontWeight.w600)),
            const SizedBox(height: 4),
            Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(data['icon'] ?? '', style: const TextStyle(fontSize: 30)),
              const SizedBox(width: 8),
              Text(data['temp'] ?? '—',
                  style: const TextStyle(color: Colors.white, fontSize: 42, fontWeight: FontWeight.bold)),
            ]),
            Text(data['condition'] ?? '',
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(color: Color(0xE6FFFFFF), fontSize: 13)),
            if (high.isNotEmpty)
              Padding(
                padding: const EdgeInsets.only(top: 2),
                child: Text('↑ $high   ↓ ${data['low'] ?? ''}',
                    style: const TextStyle(color: Color(0xCCFFFFFF), fontSize: 12)),
              ),
            const Spacer(),
            if ((data['updated'] ?? '').isNotEmpty)
              Align(
                alignment: Alignment.centerRight,
                child: Text('⟳ ${data['updated']}',
                    style: const TextStyle(color: Color(0x99FFFFFF), fontSize: 10)),
              ),
          ],
        ),
      ),
    );
  }
}

/// Bottom sheet: shows the widget preview + an "Add to home screen" button. On
/// platforms/launchers that can't pin programmatically, it surfaces the manual
/// hint instead.
Future<void> showWidgetPreview(BuildContext context, WidgetRef ref) {
  return showModalBottomSheet<void>(
    context: context,
    backgroundColor: Theme.of(context).colorScheme.surface,
    showDragHandle: true,
    isScrollControlled: true,
    builder: (ctx) => _WidgetPreviewSheet(parentRef: ref),
  );
}

class _WidgetPreviewSheet extends ConsumerWidget {
  const _WidgetPreviewSheet({required this.parentRef});
  final WidgetRef parentRef;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l10n;
    final forecast = ref.watch(forecastProvider).asData?.value;
    final place = ref.watch(selectedPlaceProvider);
    final units = ref.watch(unitsProvider);
    final lang = ref.watch(localeProvider)?.languageCode ??
        Localizations.localeOf(context).languageCode;

    final data = forecast == null
        ? <String, String>{'place': place.name, 'temp': '—', 'icon': '☁️', 'condition': ''}
        : buildWidgetData(forecast, place, units, lang);

    return SafeArea(
      child: Padding(
        padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          Text(l.t('set.addWidget'),
              style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w700)),
          const SizedBox(height: 16),
          ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 280),
            child: WidgetPreviewCard(data: data),
          ),
          const SizedBox(height: 8),
          Text(l.t('widget.addManual'),
              textAlign: TextAlign.center,
              style: TextStyle(fontSize: 12.5, color: Theme.of(context).hintColor)),
          const SizedBox(height: 16),
          SizedBox(
            width: double.infinity,
            child: FilledButton.icon(
              icon: const Icon(Icons.add_to_home_screen_rounded, size: 20),
              label: Text(l.t('set.addWidget')),
              onPressed: () async {
                final pinned = await WidgetSync.requestPin();
                if (context.mounted && pinned) Navigator.of(context).pop();
              },
            ),
          ),
        ]),
      ),
    );
  }
}
