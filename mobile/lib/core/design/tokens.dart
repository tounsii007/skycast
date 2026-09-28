/// Layout scale shared by every view.
///
/// Before this file the app carried thirty distinct corner radii and nine card
/// paddings — each screen had picked its own. The values below are the ones that
/// already dominated the codebase, promoted to names so a new view inherits the
/// rhythm instead of inventing one. The web app expresses the same scale in
/// Tailwind tokens; these are its Flutter counterpart.
library;

import 'package:flutter/widgets.dart';

/// Spacing steps. [gutter] is the horizontal page margin every scrolling view
/// uses, so cards line up across screens.
abstract class Sp {
  static const double xs = 4;
  static const double sm = 8;
  static const double md = 12;
  static const double lg = 16;
  static const double xl = 20;
  static const double xxl = 28;

  /// Page margin left/right.
  static const double gutter = 16;

  /// Gap between two stacked cards.
  static const double cardGap = 14;

  /// Bottom padding that clears the floating glass nav bar.
  static const double navClearance = 120;
}

/// Corner radii. [card] is [GlassCard]'s default; [tile] fits the small
/// metric/pollutant tiles, [chip] the pills and [pill] anything fully rounded.
abstract class Rd {
  static const double chip = 10;
  static const double tile = 14;

  /// The top pair of a bottom sheet's corners. The value five of the seven sheets
  /// had already chosen by hand, and the one Material 3 uses.
  static const double sheet = 28;
  static const double card = 26;
  static const double pill = 999;
}

/// A fixed height that grows with the reader's font setting.
///
/// A horizontal strip has to declare a height — its children have no other way to know
/// one — but a height written as a number stops being right the moment someone raises
/// the system font scale. The hour strip on the overview overflowed by 3 px at 1.15x
/// and by 79 px at 2.0x, one step above the default being enough.
///
/// The cap matters as much as the scaling: past about 1.8x the strip would eat the
/// screen, and a reader at that setting is better served by a tall-but-bounded row than
/// by a card that pushes everything else out of view.
double scaledHeight(BuildContext context, double base, {double cap = 1.8}) {
  final factor = MediaQuery.textScalerOf(context).scale(base) / base;
  return base * (factor < 1 ? 1 : (factor > cap ? cap : factor));
}

/// Motion. The entrance stagger is what makes a list of cards read as one
/// gesture rather than nine independent pop-ins.
abstract class Mo {
  static const Duration fast = Duration(milliseconds: 180);
  static const Duration base = Duration(milliseconds: 260);
  static const Duration slow = Duration(milliseconds: 360);

  /// Delay between two staggered siblings.
  static const Duration stagger = Duration(milliseconds: 55);
}
