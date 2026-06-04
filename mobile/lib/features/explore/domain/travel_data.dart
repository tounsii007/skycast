class Destination {
  final String name;
  final String country;
  final String countryCode;
  final double lat;
  final double lon;
  final String? blurb;
  const Destination(this.name, this.country, this.countryCode, this.lat, this.lon, [this.blurb]);
}

const kCities = <Destination>[
  Destination('Lisbon', 'Portugal', 'PT', 38.7223, -9.1393),
  Destination('Barcelona', 'Spain', 'ES', 41.3874, 2.1686),
  Destination('Rome', 'Italy', 'IT', 41.9028, 12.4964),
  Destination('Athens', 'Greece', 'GR', 37.9838, 23.7275),
  Destination('Dubai', 'UAE', 'AE', 25.2048, 55.2708),
  Destination('Cape Town', 'South Africa', 'ZA', -33.9249, 18.4241),
  Destination('Sydney', 'Australia', 'AU', -33.8688, 151.2093),
  Destination('Tokyo', 'Japan', 'JP', 35.6762, 139.6503),
  Destination('Singapore', 'Singapore', 'SG', 1.3521, 103.8198),
  Destination('Bangkok', 'Thailand', 'TH', 13.7563, 100.5018),
  Destination('Marrakesh', 'Morocco', 'MA', 31.6295, -7.9811),
  Destination('Istanbul', 'Türkiye', 'TR', 41.0082, 28.9784),
  Destination('Mexico City', 'Mexico', 'MX', 19.4326, -99.1332),
  Destination('Rio de Janeiro', 'Brazil', 'BR', -22.9068, -43.1729),
  Destination('Los Angeles', 'USA', 'US', 34.0522, -118.2437),
  Destination('Honolulu', 'USA', 'US', 21.3069, -157.8583),
  Destination('Paris', 'France', 'FR', 48.8566, 2.3522),
  Destination('Reykjavík', 'Iceland', 'IS', 64.1466, -21.9426),
];

const kBeaches = <Destination>[
  Destination('Maldives', 'Maldives', 'MV', 3.2028, 73.2207, 'Turquoise atolls'),
  Destination('Algarve', 'Portugal', 'PT', 37.0179, -7.9304, 'Golden cliffs'),
  Destination('Mykonos', 'Greece', 'GR', 37.4467, 25.3289, 'Aegean blue'),
  Destination('Maui', 'USA', 'US', 20.7984, -156.3319, 'Pacific surf'),
  Destination('Phuket', 'Thailand', 'TH', 7.8804, 98.3923, 'Andaman coast'),
  Destination('Tulum', 'Mexico', 'MX', 20.2114, -87.4654, 'Caribbean sand'),
  Destination('Gold Coast', 'Australia', 'AU', -28.0167, 153.4, 'Surfers paradise'),
  Destination('Zanzibar', 'Tanzania', 'TZ', -6.1659, 39.2026, 'Spice island'),
];

const kSki = <Destination>[
  Destination('Zermatt', 'Switzerland', 'CH', 46.0207, 7.7491, 'Matterhorn slopes'),
  Destination('Chamonix', 'France', 'FR', 45.9237, 6.8694, 'Mont Blanc'),
  Destination('St. Anton', 'Austria', 'AT', 47.13, 10.2641, 'Arlberg powder'),
  Destination('Aspen', 'USA', 'US', 39.1911, -106.8175, 'Rocky Mountain'),
  Destination('Whistler', 'Canada', 'CA', 50.1163, -122.9574, 'Coast Mountains'),
  Destination('Niseko', 'Japan', 'JP', 42.8048, 140.6874, 'Hokkaido powder'),
  Destination('Val Thorens', 'France', 'FR', 45.2976, 6.5807, 'High-altitude snow'),
  Destination('Cortina', 'Italy', 'IT', 46.5405, 12.1357, 'Dolomites'),
];
