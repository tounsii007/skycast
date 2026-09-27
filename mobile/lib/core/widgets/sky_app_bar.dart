import 'package:flutter/material.dart';
import '../theme/app_colors.dart';

/// A transparent app bar with a localized back button, for the two pushed screens
/// that cannot use [ViewScaffold] because their filter row has to stay put while
/// the list under it scrolls.
///
/// [title] may be null: those screens carry their name in a [ViewHeader] below the
/// bar instead, and printing it twice would be the one thing worse than not
/// printing it at all.
class SkyAppBar extends StatelessWidget implements PreferredSizeWidget {
  final String? title;
  final List<Widget>? actions;
  const SkyAppBar({super.key, this.title, this.actions});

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
        title: title == null
            ? null
            : Text(title!,
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: AppColors.ink)),
        actions: actions,
      );
}
