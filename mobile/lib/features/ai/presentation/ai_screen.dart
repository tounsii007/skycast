import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/l10n/app_localizations.dart';
import '../../../core/providers/app_providers.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/weather_codes.dart';
import '../../../core/widgets/error_retry.dart';
import '../../../core/widgets/weather_background.dart';
import '../../../core/design/pill.dart';
import '../../../core/design/select_chip.dart';
import '../../../core/design/tokens.dart';
import '../../../core/design/view_scaffold.dart';
import '../../weather/presentation/providers/weather_providers.dart';
import '../domain/copilot_backend.dart';
import '../domain/copilot_engine.dart';
import 'widgets/recommendations_panel.dart';
import 'widgets/activities_panel.dart';

class _Msg {
  final String text;
  final bool user;
  final bool thinking;
  _Msg(this.text, this.user, {this.thinking = false});
}

// Each suggestion chip carries its (intentKey, l10nLabelKey). The intent key
// is passed straight to the engine on tap, so chips work in every UI language
// without the engine having to re-parse the localized label back into an intent.
const _prompts = <(String, String)>[
  ('rain', 'sug.rain'),
  ('wear', 'sug.wear'),
  ('outdoor', 'sug.hike'),
  ('air', 'sug.air'),
  ('allergy', 'sug.allergy'),
  ('uv', 'sug.uv'),
  ('swim', 'sug.swim'),
  ('week', 'sug.week'),
  ('where', 'sug.where'),
];

class AiScreen extends ConsumerStatefulWidget {
  const AiScreen({super.key});
  @override
  ConsumerState<AiScreen> createState() => _AiScreenState();
}

class _AiScreenState extends ConsumerState<AiScreen> {
  final _messages = <_Msg>[];
  final _input = TextEditingController();
  final _scroll = ScrollController();
  bool _greeted = false;

  // Free-typed questions stream through the active backend, so the LLM copilot
  // (when configured) renders its answer token-by-token, with the recent
  // conversation passed as memory for follow-ups ("and tomorrow?"). It falls
  // back to the on-device rule engine when unconfigured or on error.
  void _send(String text, CopilotContext ctx) {
    text = text.trim();
    if (text.isEmpty) return;
    final backend = ref.read(copilotBackendProvider);
    final history = _historyTurns();
    _askStream(text, () => backend.answerStream(text, ctx, history: history));
  }

  // Recent conversation as alternating user/assistant turns, for LLM memory.
  List<CopilotTurn> _historyTurns() {
    final out = <CopilotTurn>[];
    for (final m in _messages) {
      if (m.thinking || m.text.isEmpty) continue;
      out.add(CopilotTurn(m.user ? 'user' : 'assistant', m.text));
    }
    return out.length <= 6 ? out : out.sublist(out.length - 6);
  }

  // Tapped suggestion chips route here: the user bubble shows the localized
  // [label], but the reply is computed from the chip's known [intent] key
  // directly via the rule engine — instant, deterministic, and free (no LLM
  // round-trip for the canned prompts).
  void _sendIntent(String intent, String label, CopilotContext ctx) {
    final backend = ref.read(copilotBackendProvider);
    _ask(label, () => backend.answerIntent(intent, ctx));
  }

  void _ask(String bubble, String Function() reply) {
    setState(() {
      _messages.add(_Msg(bubble, true));
      _messages.add(_Msg('', false, thinking: true));
      _input.clear();
    });
    _scrollDown();
    final text = reply();
    Future.delayed(const Duration(milliseconds: 450), () {
      if (!mounted) return;
      setState(() {
        _messages.removeLast();
        _messages.add(_Msg(text, false));
      });
      _scrollDown();
    });
  }

