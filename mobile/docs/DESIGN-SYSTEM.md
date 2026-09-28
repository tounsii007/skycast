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
| `ViewHeader` | `view_scaffold.dart` | the head alone, for a view that owns its own scroll (a sticky filter row); `brand` for the app's own mark, `trailing` for a badge |
| `SheetScaffold` / `showAppSheet` | `sheet_scaffold.dart` | the frame of a bottom sheet: glass surface, top-only corners, grab handle, safe area, keyboard inset |
| `SectionHeading` | `section_heading.dart` | the heading above a group of cards, with an optional `trailing` action and `sub` line |
| `CardHeading` | `section_heading.dart` | the heading inside a card (no outer padding — the card's own is enough) |
| `IconTile` | `icon_tile.dart` | a tinted rounded square holding one icon, five sizes, `solid`, `outlined` and `brand` variants |
| `IconAction` | `icon_tile.dart` | a tappable `IconTile` with a ≥44 px target, a ripple and a required `label` |
| `GlyphTile` / `glyphFor` | `glyph.dart` | an `IconTile` for an emoji icon key that the domain produced |
| `MetricTile` / `MetricGrid` | `metric_tile.dart` | one measured value; two to a row, a lone last tile takes the full width |
| `ExploreMore` | `explore_more.dart` | the card that closes a view: where to go from here |
| `AppView` / `relatedTo` | `../../shell/view_links.dart` | the one table of a view's glyph, name, colour, route and neighbours |
| `Pill` | `pill.dart` | a short tinted badge: a band, a severity, a count, a source |
| `SegmentedRow` | `segmented_row.dart` | mutually exclusive choices in one track |
| `SelectChip` | `select_chip.dart` | one choice in a scrolling row of them |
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

**No view is a dead end.** `ExploreMore` closes each one with three curated
neighbours from `shell/view_links.dart` — the single table that knows a view's glyph,
name key, colour and route. The settings list is generated from the same table, so a
link and its destination cannot disagree about the name. Order at the foot of a page:
the explore card, then the freshness note.

## Where it stands

Thirteen views use `ViewScaffold` — every screen the app pushes. Four more take
`ViewHeader` without the frame, and each has a reason: the country list, the explore hub
and the settings page all keep a head that must stay put while a list scrolls under it,
and the copilot is a chat whose composer is pinned to the bottom. The map tab is the only
screen with no head at all, which is the point of a full-bleed map. Thirteen views close
with `ExploreMore`, and `screen_states_test` pumps each of them in the FAILED state to
prove the way out survives there. All seven bottom sheets take `SheetScaffold`.

Landed as v1.55.0–v1.58.7 in thirty-three iterations;
`test/ui_consistency_guard_test.dart` holds eighteen rules, and the whole suite is
870 tests.

What the guard forbids, in one list: shouted headings, eyebrow letter-spacing under
12 px, `SectionLabel`, emoji painted as text, text under 10 px, a hand-built icon tile,
a hand-built notice box, a hand-built status pill, a hand-built sheet or grab handle, a
tile that measures the screen to guess its own width, a raw `Color` used as a text or
icon colour, space measured from the left or the right instead of the start or the end, a
bare `GestureDetector` where a button belongs, and a migrated view keeping its own app
bar or backdrop. Four more rules run the other way and check the replacements are
actually in use — a guard that only forbids would pass on an app with no headings at all.

**Every tap target is a button.** Not a `GestureDetector` around a `Container`: that
gives no ripple, no pressed state and no button role, so a screen reader reads the
control as a caption. Reach for `IconAction`, `SelectChip`, `SegmentedRow` or
`GlassCard(onTap:)` first; where none fits, `Semantics(button: true, label: …)` around
an `InkWell`, with at least 40 px of height. The exceptions — chart drags, map pins,
the nav bar — are named in the guard with reasons.

**Ten pixels is the floor.** Thirteen labels sat between 8 and 9.5 px — a compass letter
at 8, a tone badge at 8.5, a row of dates at 8.5 — and are now at 10, guarded. The chart
widget's axis labels are exempt: their scaling is argued for in comments beside them.

## Seeing it, without a device

There is no emulator on this machine, but the app has a `web/` target, so
`flutter run -d web-server --web-port 8099` renders it in a browser and the views can
be looked at rather than only tested. Two things to know before trying:

* **Every API call is blocked by CORS** from a browser origin (`weathervio.com` sends no
  `Access-Control-Allow-Origin` for `localhost`). The data branches therefore cannot be
  reached that way — what you can check is the chrome: the head, the bar, the error and
  empty states, the navigation, both themes.
* **Synthetic clicks do not reach the Flutter canvas.** Browser automation's click lands
  on the `<flutter-view>` element and stops there. Dispatching the pointer sequence
  yourself does work:

  ```js
  const t = document.elementFromPoint(x, y);
  for (const type of ['pointerdown','mousedown','pointerup','mouseup','click'])
    t.dispatchEvent(new PointerEvent(type, {bubbles:true, cancelable:true, composed:true,
      clientX:x, clientY:y, pointerId:1, pointerType:'mouse', isPrimary:true, button:0,
      buttons:type.endsWith('down')?1:0}));
  ```

  Scrolling needs a `WheelEvent` dispatched the same way.

Checked this way on v1.56.1: the settings head, its sentence-case section headings and
the generated centre list all render as intended, and a pushed view shows the back
button, the tinted tile, the large title, the description and the shared error state in
one frame.
