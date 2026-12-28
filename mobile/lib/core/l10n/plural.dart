import 'package:intl/intl.dart';

/// Interpret the CLDR forms syntax shared with the web dictionaries.
String formatCounted(String spec, String locale, num count) {
  final forms = <String, String>{};
  for (final part in spec.split('|')) {
    final match = RegExp(r'^\s*(zero|one|two|few|many|other)=(.*)$').firstMatch(part);
    if (match != null) forms[match.group(1)!] = match.group(2)!.trim();
  }
  final template = forms.isEmpty
      ? spec
      : Intl.pluralLogic(count,
          locale: locale,
          zero: forms['zero'], one: forms['one'], two: forms['two'],
          few: forms['few'], many: forms['many'],
          other: forms['other'] ?? forms.values.first);
  return template.replaceAll('{n}', NumberFormat.decimalPattern(locale).format(count));
}
