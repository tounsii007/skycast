# Changelog

## 1.58.0
- **The map's basemaps come from Esri instead of CARTO.** CARTO has required an API key
  since 2026 and answers a keyless request with a tile stamped "API KEY REQUIRED" — at
  status 200, so nothing counted an error and nothing reached a log; only the user saw the
  stamp tiled across the map. Measured 27.09.2026: `dark_nolabels` over the Atlantic (z3)
  and over Berlin (z6) came back byte-identical, 2.513 B each. The dark and light styles
  were affected whole, as were the labels over satellite, ocean and the NASA pass, and the
  thumbnails in the style picker drew the same addresses. The web app had already switched
  (web v1.35.27); the app was left behind.
- **Esri (ArcGIS Online) carries all of it now** — the same key-less source the satellite,
  streets, terrain, ocean and NatGeo styles already used: `Canvas/World_(Dark|Light)_Gray_Base`
  with its `_Reference` labels, and `Reference/World_Boundaries_and_Places` over imagery.
- **`retinaMode` and `subdomains` are gone from the map.** No provider left has an `{s}` or
  `{r}` placeholder, and `retinaMode: true` on a template without `{r}` is *simulated* retina
  in flutter_map: it takes a zoom level off the layer and upscales the coarser tile. The
  labels layer had it hard-wired, which was right for CARTO and would have been quietly wrong
  for Esri.
- The addresses now live in `features/cities/domain/basemaps.dart`, the one place a basemap
  address is built, next to the measurement behind the z16 cap on the canvas styles.
- The tile probe in `backend_health` asked the streamer for a CARTO tile — a dependency the
  app no longer has, and one the 200 would never have let it report. It uses the Esri z0
  world tile.
- `basemap_no_carto_test.dart` holds all of it: no file under `lib/` builds a cartocdn
  address, every template points at one of the two key-less hosts, Esri templates keep the
  `{z}/{y}/{x}` order (a swapped one answers 200 with the wrong square of the world), and the
  map wires neither retina nor subdomains.

## 1.57.2
- **Two exemptions in the button guard were not exemptions.** Writing the list in iter 25,
  the map's basemap picker and the outlook's country grid were waved through as "positioned
  on a canvas". That holds for the two map pins and for nothing else here: these are ordinary
  widget lists — eight style thumbnails and a grid of country flags — both without a button
  role and without "one of many". Both now carry `inMutuallyExclusiveGroup`, `selected` and a
  name: the style name for the basemaps, the country code for the flags, which a flag alone
  does not give a screen reader. `outlook_screen` drops out of the exemption list entirely,
  and `cities_screen` now states what was meant — the two pins whose hit area comes from the
  marker layer.

## 1.57.1
- The design-system doc on the end state: the button rule and the numbers — fourteen views in
  the frame, thirteen with an exit, thirteen guard rules, 838 tests, v1.55.0 to v1.57.1 in
  twenty-five iterations.

## 1.57.0
- **Every tap target is a button.** The last three: the home screen's place picker (the
  most-tapped element in the app — a screen reader read the place name as a caption), the two
  rating buttons of the forecast feedback, and the radar player's speed button (28 px, now 40).
- That makes a guard rule possible that would not have held before: a bare
  `GestureDetector(onTap:)` in a view is a finding. What is left stands with its reason in
  `_gesturesNotButtons` — `charts.dart` reads a drag along its own axis to move a reading,
  where there is no button to name, and the map and outlook place pins on a canvas.

## 1.56.12
- **The copilot's eight suggestion chips** are `SelectChip.action` — a variant where
  `selected` is null, so the state is absent from the accessibility node altogether: "not
  selected" is a statement about a group, and an action is in none.
- **The copilot's send button** — the one control a reader has to find in that view — had
  neither a button role nor a ripple.
- **The map's five layer icons** carried a tooltip and nothing else: no name, no "one of
  five", no indication which one is on. The target went from 34 px to 40.
- The test bit back immediately, as it should: the taller chips overflowed the copilot by
  46 px. A component does not bring its own outer padding — the row sets it.

## 1.56.11
- **The two chip rows in Explore** — categories and sorting — were the same thing twice, with
  two radii and two accent colours, both a GestureDetector around a Container: no ripple, no
  pressed state, no "selected" for a screen reader, and a target of about 29 px. Now
  `SelectChip`, deliberately a third component beside Pill and SegmentedRow: a pill states a
  fact and takes no tap, a segmented row shares one track and one width, and these scroll
  sideways at the width of their own label.
- It is `SelectChip` and not `ChoiceChip` because Material already exports that name — an
  ambiguous import is the more expensive choice than a slightly unusual word.

