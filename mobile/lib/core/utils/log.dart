import 'package:flutter/foundation.dart';

/// Lightweight central logger. No-op in release builds (so production logs stay
/// clean); in debug it prints one tagged line. Replaces the silent
/// `catch (_) {}` swallows scattered across the app, so a failed fetch / parse
/// is at least visible while developing instead of vanishing without a trace.
void logError(String where, Object error, [StackTrace? stack]) {
  if (kDebugMode) {
    debugPrint('[weathervio] $where — $error');
  }
}
