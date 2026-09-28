import 'dart:ui';
import 'package:flutter/material.dart';
import '../theme/app_colors.dart';
import '../theme/app_theme.dart';
import '../utils/weather_codes.dart';
import '../widgets/weather_background.dart';
import 'icon_tile.dart';
import 'tokens.dart';

/// The head of a view: its glyph, its name, and one sentence on what it answers.
///
/// This is the mobile counterpart of the web `ViewTitle`. Before it, a pushed
/// screen put its name in the app bar and, if it felt like it, a loose grey
/// sentence above the first card — fourteen screens, six different spellings of
/// that idea. The tile is the same one the settings list uses to reach the
/// screen, so arriving somewhere confirms where you tapped.
class ViewHeader extends StatelessWidget {
  final IconData icon;
  final String title;
  final String? description;

  /// Group colour for the tile. Defaults to the brand primary.
  final Color? tint;

  /// Paint the tile with the brand gradient. The copilot tab is the one head that
  /// carries the app's own mark rather than a group colour.
  final bool brand;

  /// A badge aligned to the end of the head row — the copilot's outdoor score.
  final Widget? trailing;

  const ViewHeader({
    super.key,
    required this.icon,
    required this.title,
    this.description,
    this.tint,
    this.brand = false,
    this.trailing,
  });

  @override
  Widget build(BuildContext context) {
    final head = Theme.of(context).textTheme.headlineSmall;
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        IconTile(icon, size: IconTileSize.xl, tint: tint, brand: brand),
        const SizedBox(width: Sp.md + 2),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Semantics(
                header: true,
                child: Text(
                  title,
                  style: (head ?? const TextStyle()).copyWith(
                    fontSize: 24,
                    height: 1.16,
                    letterSpacing: -0.5,
                    color: AppColors.ink,
                  ),
                ),
              ),
              if (description != null && description!.isNotEmpty) ...[
                const SizedBox(height: Sp.xs + 2),
                Text(
                  description!,
                  style: TextStyle(fontSize: 13, height: 1.45, color: AppColors.inkSoft),
                ),
              ],
            ],
          ),
        ),
        if (trailing != null) ...[
          const SizedBox(width: Sp.sm),
          // MEASURED: an unbounded trailing slot took 278 of the row's 358 px and left
          // the title 1.5 px, so "Weather Copilot" wrapped to one character per line and
          // the head grew to 777 px tall. A badge beside a page title is a badge; it gets
          // a third of the row and ellipsises inside it.
          ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 120),
            child: trailing!,
          ),
        ],
      ],
    );
  }
}

/// One page frame for every pushed view.
///
/// It owns the four things each of those screens used to re-implement: the
/// weather-reactive backdrop, a back button, the page head, and the gutter its
/// cards sit in. The app bar itself is invisible until the reader scrolls, at
/// which point it fades in a blurred bar carrying the view's name — so the big
/// title is never shown twice and never disappears without a replacement.
class ViewScaffold extends StatefulWidget {
  final IconData icon;
  final String title;
  final String? description;

  /// Group colour for the head tile.
  final Color? tint;

  /// App-bar actions (share, export, help).
  final List<Widget>? actions;

  /// Pull-to-refresh. Omit it on views with nothing to re-fetch.
  final Future<void> Function()? onRefresh;

  /// The cards of the view, laid out in the standard gutter below the head.
  final List<Widget> children;

  /// Rendered after [children], whatever state they are in.
  ///
  /// The way out of a view belongs here rather than in the data branch: a reader
  /// whose load just failed is the one who most needs somewhere else to go, and a
  /// view that only offers its neighbours when it has data offers them exactly when
  /// they are least wanted.
  final Widget? footer;

  /// The colophon: where these numbers come from, how old they are. Last on the
  /// page, after the way out — the same place the web app puts it.
  final Widget? note;

  /// Backdrop weather. Null draws the plain background — right for views whose
  /// subject is not the sky above the reader (settings, comparisons, archives).
  final WeatherKind? backgroundKind;
  final bool backgroundIsDay;

  /// Overrides the content padding, for a view that needs to bleed to the edge.
  final EdgeInsetsGeometry? contentPadding;