## 1.56.10
- Four more tap targets get a role and a size: the two place fields in Compare (a
  GestureDetector around a GlassCard did not add a button role, a ripple and haptics — it took
  the card's own away), "Ask the copilot" on the home screen, the outlook's country picker (a
  screen reader read the flag, the code and a caret as three things; now one button named
  "Country: DE"), and the outlook's day picker as a `SegmentedRow` with `expanded: false`,
  since it sits beside the country button and has no width of its own to share.

## 1.56.9
- The "use my location" button over the weather map was a GestureDetector around a glass
  surface: no ripple, no tooltip, no button role, and an image for a label. A control whose
  only label is a symbol cannot be operated with a screen reader at all. Now named through
  `lbl.useMyLocation`, with a tooltip, a ripple and 44 px instead of 42.

## 1.56.8
- **The units switch is a button**, in both places it appears — the most-used toggle in the
  app, and neither was properly operable. In settings, °C/°F were two GestureDetectors around
  two Containers with a target about 29 px high; now the same `SegmentedRow` as the history
  window and the outlook's layer picker. On the home screen it was a 38-px Container without a
  button role — the text said which unit was active, but a screen reader read a label with no
  control. Now `Semantics` with button, label and value, a ripple, and 44 px: the same height
  as the search button beside it.

## 1.56.7
- **The last fixed aspect ratio in a grid.** The home screen's five metric tiles sat in a
  `GridView.count` with `childAspectRatio: 1.95`, so the height was computed from the width: a
  label that wrapped, or an enlarged system font, had nowhere to go, and the fifth tile left a
  hole beside it — exactly the shape that reads as a render fault. `MetricGrid` measures each
  row against its content and gives a single last tile the full width. `GridView.count` is now
  left in one place, the outlook's flag grid, where a fixed grid is right.

## 1.56.6
- "No dead end" is measured over thirteen views instead of asserted: each is pumped in its
  FAILED state — the network answers 404, the body is a single error card — and must still
  show its ExploreMore card with three ways out. The outlook had to be asked separately: it
  reads its cities from an asset, so the stubbed 404 never reaches it, and its failure is
  induced through a provider override.

## 1.56.5
- **The exit hangs on the frame, not on the data branch.** The links card from iter 12 sat
  inside the `data:` branch in thirteen views, so the reader who needs it most — the one whose
  load has just failed — was the one who did not get it. `ViewScaffold` now has two slots
  behind the content: `footer` (the exit) and `note` (where the numbers come from). Both are
  rendered whatever state the children are in, and in that order, the data line closing the
  page as it does on the web.

## 1.56.4
- History's window (14/21/30 days) and the outlook's layer picker were the same track twice,
  with two different corner radii, both a GestureDetector around a Container: no ripple, no
  pressed state, no "one of several" for a screen reader, and at 8 to 9 px of vertical padding
  a target around 34 px, under every platform's minimum. `SegmentedRow<T>` gives all three
  38 px, a ripple and `inMutuallyExclusiveGroup` with `selected`, and does not fire when the
  already-selected field is tapped again — a caller that reloads on every change would
  otherwise have reloaded for nothing.

## 1.56.3
- Nine hand-built badges become `Pill`. The same short tinted mark stood nine times in the
  source with six padding combinations, three fill alphas, two radii (20 and 99, which only
  look alike because the box is low) and four font sizes between 10 and 12 — none of it a
  decision. Pill has the three shapes the code already contained: tinted (the tone carries the
  meaning, so no border with it), `dot` for a state rather than a value, and `neutral` for a
  label without severity.

## 1.56.2
- **The views were looked at, not just checked.** For thirteen iterations the safety net was
  `analyze` plus 810 tests. There is no emulator on this machine, but the app has a `web/`
  target — `flutter run -d web-server` renders it in a browser, so the head that had been
  built could be seen. Confirmed on v1.56.1: settings with tile and title in the ViewHeader,
  the section headings in sentence case, the center list GENERATED from `AppView.values` in
  the curated order with the right glyphs, and a pushed view with back button, tinted tile,
  large title, description and the shared error state in one frame. The two things anyone
  repeating this has to know are written down in DESIGN-SYSTEM.md.

## 1.56.1
- The settings list repeats nothing any more: fifteen hand-written rows, each with a glyph, an
  l10n key and a route that `shell/view_links.dart` had held since iter 12 — and the only
  place where the list and the view it opens could drift apart by NAME. Now a loop over
  `AppView.values`, whose order is the curated list order and is tested as such; seventy lines
  become thirty-six and fourteen screen imports leave `profile_screen`.
- Straightened out on the way: `AppView.countries` was missing — the countries view was in the
  settings list but reachable from no links card, the one view iter 12 overlooked — and the
  Pro view was called two different things in two places.

## 1.56.0
- **No view is a dead end any more.** From a pushed view exactly one way led onward: back, and
  then down a list in a DIFFERENT tab. Thirteen views, thirteen dead ends. Solved with one
  `ExploreMore` card rather than a tail of separate link cards, for the reason the web app's
  own probe gave: eleven cards at uniform spacing express no grouping, so a further card at
  the bottom reads as more content rather than as an exit.
- New `core/design/explore_more.dart` (ExploreMore + ExploreLink): one card, one row per
  destination, tile + name + chevron, the whole row being the tap target.
- New `shell/view_links.dart`: the ONE place that knows a view's glyph, name key and group
  colour. It had lived only in the settings list, with the same three facts stated twice.

## 1.55.10
- Two views built their own metric tile, and both grids around them were broken — in two
  different ways. Climate's five threshold tiles sat in a bare `Wrap` with no width, and a
  GlassCard with `MainAxisSize.min` measures itself against its content, so the five had five
  widths and wrapped unpredictably, differently per language. History computed
  `(MediaQuery.size.width - 32 - 20) / 3`, with the gutter as a number inside the arithmetic,
  and three tiles per row cut the label off in every language but English (`maxLines: 1,
  ellipsis` was the proof someone already knew). Both on `MetricGrid`, which divides the width
  it ACTUALLY gets.

## 1.55.9
- Seven hand-built notice boxes become `Notice`: five views built the same aside for
  themselves — a GlassCard with a tinted border, an info glyph, a 12.5-px line in ink-soft —
  with five different border alphas, and a reader who had to learn the shape five times.
  Flood keeps its box deliberately DIRECTLY under the risk band rather than at the page foot,
  because a model number that looks like a warning is the one real hazard of that feature.

## 1.55.8
- **A 10-px readability floor, 13 places.** A compass letter at 8 px, a tone badge at 8.5, a
  date line at 8.5, and ten axis and unit labels at 9 to 9.5. Below ten pixels the glyphs stop
  resolving on a phone, and it gets worse as soon as the reader has enlarged the system font.
  `charts.dart` stays exempt: its axis labels have their own scaling rules, argued right
  beside them — the same caution the web app learned at vb-chart.

## 1.55.7
- `mobile/docs/DESIGN-SYSTEM.md`: the parts, the rules WITH their reasons, the recipe for a
  new view and the state in numbers, so the next session does not have to derive again why the
  headings do not shout and why the emoji stay in the domain. It also carries the one open,
  MEASURED finding: around 35 text spots below 10 px, four of them at 8 to 8.5 — written as a
  number so it does not have to be estimated later.

## 1.55.6
- **Every view now carries the same head.** Outlook joins ViewScaffold as the thirteenth;
  Explore, Settings and Countries take the head as `ViewHeader`, because they have a tab bar
  above them or a filter row that has to stay put while 200 country cards scroll underneath.
  `SkyAppBar.title` is optional now: the two views that cannot take the frame carry their name
  in the ViewHeader, since printing it twice is the only thing worse than not printing it.
- Five hand-built icon tiles were five times the same idea with five radii and five alpha
  values — now `IconTile`, with a guard rule that a fixed-width container with a washed
  BoxDecoration and an icon for a child is an IconTile and is not hand-built again.

## 1.55.5
- Pro board and Flood in the frame, twelve views, ratchet at 12. Flood's "no modelled river
  here" case was a whole second page variant — its own ListView, a GlassCard, a grey icon —
  for a statement of fifteen words. Now a `Notice`; the wording is unchanged and stays a
  legitimate answer rather than an error.

## 1.55.4
- Climate, History, Long range, Severe and Aviation on ViewScaffold, making ten. Each carried
  the same loose description sentence in its own `Padding(bottom: 12)` above the first card —
  four different spellings of one idea. The sentence belongs to the head now, beside tile and
  title.
- The severe page's source line is a `FreshnessNote`: the same statement, but with a symbol,
  at full opacity (ink-dim only holds AA undimmed) and at the page foot, where the web app
  carries it too. The SavedDataBanner stays where it is — it says "this came off the disk",
  and that has to stand above the content, not below it.

## 1.55.3
- **One page frame.** Fourteen pushed views each built the same head for themselves: Scaffold
  + SkyAppBar(title) + WeatherBackground + ListView with a 16-px gutter, and above it, when
  the view happened to think of it, a loose grey sentence. `ViewScaffold` turns that into a
  frame — tile, large title and one sentence, plus background, back button, gutter and
  pull-to-refresh, with the bar staying invisible until you scroll and then fading in milky
  with the name. Air quality, Pollen, Analytics, Compare and the hourly table converted; each
  gets shorter and loses its own AppBar import.
- The six pollutant tiles sat in `GridView.count(crossAxisCount: 3)`. At 390 px that left
  about 100 px per tile: enough for the number, not for "µg/m³", which is why the unit was
  squashed flat in a FittedBox. Now `MetricGrid` with two columns and three rows, and the unit
  stands normally beside the number.

## 1.55.2
- **Emoji become glyphs; the keys stay.** The copilot, the derived severe hints and the
  official warning feed carry emoji as icon KEYS, and `copilot_logic_parity_test` compares
  `Recommendation.icon` against a fixture SHARED with the web app — that contract says "both
  apps recommend the same thing" and is not broken for something cosmetic. What was wrong was
  the drawing: an emoji in a `Text()` paints the system emoji font, which ignores theme and
  text colour, is a different picture on every OS and vendor version, and has no accessible
  name.
- New `core/design/glyph.dart`: `glyphFor(key)` returns glyph and tone for 50 keys and
  `GlyphTile(key)` draws it as an IconTile. The tones are closures rather than constants —
  AppColors points at the active palette, and a const Color would have frozen the dark theme.

## 1.55.1
- **Section headings in sentence case, 39 calls in 16 files.** Every section of every view
  stood in 11-px capitals with 1.6 letter-spacing. That was a style once and costs legibility
  three ways over: capitals defeat word-shape recognition, several screen readers spell them
  out letter by letter, and among this app's 34 languages there are scripts with no case to
  shout in — there the emphasis vanished without replacement. The web app dropped the same
  device.

## 1.55.0
- **A design foundation for every view.** The app carried thirty different corner radii, nine
  card paddings and fourteen hand-built page heads. `core/design/` is the shared set of parts
  the views are pulled against over the following iterations — the mobile counterpart to the
  web app's ViewTitle/IconTile/Notice: `tokens.dart` (the values that already dominated, given
  names), `IconTile` in five steps as one answer to "small picture beside a label",
  `SectionHeading`/`CardHeading` in sentence case, and `Notice` (info/warn/danger/success)
  with `FreshnessNote`.

