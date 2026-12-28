-- Small deterministic fixture for an EMPTY disposable CI database only.
INSERT INTO countries (code, name, slug, continent) VALUES
  ('DE', 'Germany', 'germany', 'EU'), ('FR', 'France', 'france', 'EU');
INSERT INTO regions (code, country_code, name, slug) VALUES
  ('DE.16', 'DE', 'Berlin', 'berlin'), ('DE.02', 'DE', 'Bavaria', 'bavaria'),
  ('DE.07', 'DE', 'North Rhine-Westphalia', 'north-rhine-westphalia'),
  ('FR.11', 'FR', 'Ile-de-France', 'ile-de-france');
INSERT INTO places (id, name, ascii_name, slug, country_code, admin1_code, region_slug,
  feature_code, latitude, longitude, population, timezone, is_shadowed) VALUES
  (2950159, 'Berlin', 'Berlin', 'berlin', 'DE', 'DE.16', 'berlin', 'PPLC', 52.52, 13.405, 3600000, 'Europe/Berlin', false),
  (2867714, 'München', 'Munchen', 'munich', 'DE', 'DE.02', 'bavaria', 'PPLA', 48.137, 11.575, 1500000, 'Europe/Berlin', false),
  (2886242, 'Köln', 'Koln', 'cologne', 'DE', 'DE.07', 'north-rhine-westphalia', 'PPLA2', 50.938, 6.96, 1000000, 'Europe/Berlin', false),
  (2988507, 'Paris', 'Paris', 'paris', 'FR', 'FR.11', 'ile-de-france', 'PPLC', 48.853, 2.349, 2100000, 'Europe/Paris', false),
  (9000001, 'Berlin', 'Berlin', 'berlin', 'DE', 'DE.02', 'bavaria', 'PPL', 48.6, 11.8, 30, 'Europe/Berlin', true),
  (9000002, 'Cologne', 'Cologne', 'koln', 'FR', 'FR.11', 'ile-de-france', 'PPL', 48.7, 2.5, 10, 'Europe/Paris', false);
INSERT INTO place_aliases (alias_slug, country_code, place_id) VALUES
  ('munchen', 'DE', 2867714), ('muenchen', 'DE', 2867714), ('koln', 'DE', 2886242);
REFRESH MATERIALIZED VIEW country_anchors;
REFRESH MATERIALIZED VIEW place_coverage;
