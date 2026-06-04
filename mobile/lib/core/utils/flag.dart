/// Convert a 2-letter ISO country code to a flag emoji.
String flagEmoji(String cc) {
  if (cc.length != 2) return '🏳️';
  final up = cc.toUpperCase();
  const base = 0x1F1E6;
  return String.fromCharCode(base + up.codeUnitAt(0) - 65) +
      String.fromCharCode(base + up.codeUnitAt(1) - 65);
}

String placeType(String? code) {
  if (code == null) return 'Place';
  if (code.startsWith('PPLC')) return 'Capital';
  if (code.startsWith('PPLA')) return 'City';
  if (code == 'PPL') return 'Town';
  if (code.startsWith('PPLX')) return 'District';
  if (code.startsWith('PPL')) return 'Village';
  return 'Place';
}