## 1.54.0
- **Rain radar from the national weather services instead of RainViewer.** RainViewer's API
  is now for personal/educational use only, and Weathervio is ad-funded. The precip overlay
  uses the same licence-safe composites as weathervio.com (web v1.26.91): DWD, NOAA/NWS MRMS,
  ECCC/MSC and FMI, listed by `/api/radar?provider=` (observed frames only, last ~2 h) and
  streamed through the web origin's validated tile proxy `/api/tiles/radar/…`. The requests
  carry only the provider id — no location.
- **One shared 10-minute timeline** over all four services (`buildRadarTimeline`, ported from
  the web): a lagging service is hidden for a slot instead of frozen. Each layer is fenced to
  its composite box and native zoom.
- **Legend and source note follow the radar on screen** — that service's own colour scale and
  unit (mm/h or dBZ) and its licence attribution under the timeline; outside coverage there
  is no radar legend. Coverage is generated from the web registry
  (`tool/gen_radar_coverage.mjs`), guarded row-for-row against `web/src/lib/radar`.
- **Clouds is now a cloud-cover field** like the web map (the infrared satellite frames came
  from RainViewer too). The old "+nowcast" frames are gone: the radar shows observations only.
- `radar_providers_test.dart` mirrors the web coverage/timeline cases and fails if the word
  RainViewer comes back into `lib/`.

## 1.53.0
- **The same lazy ticker as v1.52.0, in the map's weather overlay.** Fixing the outlook
  heatmap named a shape rather than a bug, so the shape was worth grepping for:
  `late final AnimationController _c = AnimationController(vsync: this, ...)` reads like
  a field and behaves like a lazy getter, and the initialiser runs at the first READ.
  On calm weather the overlay draws nothing, starts nothing and returns before its
  AnimatedBuilder — so `dispose()` was the first read, and building a Ticker there
  reaches for an ancestor of an element the framework has already deactivated. Same
  assertion, same one-line fix, a different screen: this one fired on leaving the map
  on a clear day.
