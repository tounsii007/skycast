/// Layout scale shared by every view.
///
/// Before this file the app carried thirty distinct corner radii and nine card
/// paddings — each screen had picked its own. The values below are the ones that
/// already dominated the codebase, promoted to names so a new view inherits the
/// rhythm instead of inventing one. The web app expresses the same scale in
/// Tailwind tokens; these are its Flutter counterpart.
library;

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
  static const double sheet = 20;
  static const double card = 26;
  static const double pill = 999;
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
