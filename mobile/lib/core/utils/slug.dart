/// URL-safe place slugs — a faithful Dart port of the web's `slugify`
/// (web/src/lib/slug.ts), which also produces the place store's `slug` column.
///
/// Mobile needs it for exactly one thing today: the forecast-accuracy vote. The
/// shared `/api/feedback` tally is keyed by the SAME city slug the web pages use
/// and validated server-side against `^[a-z0-9-]{1,80}$`, so a phone vote only
/// joins the community score if it slugifies the place name the identical way.
///
/// Kept pure + dependency-free, and pinned to the web by `slug_test.dart`.
library;

import 'slug_fold.dart';

/// Latin letters that are ATOMIC glyphs, not a base letter plus a combining mark.
///
/// Unicode decomposition handles é → e, ü → u, å → a. It does nothing for ß, ø, ł,
/// đ, þ, æ — those have no decomposition, so without this table they would fall
/// through to the "non-alphanumeric → dash" rule and be DELETED from the slug:
/// Gießen → "gie-en", Tromsø → "troms", Łódź → "odz". Applied BEFORE decomposition
/// so a letter that is both accented and atomic still works.
const Map<String, String> transliterate = {
  'ß': 'ss',
  'æ': 'ae', 'Æ': 'AE',
  'œ': 'oe', 'Œ': 'OE',
  'þ': 'th', 'Þ': 'TH',
  'ø': 'o', 'Ø': 'O',
  'ł': 'l', 'Ł': 'L',
  'đ': 'd', 'Đ': 'D',
  'ð': 'd', 'Ð': 'D',
  'ħ': 'h', 'Ħ': 'H',
  'ŧ': 't', 'Ŧ': 'T',
  'ı': 'i', 'İ': 'I',
  'ŀ': 'l', 'Ŀ': 'L',
  'ĸ': 'k',
};

final RegExp _combining = RegExp(r'[̀-ͯ]');
final RegExp _dropped = RegExp("['’.]");
final RegExp _nonAlnum = RegExp(r'[^a-z0-9]+');
final RegExp _edgeDashes = RegExp(r'^-+|-+$');

/// URL-safe slug: atomic Latin letters transliterated, diacritics folded ([unicodeFold],
/// the generated stand-in for the web's `.normalize("NFKD")`), apostrophes
/// and periods dropped (not dashed), lowercased, remaining non-alphanumerics collapsed
/// to a single dash, no leading/trailing dash.
String slugify(String s) {
  final buf = StringBuffer();
  for (final ch in s.split('')) {
    buf.write(transliterate[ch] ?? unicodeFold[ch] ?? ch);
  }
  return buf
      .toString()
      .replaceAll(_combining, '')
      .replaceAll(_dropped, '')
      .toLowerCase()
      .replaceAll(_nonAlnum, '-')
      .replaceAll(_edgeDashes, '');
}

/// True when [slug] is accepted by the shared feedback endpoint's server-side
/// validation (`^[a-z0-9-]{1,80}$` in web/src/lib/feedback.ts). A place whose name
/// slugifies to nothing usable (e.g. a purely non-Latin name) fails here, and the
/// caller skips the community beacon rather than sending a vote that is dropped.
bool isValidSlug(String slug) =>
    slug.isNotEmpty && slug.length <= 80 && RegExp(r'^[a-z0-9-]+$').hasMatch(slug);