- The window is narrow, which is why neither of them ever looked flaky:
  `didUpdateWidget` reads the controller on every path, so a single rebuild builds it
  while the element is still alive and hides the defect completely. It needs a mount and
  an unmount with nothing in between. A test that pumps the same widget twice proves
  nothing here — the first draft of this one did exactly that and passed against the
  broken code.
- **Five more controllers now build in initState too**, though none of them was
  reachable: the animated weather icon, both chart reveals, the runway diagram and the
  wind compass were safe only because something else happened to touch the field first —
  an unconditional `build`, a `repeat()` in `initState`. That is safety that lives forty
  lines from the declaration and ends the day someone adds an early return.
- **A ratchet over the tickers, not over a ticker**
  (`animation_controller_lifecycle_test.dart`): no `late` initialiser on an
  `AnimationController` anywhere in `lib/`, plus the mount-once-then-unmount case. It
  scans the source, so it holds for the widgets that do not exist yet — which is the
  only reason the second instance was found at all.
- **The map overlay now stops when nobody is looking**, the way the heatmap does since
  v1.52.0. Rain, snow and fog have no bounded entrance animation to run out; they repeat
  for ever. Two screens with the same endless ticker should not answer the question
  differently, and a tree with one never settles.

## 1.52.0
- **The outlook map disposed of a ticker it had never built.** Its ambient particle
  layer created the animation controller lazily, and on the temperature layer — the
  one the screen opens on — nothing ever touched it. So `dispose()` was the first
  read, and building a Ticker there reaches for an ancestor of an element the
  framework has already deactivated. That assertion — "Looking up a deactivated
  widget's ancestor is unsafe" — fires in debug and in every widget test, on leaving
  the screen; in release the lookup is unchecked and quietly wires a ticker to a dead
  element instead. Neither is a thing to keep.
- **The one endless animation in the app now stops when nobody is watching.** Every
  other animated surface here uses a bounded entrance animation; this layer repeated
  for ever. It already paused on the temperature layer, which has no particles, and
  now pauses while the app is off screen too. A backgrounded phone drawing 110
  particles it cannot show is spent battery, and a tree with one endless ticker in it
  is a tree that never settles — which is why this screen had no test.
- **The first load no longer reaches for a provider from a post-frame callback.** It
  took the network client from `ref` inside that callback, and by the time the callback
  runs the element can be deactivated while `mounted` is still true — the same unsafe
  ancestor lookup, on the way out of the screen. It now captures the client during
  build, when the element is certainly alive, and checks `mounted` before its first
  `setState`.
- The grid parse joins the other six: a quoted number or a missing block costs one of
  49 sample points, not the map. It reads the same upstream forecast the sweep in
  v1.49.0 went through and was the one caller it did not reach, still on hard casts.
- **The screen that was excluded from the state tests now has them** — it renders over
  fixture cities and a country outline, and it survives an empty city list, where the
  bounding box has to come from the silhouette because there are no coordinates to
  reduce over. The stub network learned the multi-point form of the forecast endpoint
  along the way, since a coordinate LIST comes back as a list of answers.

## 1.51.0
- **Severe weather span for ever on a dead network** — the screen a user opens
  BECAUSE they expect bad weather. Like the hourly table before it, it read only the
  data case of the forecast, so a failed load and a still-loading one looked the
  same. It now says so and offers a retry.
- **A ratchet over the screens, not over a screen.** Having shipped that same defect
  twice, the rule is now a test: every screen renders an error state, every screen
  that reads `asData?.value` also looks at `hasError` somewhere, every `.when(` has
  all three branches, and a whole-screen wait is a skeleton rather than a bare
  spinner. It scans the source, so it holds for screens that do not exist yet — which
  is the only way a rule like this survives.
- The two exemptions are named rather than silently skipped: settings has no data of
  its own to fail, and the map and conversation screens wait for something that is
  not list-shaped, where a list skeleton would be the worse answer.

## 1.50.0
- **The hourly table span for ever when the forecast failed.** It read only the
  data case, so a failed load and a still-loading one looked identical and neither
  offered a way out. It now shows the same skeleton and the same retry as every
  other screen.
- **Eight screens that had no test at all now have one for each state a user can
  land on** — still loading, failed, and holding data: analytics, aviation, long
  range, the pro board, history, the hourly table, profile, and climate's two
  previously untested states. The loading and failed branches are the ones that rot
  unnoticed: they are invisible in a manual pass over a working device.
- Where a screen owns a data provider, its data state is driven through a stubbed
  network rather than a hand-built model, so the real parse is exercised too and a
  fixture drifting away from its parser fails the test.
- Settings stay reachable when the weather itself failed — it is where the user goes
  to change the place or the units that broke it — and that is now asserted.

## 1.49.0
- **A quoted number no longer takes down a screen.** Six parsers read the same
  upstream fields and only two of them tolerated `"12.3"`; being stricter on one
  screen than another for the same field was the bug, not the tolerance. They now
  share one set of readers with one rule: a value that cannot be read is MISSING,
  not fatal — a null in a column, a column shorter than its timestamps, a block
  that never arrived. Each of those is something a chart already draws as a gap.
- Leniency stops where it would invent a reading. An air-quality response with no
  `current` block is not "AQI 0, perfectly clean air"; it now fails naming the
  missing block instead of surfacing a type error from three frames deeper. Inland,
  a missing swell stays null rather than becoming a 0 m wave the pro board would
  draw as a reading, and a missing observation stays NaN rather than a 0 °C day
  every mean would average in.
- **An unreadable timestamp costs one row, not the whole screen.** Every series
  loop dropped a row it could not date by throwing; in the climate archive the row
  is now dropped from all columns at once, so the dates and the values stay aligned.