  const ViewScaffold({
    super.key,
    required this.icon,
    required this.title,
    required this.children,
    this.description,
    this.tint,
    this.actions,
    this.onRefresh,
    this.footer,
    this.note,
    this.backgroundKind,
    this.backgroundIsDay = true,
    this.contentPadding,
  });

  @override
  State<ViewScaffold> createState() => _ViewScaffoldState();
}

class _ViewScaffoldState extends State<ViewScaffold> {
  /// Roughly the height of the head, so the bar takes over exactly as the big
  /// title leaves.
  static const double _handover = 58;

  bool _collapsed = false;

  bool _onScroll(ScrollNotification n) {
    // Only the page's own scroll counts; a horizontal strip of hours inside a
    // card reports through here too and must not flip the bar.
    if (n.depth != 0 || n.metrics.axis != Axis.vertical) return false;
    final collapsed = n.metrics.pixels > _handover;
    if (collapsed != _collapsed) setState(() => _collapsed = collapsed);
    return false;
  }

  @override
  Widget build(BuildContext context) {
    final scroll = NotificationListener<ScrollNotification>(
      onNotification: _onScroll,
      child: CustomScrollView(
        slivers: [
          _bar(context),
          SliverPadding(
            padding: const EdgeInsets.fromLTRB(Sp.gutter, Sp.sm, Sp.gutter, 0),
            sliver: SliverToBoxAdapter(
              child: ViewHeader(
                icon: widget.icon,
                title: widget.title,
                description: widget.description,
                tint: widget.tint,
              ),
            ),
          ),
          SliverPadding(
            padding: widget.contentPadding ??
                const EdgeInsets.fromLTRB(Sp.gutter, Sp.xl, Sp.gutter, Sp.xxl + Sp.sm),
            sliver: SliverList(
              delegate: SliverChildListDelegate([
                ...widget.children,
                ?widget.footer,
                ?widget.note,
              ]),
            ),
          ),
        ],
      ),
    );

    final body = widget.onRefresh == null
        ? scroll
        : RefreshIndicator(
            color: AppColors.primary,
            backgroundColor: AppColors.surface,
            onRefresh: widget.onRefresh!,
            child: scroll,
          );

    return Scaffold(
      backgroundColor: AppColors.background,
      body: widget.backgroundKind == null
          ? body
          : WeatherBackground(
              kind: widget.backgroundKind!,
              isDay: widget.backgroundIsDay,
              child: body,
            ),
    );
  }

  Widget _bar(BuildContext context) => SliverAppBar(
        pinned: true,
        automaticallyImplyLeading: false,
        backgroundColor: Colors.transparent,
        surfaceTintColor: Colors.transparent,
        elevation: 0,
        scrolledUnderElevation: 0,
        systemOverlayStyle: AppTheme.overlayStyle,
        titleSpacing: 0,
        leading: IconButton(
          icon: Icon(Icons.arrow_back_rounded, color: AppColors.ink),
          tooltip: MaterialLocalizations.of(context).backButtonTooltip,
          onPressed: () => Navigator.of(context).maybePop(),
        ),
        // The bar's own glass only appears once something is behind it to hide.
        flexibleSpace: IgnorePointer(
          child: AnimatedOpacity(
            opacity: _collapsed ? 1 : 0,
            duration: Mo.base,
            curve: Curves.easeOut,
            child: ClipRect(
              child: BackdropFilter(
                filter: ImageFilter.blur(sigmaX: 18, sigmaY: 18),
                child: DecoratedBox(
                  decoration: BoxDecoration(
                    color: AppColors.surface.withValues(alpha: AppColors.isLight ? 0.82 : 0.66),
                    border: Border(bottom: BorderSide(color: AppColors.border)),
                  ),
                  child: const SizedBox.expand(),
                ),
              ),
            ),
          ),
        ),
        title: AnimatedOpacity(
          opacity: _collapsed ? 1 : 0,
          duration: Mo.fast,
          curve: Curves.easeOut,
          // Hidden from the reader and from the screen reader alike while the
          // real heading is on screen — otherwise the view announces its name
          // twice in a row.
          child: ExcludeSemantics(
            excluding: !_collapsed,
            child: Text(
              widget.title,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(fontSize: 17, fontWeight: FontWeight.w700, color: AppColors.ink),
            ),
          ),
        ),
        actions: widget.actions,
      );
}