  // Streaming variant for the LLM: shows the typing bubble, then replaces it
  // with answer text that grows as tokens arrive. [open] never emits an error
  // (the backend catches everything and yields the rule answer instead).
  void _askStream(String bubble, Stream<String> Function() open) {
    late final int botIndex;
    setState(() {
      _messages.add(_Msg(bubble, true));
      _messages.add(_Msg('', false, thinking: true));
      botIndex = _messages.length - 1;
      _input.clear();
    });
    _scrollDown();
    final buf = StringBuffer();
    late final StreamSubscription<String> sub;
    sub = open().listen(
      (chunk) {
        buf.write(chunk);
        if (!mounted) {
          sub.cancel();
          return;
        }
        if (botIndex < _messages.length) {
          setState(() => _messages[botIndex] = _Msg(buf.toString(), false));
        }
        _scrollDown();
      },
      onDone: () {
        if (!mounted) return;
        if (buf.isEmpty && botIndex < _messages.length) {
          setState(() => _messages[botIndex] = _Msg('…', false));
        }
        _scrollDown();
      },
      onError: (_) {
        if (!mounted) return;
        if (botIndex < _messages.length) {
          setState(() => _messages[botIndex] =
              _Msg(buf.isEmpty ? '…' : buf.toString(), false));
        }
      },
      cancelOnError: true,
    );
  }