## 1.48.0
- **The data screens survive losing the network.** Climate, long range, aviation,
  the pro board and history now fall back to the last good copy of their upstream
  payloads instead of showing an error page, and each says so with a banner
  carrying the time the copy was saved — "saved data" without a timestamp leaves
  the user guessing whether they are looking at this morning or last Tuesday.
- The climate cache keys deliberately omit the date window they were fetched for.
  The window moves with the calendar, so keying on it would miss yesterday's copy
  on exactly the day the phone has no signal.
- Staleness is per screen, not one global flag: the phone can perfectly well hold
  a fresh forecast and a saved climatology at the same time, and a banner over the
  wrong screen is worse than no banner. The forecast and air-quality caches moved
  onto the same store and now report through the same channel.
- **A screen with no signal used to spin for forty seconds before admitting it.**
  Riverpod 3 retries any provider that fails with an exception ten times with
  exponential backoff; on top of the network client's own three attempts per
  request that is up to thirty round trips on a phone that has no signal at all.
  A network failure is now not retried at the provider layer at all — by the time
  it arrives it has already been retried where retrying is cheap and targeted, and
  the cache has already been asked for its last good copy.

## 1.47.0
- **A store for the last good copy of every upstream payload** (`JsonCache`), so a
  data screen that loses the network can show the previous answer instead of an
  error page. It is deliberately not a response cache: the network is always tried
  first and disk is only reached for when that attempt fails, because a
  read-through cache would quietly make pull-to-refresh a no-op — the same reason
  `DioClient` shares only in-flight requests.
- The store may never make things worse. A corrupt entry, an entry written by an
  older build, a payload too big to keep, a full disk: each of them leaves the
  caller exactly where it would have been without a cache, and the error it sees
  is the network error that actually happened, never a parse error from the cache.
  A copy older than 48 h is treated as no copy at all, and a clock that jumped
  backwards does not discard a good one.
- `CacheScope` collects staleness across the several calls one screen makes and
  reports the OLDEST copy served — a screen is only as current as its stalest
  number, so one honest line beats several contradictory ones.

## 1.46.0
- **The three bundled datasets no longer parse on the UI thread.** Opening the
  map decoded a 727 kB JSON and built ~19,000 objects inside the frame that was
  trying to draw it; Explore (160 kB) and the country silhouettes (153 kB, tens
  of thousands of nested point lists) did the same. All three now hand the raw
  bytes to `compute`, so the UTF-8 decode and the JSON parse happen on a
  background isolate and the frame is free. (On web, where there are no isolates,
  `compute` runs inline — same cost as before, not a regression.)
- **Identical concurrent requests share one round trip.** `DioClient` coalesces
  in-flight GETs by url+query, so two widgets asking for the same thing at the
  same moment cost one fetch. Completed responses are deliberately NOT cached —
  a hidden response cache would quietly defeat pull-to-refresh — and a request
  carrying a `CancelToken` opts out entirely, so the search typeahead cancelling
  a superseded keystroke can never abort a request another caller is awaiting.
- **Transient failures are retried before the app falls back to its cache.** Two
  retries with exponential backoff and jitter, for the failures that mean "no
  considered answer" (timeouts, connection errors, 5xx from the edge). A 4xx is
  the server's actual answer and a cancellation is the caller's own decision —
  neither is repeated.
- River & Flood: the drivers request now goes out alongside the two GloFAS calls
  instead of after them. It only ever depended on the snapped cell, so awaiting
  it in sequence was adding a whole round trip to the time the screen took to
  appear.

## 1.45.0
- **River & flood — a new screen, and the last big web view with no mobile
  counterpart.** It reads the same GloFAS river discharge the web's `/flood-risk`
  and `/river-weather` pages do, through the backend's `/om/flood` passthrough
  the app had never called:
  - snaps to the main river channel first (a bare town coordinate lands on a
    low-flow land cell, so every figure would otherwise describe a ditch),
  - current discharge against the seasonal normal and its full historical range,
    with the percentile on a 0–100 scale,
  - 7 / 30 / 90-day trend plus a 90-day sparkline,
  - the ensemble min–max and 25th–75th spread over the 30-day risk horizon,
  - monthly climatology (average + high-water) and the estimated 2 / 5 / 20-year
    flood return levels,
  - what is feeding the river: 7-day rain, peak rain chance, topsoil moisture
    band and snowpack depth.
  The risk band is model guidance and says so directly beneath itself — the
  disclaimer sits under the headline number, not at the bottom of the scroll,
  and links straight to the official warnings.
- The hydrology maths is a pure `analyseFlood` mirroring
  `web/src/lib/flood-server.ts`, held to the same invariants as the web's own
  suite (including that a spike beyond the 30-day horizon must not drive the risk
  band). All copy is reused from the web's professionally translated `hydro.*`
  strings — 34 languages, no English fallback anywhere.

## 1.44.0
- **Connected to the deployed stack by default.** A build with no `--dart-define`
  now targets `https://weathervio.com` — the nginx edge in front of the VPS
  compose project, which routes `/api/v1/*` to the Java `api` container and the
  rest to the Next `backend`. Both bases derive from one new `WEATHERVIO_ORIGIN`
  define, so pointing the app at staging or an emulator host is a single flag.
  The previous defaults were `http://localhost:8080` and `http://localhost:3000`,
  which meant a default release build could reach nothing and tripped the
  cleartext guard on its own configuration.
