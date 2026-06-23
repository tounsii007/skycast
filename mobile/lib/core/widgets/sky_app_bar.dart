import 'package:flutter/material.dart';
import '../theme/app_colors.dart';

/// Standard header for the secondary (pushed) screens: a transparent app bar
/// with a localized back button. Replaces the seven byte-identical AppBars that
/// used to live in each weather-center screen.
class SkyAppBar extends StatelessWidget implements PreferredSizeWidget {
  final String title;
  final List<Widget>? actions;
  const SkyAppBar(this.title, {super.key, this.actions});

  @override
  Size get preferredSize => const Size.fromHeight(kToolbarHeight);

  @override
  Widget build(BuildContext context) => AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(
          icon: Icon(Icons.arrow_back_rounded, color: AppColors.ink),
          tooltip: MaterialLocalizations.of(context).backButtonTooltip,
          onPressed: () => Navigator.of(context).pop(),
        ),
        title: Text(title,
            style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: AppColors.ink)),
        actions: actions,
      );
}
