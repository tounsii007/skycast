import 'dart:async';
import 'package:google_fonts/google_fonts.dart';

/// Auto-loaded by `flutter test` before any test. Disables Google Fonts runtime
/// HTTP fetching so building AppTheme / text styles in tests never makes a
/// (blocked) network call that fails asynchronously after the test completes.
Future<void> testExecutable(FutureOr<void> Function() testMain) async {
  GoogleFonts.config.allowRuntimeFetching = false;
  await testMain();
}