- **The forecast-accuracy vote now reaches the community tally.** It was posting
  to `/api/v1/feedback` — a path the production edge deliberately 404s — with a
  `"52.52,13.41"` lat/lon token as the slug, which the endpoint rejects as
  invalid anyway. Votes now go to the Next origin's `/api/feedback` under the
  web's own city slug, so a phone vote and a browser vote land in one bucket, and
  the card shows the resulting **community accuracy score** (localized, reused
  from the web's reviewed `feedback.score` in all 34 languages).
- New `core/utils/slug.dart` — a faithful port of the web `slugify`, including
  the atomic-glyph transliteration (ß, ø, ł, æ …) and a generated Unicode fold
  table standing in for `String.normalize("NFKD")`. Verified against the web
  implementation over all 18,541 shipped city names; pinned by `slug_test.dart`.
- **Profile → Connection** — an on-device diagnostic that probes the forecast
  API, the Open-Meteo passthrough, the tile streamer and the official-warnings
  endpoint, and reports reachable / unexpected reply / no answer with latency.
  A reachable-but-wrong answer (an edge 404, a captive-portal HTML page) is
  deliberately not green. Localized in all 34 languages.
- Repo hygiene: the `tool/gen_*.mjs` generators resolved the web sources through
  a hard-coded `C:/projects/...` path and `gen_i18n.mjs` had been unrunnable
  since the web added a second i18n import. They now resolve the sibling `web/`
  package (overridable with `WEATHERVIO_WEB_LIB`) and follow relative imports
  recursively.

## 1.43.0
- Explore: five new **activity rankings** — sort the travel list by the best
  cities for hiking, running, cycling, camping or grilling, using the shared
  `activityScore` (the same logic as the web verticals). Reuses the localized
  activity labels; new `sortActivity` + `sortValue` cases with unit tests.

## 1.42.0
- Climate screen: new **Best time to visit** section — a 12-month travel-comfort
  strip scored from the climate normals (temperature-comfort + rainfall, mirroring
  the web BestTimeView), with the best month(s) starred and an ideal/off-season
  legend. Shared `evalMonths`/`bestMonths` domain + unit tests. Localized band
  labels + heading in all 34 languages, reused from the web's reviewed best-time
  strings.

## 1.41.0
- AI screen: new **Activities** strip — scores the current conditions for
  hiking, running, cycling, camping and grilling (0–100, with a band), mirroring
  the web `/best-weather-for-<activity>` logic. Shared `activityScore` domain
  (identical weights to the web) + unit tests + a widget test. Localized activity
  and band labels in all 34 languages, reused from the web's reviewed strings.

## 1.40.0
- Weather map: **isotherms** — thin equal-temperature contour lines (4° bands,
  labelled in your unit) now overlay the temperature field, mirroring the web
  map. Contours are computed once per settle (marching-squares over the IDW
  field) and only reprojected per frame, so the map stays smooth. New pure
  `buildIsotherms` domain + unit tests.
- Play Store readiness: a generated, keyword-optimized store listing in all 34
  languages (title / short / full description / changelogs) under `store/` +
  `fastlane/metadata/`, with an ASO strategy, data-safety and graphics spec.

## 1.13.0
- Cohesive backgrounds: the page gradient now carries the weather mood only at the
  top and settles into the palette's own background tones toward the bottom — so
  the area behind the glass cards shares their exact colour family and the whole
  screen reads as one harmonious surface (light + dark). The cards and the page
  background now match by construction instead of being two separate colour sets.

## 1.12.2
- Consistency: the country detail sheet now uses the same modern top-lit gradient
  surface as the rest of the app (the city search sheet already inherits it via
  the refreshed GlassCard).

## 1.12.1
- Modern bottom navigation: the glass nav bar now has a subtle top-lit gradient
  and a theme-appropriate shadow (lighter on the light theme), and the active tab
  sits in a soft rounded highlight pill (animated) with a bolder label.

## 1.12.0
- Modern card surfaces: the frosted-glass cards now use the theme's own glass
  fill (light/dark-aware — fixing dark-looking cards on the light theme), with a
  soft top sheen so light catches the upper edge, a stronger background blur, and
  a softer, theme-appropriate drop shadow. A cleaner, more premium glass look
  across every screen.

## 1.11.5
- UX: the city search field now has a clear (✕) button while you're typing
  (matching the Countries search) to wipe the query and results in one tap.

## 1.11.4
- UX consistency: snackbars are now themed app-wide (floating, rounded,
  glass-tinted, light/dark-aware) via a central `SnackBarThemeData`, so every
  toast (location set, favourite, notifications …) looks consistent.

## 1.11.3
- UX polish: the Analytics chart and its legend now cross-fade smoothly when you
  switch between Temperature / Precipitation / Wind, instead of swapping abruptly.

## 1.11.2
- UX polish: every tappable frosted-glass card now gives a light haptic tick on
  tap (centralized in `GlassCard`) — consistent touch feedback across the home
  metric cards, weather-center cards, country cards and more.

## 1.11.1
- UX consistency: Analytics and Explore now show the shared shimmer skeleton
  while loading (matching the other data screens) instead of a bare spinner, and
  the History view gained pull-to-refresh.

## 1.11.0
- Home overview now shows a compact **Pollen** glance card (dominant allergen +
  severity) when pollen is present, tapping through to the dedicated Pollen view
  — so the new view is discoverable from the dashboard, not just the menu. Reuses
  the already-fetched air-quality data; no new strings.

## 1.10.2
- Test coverage: widget smoke tests for the new Pollen and Countries screens
  (render with fixture providers, assert no exceptions) so regressions in either
  view are caught by `flutter test`.

## 1.10.1
- Pull-to-refresh consistency on the new views: the Countries browser now
  supports pull-to-refresh (re-fetches the live per-country temperatures), and
  the Pollen refresh also refreshes the multi-day outlook.

## 1.10.0
- Pollen view gains a **typical-season calendar**: a 12-month intensity strip per
  group (trees / grasses / weeds) showing when each allergen usually peaks, with
  the current month outlined. **Hemisphere-aware** — the season shifts six months
  for southern-hemisphere locations. Pure, tested season model in `pollen.dart`;
  `pollen.season` localized across all 30 locales.

## 1.9.0
- Countries: tapping a country now opens a **detail sheet** instead of switching
  immediately — the capital's live weather (icon, condition, hi/lo), the
  country's biggest cities as tappable chips (each sets the live location to that
  city), and an **Outlook** shortcut that opens the country heat-map. More
  discoverable and interactive; no new strings (reuses existing labels + icons).

