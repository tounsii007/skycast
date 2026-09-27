import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:package_info_plus/package_info_plus.dart';
import '../../../core/home_widget/widget_preview.dart';
import '../../../core/l10n/app_localizations.dart';
import '../../../core/l10n/locale_provider.dart';
import '../../../core/providers/app_providers.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/theme_mode_provider.dart';
import '../../../core/utils/flag.dart';
import '../../../core/utils/units.dart';
import '../../../core/utils/weather_codes.dart';
import '../../../core/widgets/glass_card.dart';
import '../../../core/widgets/weather_background.dart';
import '../../../core/design/section_heading.dart';
import '../../../core/design/tokens.dart';
import '../../../core/design/view_scaffold.dart';
import '../../cities/presentation/cities_screen.dart';
import '../../weather/presentation/providers/weather_providers.dart';
import '../../weather/presentation/widgets/city_search_sheet.dart';
import 'connection_sheet.dart';
import '../../../shell/view_links.dart';

/// App version read from the bundle (pubspec) at runtime — never goes stale.
final appVersionProvider =
    FutureProvider<String>((ref) async => (await PackageInfo.fromPlatform()).version);

class ProfileScreen extends ConsumerWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l10n;
    final units = ref.watch(unitsProvider);
    final recents = ref.watch(recentsProvider);
    final locale = ref.watch(localeProvider);
    final langName = locale == null ? l.t('set.system') : (AppLocalizations.languageNames[locale.languageCode] ?? locale.languageCode);
    final fc = ref.watch(forecastProvider).asData?.value;
    final themeMode = ref.watch(themeModeProvider);

    return Scaffold(
      backgroundColor: AppColors.background,
      body: WeatherBackground(
        kind: fc != null ? weatherKind(fc.current.weatherCode) : WeatherKind.clear,
        isDay: fc?.current.isDay ?? true,
        child: SafeArea(
        bottom: false,
        child: ListView(
          padding: const EdgeInsets.fromLTRB(16, 12, 16, 120),
          children: [
            ViewHeader(icon: Icons.tune_rounded, title: l.t('title.settings')),
            const SizedBox(height: 18),
            GlassCard(
              strong: true,
              child: Row(children: [
                Container(
                  width: 54,
                  height: 54,
                  decoration: BoxDecoration(gradient: AppColors.brandGradient, borderRadius: BorderRadius.circular(18)),
                  child: const Icon(Icons.person_rounded, color: Colors.white, size: 28),
                ),
                const SizedBox(width: 14),
                Expanded(
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text('WEATHERVIO User', style: TextStyle(fontSize: 17, fontWeight: FontWeight.w700, color: AppColors.ink)),
                    const SizedBox(height: 2),
                    Text(l.t('set.allFeaturesFree'), style: TextStyle(fontSize: 12.5, color: AppColors.accent)),
                  ]),
                ),
              ]),
            ),
            const SizedBox(height: 18),
            _section(l.t('set.preferences')),
            GlassCard(
              padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 4),
              child: Column(children: [
                _UnitsTile(units: units, onChange: (u) => ref.read(unitsProvider.notifier).set(u)),
                _divider(),
                _tile(Icons.translate_rounded, l.t('set.language'), trailing: langName, onTap: () => _pickLanguage(context, ref)),
                _divider(),
                _tile(Icons.palette_outlined, l.t('set.appearance'), trailing: _themeLabel(l, themeMode), onTap: () => _pickTheme(context, ref)),
                _divider(),
                _tile(Icons.notifications_none_rounded, l.t('set.notifications'),
                    trailing: l.t('set.smartAlerts'), onTap: () => _enableNotifications(context, ref)),
                _divider(),
                _tile(Icons.widgets_outlined, l.t('set.addWidget'), onTap: () => showWidgetPreview(context, ref)),
                _divider(),
                _tile(Icons.location_on_outlined, l.t('set.savedLocations'), trailing: '${recents.length}', onTap: () => showCitySearch(context)),
              ]),
            ),
            const SizedBox(height: 18),
            _section(l.t('sec.centers')),
            GlassCard(
              padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 4),
              // Fifteen hand-written rows, each repeating a glyph, an l10n key and a
              // route that view_links.dart already holds — and the one place where the
              // list and the view it opens could drift apart on the name. Generated
              // now, in the enum's own order.
              child: Column(children: [
                // The map is a TAB, not a pushed view: it is reached sideways, so it
                // cannot come out of the same table.
                _tile(Icons.public_rounded, l.t('center.cities'),
                    onTap: () => Navigator.of(context)
                        .push(MaterialPageRoute(builder: (_) => const CitiesScreen()))),
                for (final v in AppView.values) ...[
                  _divider(),
                  _tile(v.icon, l.t(v.titleKey), onTap: () => v.open(context)),
                ],
              ]),
            ),
            const SizedBox(height: 18),
            _section(l.t('sec.about')),
            GlassCard(
              padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 4),
              child: Column(children: [
                _tile(Icons.privacy_tip_outlined, l.t('set.privacy'), onTap: () => _showPrivacy(context)),
                _divider(),
                _tile(Icons.wifi_tethering_rounded, l.t('diag.title'), onTap: () => showConnectionSheet(context)),
                _divider(),
                _tile(Icons.info_outline_rounded, l.t('set.about'), trailing: 'v${ref.watch(appVersionProvider).asData?.value ?? ''}'),
              ]),
            ),
            const SizedBox(height: 18),
            Center(
              child: Text('WEATHERVIO · Weather Intelligence\nData by Open-Meteo · MET Norway · DWD · NOAA · ECCC · FMI',
                  textAlign: TextAlign.center, style: TextStyle(fontSize: 12, color: AppColors.inkDim.withValues(alpha: 0.8), height: 1.5)),
            ),
          ],
        ),
      ),
      ),
    );
  }

  /// Asks the OS for notification permission (Android 13+/iOS). On platforms
  /// or builds without delivery (web, or the no-op service), this is a safe
  /// no-op that reports "off". Wired to the previously-inert Notifications tile.
  Future<void> _enableNotifications(BuildContext context, WidgetRef ref) async {
    final l = context.l10n;
    final messenger = ScaffoldMessenger.of(context);
    final granted = await ref.read(notificationServiceProvider).requestPermission();
    if (!context.mounted) return;
    messenger.showSnackBar(SnackBar(
      content: Text(granted ? l.t('set.smartAlerts') : l.t('set.notifications')),
      behavior: SnackBarBehavior.floating,
    ));
  }


  void _pickLanguage(BuildContext context, WidgetRef ref) {
    final l = context.l10n;
    final current = ref.read(localeProvider)?.languageCode;
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => GlassCard(
        strong: true,
        radius: 28,
        padding: const EdgeInsets.fromLTRB(12, 16, 12, 24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(width: 40, height: 4, decoration: BoxDecoration(color: AppColors.border, borderRadius: BorderRadius.circular(2))),
            const SizedBox(height: 10),
            SectionHeading(l.t('set.language'), top: Sp.sm),
            Flexible(
              child: ListView(
                shrinkWrap: true,
                children: [
                  _langOption(context, ref, null, l.t('set.system'), current == null),
                  ...AppLocalizations.supportedCodes.map((c) =>
                      _langOption(context, ref, c, AppLocalizations.languageNames[c]!, current == c)),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _langOption(BuildContext context, WidgetRef ref, String? code, String name, bool active) {
    final flag = code == null ? '🌐' : flagEmoji(AppLocalizations.languageCountry[code] ?? '');
    return ListTile(
      onTap: () {
        ref.read(localeProvider.notifier).setLanguage(code);
        Navigator.of(context).pop();
      },
      leading: Text(flag, style: const TextStyle(fontSize: 22)),
      title: Text(name, style: TextStyle(fontSize: 15, color: AppColors.ink, fontWeight: active ? FontWeight.w700 : FontWeight.w400)),
      trailing: active ? Icon(Icons.check_rounded, color: AppColors.primary) : null,
    );
  }

  String _themeLabel(AppLocalizations l, ThemeMode m) => switch (m) {
        ThemeMode.light => l.t('set.themeLight'),
        ThemeMode.dark => l.t('set.themeDark'),
        ThemeMode.system => l.t('set.system'),
      };

  void _pickTheme(BuildContext context, WidgetRef ref) {
    final l = context.l10n;
    final current = ref.read(themeModeProvider);
    showModalBottomSheet(
      context: context,
      backgroundColor: Colors.transparent,
      builder: (_) => GlassCard(
        strong: true,
        radius: 28,
        padding: const EdgeInsets.fromLTRB(12, 16, 12, 24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(width: 40, height: 4, decoration: BoxDecoration(color: AppColors.border, borderRadius: BorderRadius.circular(2))),
            const SizedBox(height: 10),
            SectionHeading(l.t('set.appearance'), top: Sp.sm),
            _themeOption(context, ref, ThemeMode.system, Icons.brightness_auto_rounded, l.t('set.system'), current == ThemeMode.system),
            _themeOption(context, ref, ThemeMode.light, Icons.light_mode_rounded, l.t('set.themeLight'), current == ThemeMode.light),
            _themeOption(context, ref, ThemeMode.dark, Icons.dark_mode_rounded, l.t('set.themeDark'), current == ThemeMode.dark),
          ],
        ),
      ),
    );
  }

  Widget _themeOption(BuildContext context, WidgetRef ref, ThemeMode mode, IconData icon, String name, bool active) => ListTile(
        onTap: () {
          ref.read(themeModeProvider.notifier).setMode(mode);
          Navigator.of(context).pop();
        },
        leading: Icon(icon, color: active ? AppColors.primary : AppColors.inkDim),
        title: Text(name, style: TextStyle(fontSize: 15, color: AppColors.ink, fontWeight: active ? FontWeight.w700 : FontWeight.w400)),
        trailing: active ? Icon(Icons.check_rounded, color: AppColors.primary) : null,
      );

  void _showPrivacy(BuildContext context) {
    final l = context.l10n;
    showDialog<void>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: AppColors.surface,
        title: Text(l.t('set.privacy')),
        content: Text(l.t('set.privacyBody'), style: TextStyle(fontSize: 13.5, height: 1.45, color: AppColors.inkSoft)),
        actions: [TextButton(onPressed: () => Navigator.of(ctx).pop(), child: Text(MaterialLocalizations.of(ctx).okButtonLabel))],
      ),
    );
  }

  Widget _section(String t) => SectionHeading(t, top: 0);

  Widget _divider() => Divider(color: AppColors.border, height: 1, indent: 56);

  Widget _tile(IconData icon, String title, {String? trailing, VoidCallback? onTap}) => ListTile(
        onTap: onTap,
        leading: Icon(icon, color: AppColors.inkSoft, size: 22),
        title: Text(title, style: TextStyle(fontSize: 14.5, color: AppColors.ink)),
        trailing: Row(mainAxisSize: MainAxisSize.min, children: [
          if (trailing != null) Text(trailing, style: TextStyle(fontSize: 12.5, color: AppColors.inkDim)),
          const SizedBox(width: 4),
          Builder(
            builder: (context) => Icon(
              Directionality.of(context) == TextDirection.rtl ? Icons.chevron_left_rounded : Icons.chevron_right_rounded,
              color: AppColors.inkDim,
              size: 20,
            ),
          ),
        ]),
      );
}

class _UnitsTile extends StatelessWidget {
  final UnitSystem units;
  final ValueChanged<UnitSystem> onChange;
  const _UnitsTile({required this.units, required this.onChange});

  @override
  Widget build(BuildContext context) {
    return ListTile(
      leading: Icon(Icons.straighten_rounded, color: AppColors.inkSoft, size: 22),
      title: Text(context.l10n.t('set.units'), style: TextStyle(fontSize: 14.5, color: AppColors.ink)),
      trailing: Container(
        padding: const EdgeInsets.all(3),
        decoration: BoxDecoration(color: AppColors.background, borderRadius: BorderRadius.circular(10)),
        child: Row(mainAxisSize: MainAxisSize.min, children: [
          _seg('°C', units == UnitSystem.metric, () => onChange(UnitSystem.metric)),
          _seg('°F', units == UnitSystem.imperial, () => onChange(UnitSystem.imperial)),
        ]),
      ),
    );
  }

  Widget _seg(String label, bool active, VoidCallback onTap) => GestureDetector(
        onTap: onTap,
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
          decoration: BoxDecoration(color: active ? AppColors.primary : Colors.transparent, borderRadius: BorderRadius.circular(8)),
          child: Text(label, style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: active ? Colors.white : AppColors.inkDim)),
        ),
      );
}