  void _scrollDown() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_scroll.hasClients) {
        _scroll.animateTo(_scroll.position.maxScrollExtent, duration: const Duration(milliseconds: 300), curve: Curves.easeOut);
      }
    });
  }

  @override
  void dispose() {
    _input.dispose();
    _scroll.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final place = ref.watch(selectedPlaceProvider);
    final units = ref.watch(unitsProvider);
    final forecastAsync = ref.watch(forecastProvider);
    final air = ref.watch(airQualityProvider).asData?.value;

    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        bottom: false,
        child: forecastAsync.when(
          loading: () => const Center(child: CircularProgressIndicator()),
          error: (_, _) => ErrorRetry(
            message: context.l10n.t('lbl.copilotUnavailable'),
            icon: Icons.smart_toy_outlined,
            onRetry: () => ref.invalidate(forecastProvider),
          ),
          data: (f) {
            final ctx = CopilotContext(place: place, forecast: f, air: air, units: units, lang: Localizations.localeOf(context).languageCode);
            if (!_greeted) {
              _greeted = true;
              _messages.add(_Msg(summarize(ctx), false));
            }
            final score = outdoorScore(ctx);
            return WeatherBackground(
              kind: weatherKind(f.current.weatherCode),
              isDay: f.current.isDay,
              child: Column(
              children: [
                _header(score),
                Expanded(
                  child: ListView.builder(
                    controller: _scroll,
                    padding: const EdgeInsets.fromLTRB(16, 8, 16, 16),
                    itemCount: _messages.length + 1,
                    itemBuilder: (_, i) {
                      if (i == 0) {
                        return Padding(
                          padding: const EdgeInsets.only(bottom: 10),
                          child: Column(
                            children: [
                              CopilotRecommendations(ctx: ctx),
                              const SizedBox(height: 10),
                              ActivitiesPanel(ctx: ctx),
                            ],
                          ),
                        );
                      }
                      return _bubble(_messages[i - 1]);
                    },
                  ),
                ),
                if (_messages.length <= 1) _suggestions(ctx),
                _inputBar(ctx),
              ],
            ),
            );
          },
        ),
      ),
    );
  }

  /// The copilot is a tab, not a pushed view, so it has no [ViewScaffold] — but its
  /// head had also stopped looking like one: 17 px against the frame's 24, and inkDim
  /// against inkSoft. It is the same head, in the same widget, with the score badge in
  /// the slot that badge asked for.
  Widget _header(int score) {
    final l = context.l10n;
    final verdict = score >= 75
        ? l.t('score.great')
        : score >= 50
            ? l.t('score.good')
            : l.t('score.poor');
    return Padding(
        padding: const EdgeInsets.fromLTRB(Sp.gutter, Sp.sm + 2, Sp.gutter, Sp.xs + 2),
        child: ViewHeader(
          icon: Icons.auto_awesome,
          title: context.l10n.t('title.copilot'),
          description: context.l10n.t('sub.copilot'),
          brand: true,
          // `sec.outdoor` is a SECTION HEADING ("Outdoor conditions",
          // "Outdoor-Bedingungen") and it never fitted a badge: it is the string that
          // starved the title above. The verdict word is what the score gauge under the
          // head already says, in one or two words in every language, and the tint
          // carries the rest.
          trailing: Pill('$score · $verdict', tint: scoreHue(score)),
        ),
      );
  }

  Widget _bubble(_Msg m) {
    return Align(
      alignment: m.user ? AlignmentDirectional.centerEnd : AlignmentDirectional.centerStart,
      child: Container(
        margin: const EdgeInsets.symmetric(vertical: 5),
        constraints: BoxConstraints(maxWidth: MediaQuery.of(context).size.width * 0.78),
        padding: const EdgeInsets.symmetric(horizontal: 15, vertical: 11),
        decoration: BoxDecoration(
          color: m.user ? AppColors.primary.withValues(alpha: 0.22) : AppColors.surface,
          borderRadius: BorderRadiusDirectional.only(
            topStart: const Radius.circular(18),
            topEnd: const Radius.circular(18),
            bottomStart: Radius.circular(m.user ? 18 : 4),
            bottomEnd: Radius.circular(m.user ? 4 : 18),
          ),
          border: Border.all(color: AppColors.border),
        ),
        child: m.thinking
            ? const _TypingDots()
            : Text(m.text, style: TextStyle(fontSize: 14, height: 1.45, color: m.user ? AppColors.ink : AppColors.inkSoft)),
      ),
    ).animate().fadeIn(duration: 250.ms).moveY(begin: 6, end: 0);
  }

  // A Wrap of eight suggestions took three lines out of the conversation, and the
  // taller chips pushed the column past the screen on a short one. One scrolling
  // line instead — the same shape the explore view uses for its chips.
  Widget _suggestions(CopilotContext ctx) => SizedBox(
        height: 56,
        child: ListView.separated(
          scrollDirection: Axis.horizontal,
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
          itemCount: _prompts.length,
          separatorBuilder: (_, _) => const SizedBox(width: 8),
          itemBuilder: (context, i) {
            final (intent, labelKey) = _prompts[i];
            final label = context.l10n.t(labelKey);
            return SelectChip.action(
              label: label,
              onTap: () => _sendIntent(intent, label, ctx),
            );
          },
        ),
      );

  Widget _inputBar(CopilotContext ctx) => Container(
        padding: EdgeInsets.fromLTRB(14, 10, 14, MediaQuery.of(context).padding.bottom + 90),
        decoration: BoxDecoration(border: Border(top: BorderSide(color: AppColors.border))),
        child: Row(
          children: [
            Expanded(
              child: TextField(
                controller: _input,
                style: TextStyle(color: AppColors.ink),
                textInputAction: TextInputAction.send,
                onSubmitted: (v) => _send(v, ctx),
                decoration: InputDecoration(
                  hintText: context.l10n.t('lbl.askAnything'),
                  hintStyle: TextStyle(color: AppColors.inkDim),
                  filled: true,
                  fillColor: AppColors.surface,
                  contentPadding: const EdgeInsets.symmetric(horizontal: 18, vertical: 14),
                  border: OutlineInputBorder(borderRadius: BorderRadius.circular(18), borderSide: BorderSide.none),
                ),
              ),
            ),
            const SizedBox(width: 10),
            // The send button had no button role and no ripple — the one control in
            // the view that a reader has to find.
            Semantics(
              button: true,
              label: context.l10n.t('lbl.askAnything'),
              child: Material(
                color: Colors.transparent,
                child: InkWell(
                  borderRadius: BorderRadius.circular(16),
                  onTap: () => _send(_input.text, ctx),
                  child: Container(
                    width: 50,
                    height: 50,
                    decoration: BoxDecoration(gradient: AppColors.brandGradient, borderRadius: BorderRadius.circular(16)),
                    child: const Icon(Icons.arrow_upward_rounded, color: Colors.white),
                  ),
                ),
              ),
            ),
          ],
        ),
      );
}

class _TypingDots extends StatelessWidget {
  const _TypingDots();
  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: List.generate(3, (i) {
        return Container(
          width: 7,
          height: 7,
          margin: const EdgeInsets.symmetric(horizontal: 2, vertical: 4),
          decoration: BoxDecoration(color: AppColors.inkDim, shape: BoxShape.circle),
        ).animate(onPlay: (c) => c.repeat()).fadeIn(duration: 400.ms, delay: (i * 150).ms).then().fadeOut(duration: 400.ms);
      }),
    );
  }
}