## 1.8.1
- Countries browser is now **sortable** — by population (default), name (A–Z) or
  live temperature (hottest first), so you can instantly find the warmest/coolest
  countries right now. Shows the result count; `sort.population` / `sort.name`
  localized across all 30 locales (temperature reuses the existing label).

## 1.8.0
- Pollen view now has a **multi-day outlook**: a compact band-coloured bar per
  day (the worst pollen that day) with the peak day marked, from one cheap hourly
  request reduced to per-day maxima. New `PollenForecast` entity + tested reducer
  (`fromHourly`, `overallDailySeries`, `peakDayIndex`); repository/API method
  `getPollenDaily`; `pollen.forecast` localized across all 30 locales.

## 1.7.1
- Countries browser now shows a **live current temperature** on every country
  (its representative city), tinted by the temperature ramp — fetched in batched
  (≤50-coord) requests, session-cached, and degrading gracefully if a chunk is
  rate-limited (those countries simply show no temperature rather than erroring
  the view). Makes the index feel alive, matching the web `/countries` grid.

## 1.7.0
- New **Countries** browser (web `/countries` parity): an interactive index of
  every country we know (195), each with its flag, most-populous city and city
  count. **Search** by name/code and filter by **continent** (All / Africa /
  Asia / Europe / North/South America / Oceania); tapping a country sets the live
  location to its largest city (with a confirming snackbar). New tested
  `cities/domain/countries.dart` (grouping, sort, filter) and a generated
  `country_names.dart` (ISO-3166 names from the same source the web uses +
  continent map); 11 new strings localized across all 30 locales. Reachable from
  the profile hub.

## 1.6.0
- New **Pollen** view (web `/pollen` parity): a dedicated allergen screen that
  distills the six Open-Meteo allergens into the three groups people react to —
  **trees / grasses / weeds** — each with a four-step severity band (European
  pollen-index thresholds), an animated gradient meter and chips for the
  contributing species (alder/birch/olive, grass, mugwort/ragweed). A
  dominant-allergen hero gauge headlines the worst offender, with localized
  allergy tips below. Reachable from the profile hub and a "details" link on the
  Air-Quality screen. New tested `air_quality/domain/pollen.dart` (bands, group
  aggregation, dominant/overall); 7 new strings localized across all 30 locales.

## 1.5.2
- Modern Flutter features: Android **predictive-back** gesture
  (`PredictiveBackPageTransitionsBuilder`, graceful fallback on older OS) and the
  Analytics tab selector rebuilt on Material 3 **`SegmentedButton`** (proper
  segmented-control semantics + animation; `WidgetStateProperty` API).
- Dependencies: verified up-to-date — all direct packages are at their newest
  resolvable versions for the pinned Flutter 3.41 SDK (`pub upgrade`: no changes;
  remaining transitive bumps are SDK-gated, and latlong2 0.10 is held by
  flutter_map 8.3).

## 1.5.1
- Expandable 15-day forecast (web parity): tap any day row to reveal a per-day
  detail panel — precipitation sum + probability, max wind, UV index, sunrise,
  sunset and daylight length — with a rotating chevron and smooth expand.

## 1.5.0
- Hot-temp alarm (web parity): temperatures ≥ 33 °C (raw Celsius) now render in
  red across the home hero (with a gentle, reduce-motion-safe pulse), the daily
  forecast highs, and the hourly strip — a clear extreme-heat warning. New
  `core/utils/hot.dart` (tested) + reusable `Pulse` widget.

## 1.4.21
- Test coverage: added unit tests for `flagEmoji` (ISO→regional-indicator flags,
  case-insensitivity, invalid-code fallback) and `placeType` (GeoNames feature
  codes).

## 1.4.20
- Verification checkpoint (no functional change): analyze (lib+test) clean,
  257 tests green, web build succeeds — the modernization pass is in a stable,
  releasable state.

## 1.4.19
- Maintainability: extracted the Haversine distance into a testable
  `core/utils/geo.dart` (used by the home "nearby cities" strip) with unit tests
  (Berlin–Munich, London–Paris, symmetry).

## 1.4.18
- Consistency: Pro and Outlook now use the shared SkyAppBar (explicit, localized
  back button + unified title styling) like the other weather centers, instead of
  a bare default app bar.

## 1.4.17
- Profile "About" now shows the real app version read at runtime from the bundle
  (package_info_plus) instead of a hardcoded string that had drifted to v1.2.0.
  Web build verified with the new dependency.

## 1.4.16
- Docs: README rewritten to match the current app — light/dark themes, 30 locales,
  the unified weather map, all weather centers, backend-routed data, and the
  quality posture (a11y/perf/resilience/tests). Removed the stale "next phase"
  roadmap of features that have long since shipped.

## 1.4.15
- Severe weather now supports pull-to-refresh (re-derives alerts from a fresh
  forecast + air-quality fetch) — completing consistent refresh across all
  scrollable screens.

## 1.4.14
- Pull-to-refresh added to Pro and Analytics — every data screen now refreshes
  consistently with a downward swipe. Web build verified.

## 1.4.13
- Air Quality now supports pull-to-refresh (re-fetches air + forecast), matching
  the other data screens for a consistent UX.

## 1.4.12
- Code modernization: aqiBand/uvBand converted from if-chains to Dart 3 switch
  expressions (same thresholds, verified by the units tests).

## 1.4.11
- Code modernization: replaced nested ternary chains with Dart 3 switch
  expressions (relational patterns) in the Explore score label and the
  world-cities population floor — same behaviour, clearer code. Web build verified.

## 1.4.10
- Performance: remaining CustomPaint renders isolated in RepaintBoundary — the
  home sun-arc, the aviation flight-category scale, and the outlook country
  silhouette/shadow overlays.

