// The search sheet is the main way into the app — it is how a reader picks the place
// every other view is about — and until v1.58.4 it was the one list with neither an
// empty state nor an error state. A search with no hit showed a blank strip; a FAILED
// geocode showed the same blank strip, because the catch swallowed the error and left
// the old (usually empty) result standing. Two different situations, one silence, and
// no way for the reader to tell "there is no such place" from "the network is down".
//
// The sheet always lists at least the seeded place, so the empty branch is only
// reachable through a search — which is exactly why it went unnoticed.

import 'dart:async';
import 'dart:typed_data';

import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:weathervio_mobile/core/design/notice.dart';
import 'package:weathervio_mobile/core/l10n/app_localizations.dart';
import 'package:weathervio_mobile/core/network/dio_client.dart';
import 'package:weathervio_mobile/core/providers/app_providers.dart';
import 'package:weathervio_mobile/features/weather/presentation/widgets/city_search_sheet.dart';

/// A geocode that finds nothing, or throws when [fail] is set.
class _Net implements HttpClientAdapter {
  _Net({this.fail = false});
  final bool fail;

  /// What the geocoder really answers when nothing matches: an object with no
  /// `results`, not an empty array. Returning `[]` made the parser throw, which is
  /// how the first version of this test proved the WRONG branch.
  static const _noMatch = '{}';

  @override
  Future<ResponseBody> fetch(RequestOptions o, Stream<Uint8List>? stream, Future<void>? cancel) async {
    if (fail) {
      throw DioException(
        requestOptions: o,
        type: DioExceptionType.connectionError,
        error: 'no route to host',
      );
    }
    return ResponseBody.fromString(_noMatch, 200, headers: {
      Headers.contentTypeHeader: [Headers.jsonContentType],
    });
  }

  @override
  void close({bool force = false}) {}
}

Future<void> _search(WidgetTester t, {required bool fail}) async {
  SharedPreferences.setMockInitialValues({});
  final prefs = await SharedPreferences.getInstance();
  final dio = Dio(BaseOptions(responseType: ResponseType.json))
    ..httpClientAdapter = _Net(fail: fail);

  await t.pumpWidget(ProviderScope(
    retry: appRetry,
    overrides: [
      sharedPreferencesProvider.overrideWithValue(prefs),
      dioClientProvider.overrideWithValue(DioClient(dio: dio)),
    ],
    child: MaterialApp(
      locale: const Locale('en'),
      localizationsDelegates: const [AppLocalizations.delegate],
      supportedLocales: AppLocalizations.supportedLocales,
      home: Builder(
        builder: (c) => Scaffold(
          body: Center(
            child: TextButton(onPressed: () => showCitySearch(c), child: const Text('open')),
          ),
        ),
      ),
    ),
  ));
  await t.pump();
  await t.tap(find.text('open'));
  await t.pumpAndSettle();

  // The sheet lists the seeded place until something is typed.
  expect(find.byType(Notice), findsNothing);

  await t.enterText(find.byType(TextField), 'Zzzzzz');
  await t.pump(const Duration(milliseconds: 400)); // past the 280 ms debounce
  await t.pumpAndSettle();
}

void main() {
  testWidgets('a search with no hit says so', (t) async {
    await _search(t, fail: false);
    expect(find.byType(Notice), findsOneWidget);
    expect(t.widget<Notice>(find.byType(Notice)).tone, NoticeTone.info);
    expect(find.text('No matching cities'), findsOneWidget);
    expect(t.takeException(), isNull);
  });

  testWidgets('a failed request says something ELSE — not "no such place"', (t) async {
    await _search(t, fail: true);
    expect(find.byType(Notice), findsOneWidget);
    final notice = t.widget<Notice>(find.byType(Notice));
    expect(notice.tone, NoticeTone.warn,
        reason: 'a dead network is not an empty result');
    expect(notice.icon, Icons.cloud_off_rounded);
    expect(t.takeException(), isNull);
  });
}
