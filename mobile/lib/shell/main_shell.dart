import 'dart:ui';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../core/l10n/app_localizations.dart';
import '../core/theme/app_colors.dart';
import '../features/home/presentation/home_screen.dart';
import '../features/cities/presentation/cities_screen.dart';
import '../features/ai/presentation/ai_screen.dart';
import '../features/explore/presentation/explore_screen.dart';
import '../features/profile/presentation/profile_screen.dart';
import '../features/weather/presentation/providers/weather_providers.dart';
import 'nav_provider.dart';

class MainShell extends ConsumerStatefulWidget {
  const MainShell({super.key});

  @override
  ConsumerState<MainShell> createState() => _MainShellState();
}

class _MainShellState extends ConsumerState<MainShell> {
  static const _screens = [
    HomeScreen(),
    CitiesScreen(), // the unified weather map (radar + clouds + temp + wind × 8 basemaps)
    AiScreen(),
    ExploreScreen(),
    ProfileScreen(),
  ];

  @override
  void initState() {
    super.initState();
    // On open: detect the precise current location and show its weather.
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;
      final lang = Localizations.localeOf(context).languageCode;
      ref.read(selectedPlaceProvider.notifier).autoLocate(lang);
    });
  }

  @override
  Widget build(BuildContext context) {
    final index = ref.watch(navIndexProvider);
    return Scaffold(
      extendBody: true,
      backgroundColor: AppColors.background,
      // IndexedStack keeps all tabs alive for instant switching; TickerMode
      // mutes the off-screen tabs' animations (weather background, compass) so
      // only the visible tab spends frames/battery.
      body: IndexedStack(
        index: index,
        children: [
          for (var i = 0; i < _screens.length; i++)
            TickerMode(enabled: index == i, child: _screens[i]),
        ],
      ),
      bottomNavigationBar: const _GlassNavBar(),
    );
  }
}

class _NavItem {
  final IconData icon;
  final String label;
  const _NavItem(this.icon, this.label);
}

class _GlassNavBar extends ConsumerWidget {
  const _GlassNavBar();

  static const _items = [
    _NavItem(Icons.home_rounded, 'nav.home'),
    _NavItem(Icons.radar_rounded, 'nav.radar'),
    _NavItem(Icons.auto_awesome_rounded, 'nav.ai'),
    _NavItem(Icons.explore_rounded, 'nav.explore'),
    _NavItem(Icons.person_rounded, 'nav.profile'),
  ];

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final index = ref.watch(navIndexProvider);
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 0, 16, 14),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(26),
        child: BackdropFilter(
          filter: ImageFilter.blur(sigmaX: 24, sigmaY: 24),
          child: Container(
            height: 68,
            decoration: BoxDecoration(
              gradient: LinearGradient(
                begin: Alignment.topCenter,
                end: Alignment.bottomCenter,
                colors: [
                  (AppColors.isLight ? Colors.white : AppColors.surfaceHi).withValues(alpha: AppColors.isLight ? 0.95 : 0.86),
                  AppColors.surface.withValues(alpha: AppColors.isLight ? 0.82 : 0.70),
                ],
              ),
              borderRadius: BorderRadius.circular(26),
              border: Border.all(color: AppColors.borderStrong),
              boxShadow: [
                BoxShadow(
                  color: AppColors.isLight ? const Color(0x1A143A6B) : const Color(0x66020610),
                  blurRadius: AppColors.isLight ? 22 : 30,
                  offset: const Offset(0, 12),
                ),
              ],
            ),
            child: Row(
              children: List.generate(_items.length, (i) {
                final item = _items[i];
                final active = index == i;
                final isCenter = i == 2;
                return Expanded(
                  child: Semantics(
                    button: true,
                    selected: active,
                    label: context.l10n.t(item.label),
                    excludeSemantics: true,
                    child: GestureDetector(
                    behavior: HitTestBehavior.opaque,
                    onTap: () {
                      HapticFeedback.selectionClick();
                      ref.read(navIndexProvider.notifier).set(i);
                    },
                    child: isCenter
                        ? _centerItem(active)
                        : AnimatedContainer(
                            duration: const Duration(milliseconds: 220),
                            curve: Curves.easeOut,
                            margin: const EdgeInsets.symmetric(horizontal: 6, vertical: 9),
                            decoration: BoxDecoration(
                              color: active ? AppColors.primary.withValues(alpha: 0.13) : Colors.transparent,
                              borderRadius: BorderRadius.circular(16),
                            ),
                            child: Column(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                Icon(item.icon, size: 22, color: active ? AppColors.primary : AppColors.inkDim),
                                const SizedBox(height: 3),
                                Text(context.l10n.t(item.label),
                                    // ~59 px per tab at 390 px wide. 'Entdecken' needs
                                    // 51, Greek 'Εξερεύνηση' 57 — the tightest place in
                                    // the app was the only label with no limit.
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: TextStyle(fontSize: 10, fontWeight: active ? FontWeight.w700 : FontWeight.w500, color: active ? AppColors.primary : AppColors.inkDim)),
                              ],
                            ),
                          ),
                    ),
                  ),
                );
              }),
            ),
          ),
        ),
      ),
    );
  }

  Widget _centerItem(bool active) {
    return Center(
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 250),
        width: 50,
        height: 50,
        decoration: BoxDecoration(
          shape: BoxShape.circle,
          gradient: AppColors.brandGradient,
          boxShadow: [
            BoxShadow(color: AppColors.primary.withValues(alpha: active ? 0.6 : 0.3), blurRadius: active ? 22 : 12, spreadRadius: 1),
          ],
        ),
        child: const Icon(Icons.auto_awesome_rounded, color: Colors.white, size: 24),
      ),
    );
  }
}