## 1.4.9
- Performance: the History temperature-range chart and the Long-range cone +
  spine charts are now isolated in RepaintBoundary layers, so list scrolling no
  longer repaints them.

## 1.4.8
- Explore: travel-result cards now fade/rise in with a staggered (capped) delay
  for a more polished list reveal. Verified with a web build.

## 1.4.7
- More consistent states: the AI copilot error and the Explore "no results"
  empty state now use the modern animated ErrorRetry (search-off icon for the
  empty case; retry for the copilot error).

## 1.4.6
- Consistent empty/error states: Pro, Long-range and Outlook now use the modern
  animated ErrorRetry (with retry where a provider is available) instead of bare
  centred text.

## 1.4.5
- History: error and empty states now use the modern, animated ErrorRetry
  (actionable retry on error; a clear empty state for no-data) instead of bare
  centred text. Verified with a web build.

## 1.4.4
- Analytics: summary rows slide/fade in (staggered) and the chart is isolated in
  a RepaintBoundary so tab switches don't repaint the whole screen.

## 1.4.3
- Air Quality: staggered entrance animations — pollutant tiles fade/rise in,
  pollen + health recommendation rows slide in — for a more polished feel.

## 1.4.2
- Modern, consistent error/empty states: ErrorRetry now supports a subtitle +
  custom icon and fades/rises in; the home screen's bespoke error view was
  folded into it (one source of truth, less duplication).

## 1.4.1
- Chart polish: HeatStrip cells are now rounded, and WindRose sectors use a
  radial gradient (lighter centre → fuller edge) for depth.

## 1.4.0
- "Cities nearby" strip on the home overview (web parity): tappable chips for
  the closest cities (≤70 km) that switch the live location. Reads the shared
  world-cities asset lazily so it never blocks first paint; `sec.nearbyCities`
  localized across all 30 locales. Modern Dart: records + collection-for.

## 1.3.7
- Modernization: the ArcGauge (AQI/UV, Pro fire/fog) now has a glowing dot at
  its arc's leading tip — a modern progress accent.

## 1.3.6
- Modernization: app-wide tooltips are now glass-tinted, rounded and themed
  (per light/dark palette) instead of the default black box. Charts got a
  gradient line stroke (Sparkline) and vertical-gradient bars (BarSeries), and
  both animated chart painters are now isolated in RepaintBoundary layers.

## 1.3.5
- Maintainability: the seven byte-identical secondary-screen app bars are now a
  single `SkyAppBar` widget (one source of truth for the back button + title);
  removed the duplicated `_bar` helper in the severe screen. Build-config TODOs
  (application id, signing) resolved in 1.3.2.

## 1.3.4
- Performance: off-screen tabs no longer animate — `TickerMode` mutes the four
  hidden `IndexedStack` tabs so only the visible one spends frames/battery
  (the weather background + wind compass previously ticked on all five at once).
  The continuous painters (weather particles, wind compass) are now isolated in
  `RepaintBoundary` layers so their per-frame repaint can't dirty the screen.

## 1.3.3
- Accessibility: tappable glass cards are now announced as buttons (optional
  labels), the AQI/UV gauges expose a combined screen-reader value
  (e.g. "Air quality 42, Good") with their decorative paint hidden from AT, and
  bottom-nav items are proper selected/labelled buttons (incl. the icon-only
  centre item).

## 1.3.2
- Security hardening: release signing now reads an untracked `key.properties`
  (no more debug-signed releases); R8 minify + resource shrinking enabled with
  keep rules; app backups disabled (`allowBackup=false` + data-extraction rules)
  so on-device location/place data can't be extracted via backup; location
  permission minimized to `ACCESS_COARSE_LOCATION` only (FINE dropped) and the
  geolocation fix lowered to medium accuracy (city-level, less battery).

## 1.3.1
- Home metric tiles now colour-code their value by magnitude band (low/normal/
  high/very-high) and show a status pill — matching the web city pages. Ported
  the web `fact-levels` thresholds (humidity, dew point, cloud, pressure,
  visibility); band labels localized across all 30 locales.

## 1.3.0
- Light theme: a full daylight palette alongside the original dark one, switchable
  in Settings → Appearance (System / Light / Dark, persisted). The whole UI —
  surfaces, text, frosted-glass cards, status colors, weather backgrounds and
  particle effects — adapts; the temperature ramp stays identical in both.
- Theme is bound to the resolved brightness (manual or, for System, the device
  setting) and follows live OS dark/light changes.

## 1.2.4
- Accessibility: localized tooltips / screen-reader labels on every icon-only
  control (back, close, favourite) across the data screens — the back/close
  labels come from the platform's own translations (all 30 locales).
- Localization: complete 30-language coverage — every UI string now resolves in
  all locales, no English fallbacks (verified by `tool/check_i18n.mjs`).

## 1.2.0
- Unified weather map: overlay axis (radar / clouds / temperature / wind) x 8
  basemap styles, frosted-glass controls and live tile-thumbnail style swatches.
- Explore: multi-criteria sort (comfort / warmest / sunniest / driest / calmest
  / day high / day low) and the concrete cause shown on the warning badge.
- Offline: the forecast and air quality fall back to a last-good cache, with a
  saved-data banner so stale data is clearly labelled.
- Share the current conditions from the home screen (native / Web Share).
- Haptic feedback, skeleton loading and pull-to-refresh across the data screens.
- Device-local timezone for the scheduled daily-briefing notification.
- Performance: lazy RainViewer fetch, memoized + lower-resolution IDW field,
  ambient map animation isolated in a RepaintBoundary.
- Quality: central logging and actionable error/retry states; map and explore
  logic extracted into pure, unit-tested domain functions.

## 1.1.0
- ~100% feature parity with the web app: Pro board, unified Cities/Outlook maps,
  Climate, History (Rückblick), Aviation (Flugwetter), Longrange, full Explore,
  the Copilot recommendations panel, real favourites, Farsi + RTL, and reviewed
  30-locale localization sourced from the web translations.
