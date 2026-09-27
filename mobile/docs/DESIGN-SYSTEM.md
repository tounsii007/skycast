# The view design system (`lib/core/design/`)

Every view is built from the same handful of parts, so a reader learns each shape once
and a new view inherits the rhythm instead of inventing one. These are the mobile
counterparts of the web app's `ViewTitle` / `IconTile` / `Notice` / `metric-tile`
building blocks — same rules, Flutter idiom.

Guarded by `test/ui_consistency_guard_test.dart` (a source ratchet) and covered by
`test/design_system_test.dart` and `test/glyph_test.dart`.

## The parts

| Part | File | Use it for |
|---|---|---|
| `Sp` / `Rd` / `Mo` | `tokens.dart` | spacing, corner radii, durations |
| `ViewScaffold` | `view_scaffold.dart` | the frame of a pushed view: head, backdrop, back button, gutter, pull-to-refresh |
| `ViewHeader` | `view_scaffold.dart` | the head alone, for a view that owns its own scroll (a sticky filter row) |
| `SectionHeading` | `section_heading.dart` | the heading above a group of cards, with an optional `trailing` action and `sub` line |
| `CardHeading` | `section_heading.dart` | the heading inside a card (no outer padding — the card's own is enough) |
| `IconTile` | `icon_tile.dart` | a tinted rounded square holding one icon, five sizes, `solid` and `outlined` variants |
| `IconAction` | `icon_tile.dart` | a tappable `IconTile` with a ≥44 px target, a ripple and a required `label` |
| `GlyphTile` / `glyphFor` | `glyph.dart` | an `IconTile` for an emoji icon key that the domain produced |
| `MetricTile` / `MetricGrid` | `metric_tile.dart` | one measured value; two to a row, a lone last tile takes the full width |
| `Notice` | `notice.dart` | a caveat or aside, in four tones |
| `FreshnessNote` | `notice.dart` | the "where these numbers come from" line, last on the page |
| `SkeletonBlocks` | `../widgets/skeleton.dart` | the waiting state **inside** a `ViewScaffold` (no nested scroll view) |

## The rules, and why

**Headings are set as written.** Not upper-cased, no wide tracking on small text.
Capitals defeat word-shape reading, some screen readers spell them out, and a good
number of the 34 languages this app ships have no case to shout in — for those the
"eyebrow" simply vanished. The web app dropped the same device.

**A card heading carries no icon.** It names a region of the page; a value's own glyph
belongs on the value. Keeping them distinct is what lets the eye tell the two apart.

**Two metric tiles to a row at phone width.** Three columns leaves ~100 px per tile at
390 px: enough for the number, not for its label, which then truncated in every
language but English. A grid that ends in a hole looks like a rendering fault, so an
odd last tile stretches instead.

**Emoji are keys, not pictures.** `Recommendation.icon` and `WeatherAlert.icon` are
compared against a fixture shared with the web app — they are the parity contract, and
the official-warnings feed sends its own. So they stay, and the view looks them up with
`GlyphTile`. An emoji in a `Text` is painted by the system emoji font: it ignores the
theme and the text colour, it is a different picture on every OS, and it has no
accessible name. An unknown key resolves to a warning glyph, never to nothing.

**A tint is a closure, not a constant.** `AppColors` delegates to whichever palette is
active, so a `const Color` captured at declaration freezes the dark theme. Widgets that
paint with `AppColors` cannot be `const` either.

**The page title appears once.** `ViewScaffold`'s bar is invisible until the reader
scrolls, then fades in with the view's name; the big title in the head and the bar
title are never both on screen, and the bar title is hidden from the screen reader
while the real heading is showing.

**A colour on body text is a cost.** `Notice` tints the icon and the frame and sets a
paragraph in `ink`; only a one-line banner earns the tint. `ink-dim` holds AA at full
opacity only — never fade it.

## Adding a view

```dart
return ViewScaffold(
  icon: Icons.eco_rounded,                       // the tile the settings list uses to reach it
  title: l.t('title.airQuality'),
  description: l.t('sub.airQuality'),            // one sentence on what it answers
  tint: AppColors.success,                       // the group's colour
  backgroundKind: weatherKind(fc.current.weatherCode),
  backgroundIsDay: fc.current.isDay,
  onRefresh: () async { … },                     // omit when there is nothing to re-fetch
  children: async.when(
    loading: () => const [SkeletonBlocks()],
    error: (e, st) => [ErrorRetry(onRetry: …)],
    data: (d) => <Widget>[ … ],
  ),
);
```

A view that needs a row to stay put while its list scrolls keeps its own `Scaffold` with
`SkyAppBar()` (titleless) and puts `ViewHeader(...)` in its fixed top — that is what
`countries_screen` does.

## Where it stands

Fourteen views use `ViewScaffold`; `countries_screen` and the map view are the named
exceptions. 18 `SectionHeading`, 21 `CardHeading`, 11 `IconTile`/`IconAction`,
8 `GlyphTile` call sites. Landed as v1.55.0–v1.55.6.

**Open, measured, not yet done:** roughly 35 text spots sit below 10 px, four of them at
8–8.5 px (`metric_tiles`, `recommendations_panel`, `longrange_screen`, `charts`). That
is a legibility floor worth its own pass — the numbers are in the session notes rather
than guessed.
