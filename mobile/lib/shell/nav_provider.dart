import 'package:flutter_riverpod/flutter_riverpod.dart';

/// Currently selected bottom-navigation tab.
class NavNotifier extends Notifier<int> {
  @override
  int build() => 0;
  void set(int index) => state = index;
}

final navIndexProvider = NotifierProvider<NavNotifier, int>(NavNotifier.new);
