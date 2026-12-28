-- Additive baseline: preserves existing rows, indexes and the external places dataset.

CREATE TABLE IF NOT EXISTS web_vitals (
  metric       TEXT             NOT NULL,
  rating       TEXT             NOT NULL,
  sample_count BIGINT           NOT NULL DEFAULT 0,
  value_sum    DOUBLE PRECISION NOT NULL DEFAULT 0,
  last_seen    TIMESTAMPTZ      NOT NULL DEFAULT now(),
  PRIMARY KEY (metric, rating)
);

CREATE TABLE IF NOT EXISTS place_feedback (
  slug           TEXT        NOT NULL,
  country_code   TEXT        NOT NULL DEFAULT '',
  accurate_count BIGINT      NOT NULL DEFAULT 0,
  off_count      BIGINT      NOT NULL DEFAULT 0,
  last_vote      TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (slug, country_code)
);

CREATE TABLE IF NOT EXISTS push_subscriptions (
  endpoint      TEXT PRIMARY KEY,
  p256dh        TEXT NOT NULL,
  auth          TEXT NOT NULL,
  lat           DOUBLE PRECISION NOT NULL,
  lon           DOUBLE PRECISION NOT NULL,
  lang          TEXT NOT NULL DEFAULT 'en',
  units         TEXT NOT NULL DEFAULT 'metric',
  name          TEXT NOT NULL DEFAULT '',
  country_code  TEXT NOT NULL DEFAULT '',
  last_alert    TEXT,
  last_sent_at  TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS api_stats (
  endpoint     TEXT        NOT NULL,
  method       TEXT        NOT NULL,
  call_count   BIGINT      NOT NULL DEFAULT 0,
  err_count    BIGINT      NOT NULL DEFAULT 0,
  total_ms     BIGINT      NOT NULL DEFAULT 0,
  first_called TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_called  TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (endpoint, method)
);

CREATE TABLE IF NOT EXISTS view_stats (
  view       TEXT        PRIMARY KEY,
  hit_count  BIGINT      NOT NULL DEFAULT 0,
  first_seen TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_seen  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS page_stats (
  path       TEXT        PRIMARY KEY,
  category   TEXT        NOT NULL DEFAULT '',
  hit_count  BIGINT      NOT NULL DEFAULT 0,
  first_seen TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_seen  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS page_stats_cat_idx ON page_stats (category);

CREATE TABLE IF NOT EXISTS dim_stats (
  dim        TEXT        NOT NULL,
  value      TEXT        NOT NULL,
  hit_count  BIGINT      NOT NULL DEFAULT 0,
  first_seen TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_seen  TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (dim, value)
);

CREATE TABLE IF NOT EXISTS seo_gsc_search (
  date DATE NOT NULL, dim TEXT NOT NULL, key TEXT NOT NULL,
  clicks INT NOT NULL DEFAULT 0, impressions INT NOT NULL DEFAULT 0,
  ctr DOUBLE PRECISION NOT NULL DEFAULT 0, position DOUBLE PRECISION NOT NULL DEFAULT 0,
  PRIMARY KEY (date, dim, key)
);

CREATE INDEX IF NOT EXISTS seo_gsc_search_dim_date ON seo_gsc_search (dim, date);

CREATE TABLE IF NOT EXISTS seo_sitemap_status (
  date DATE NOT NULL, sitemap TEXT NOT NULL,
  submitted BIGINT NOT NULL DEFAULT 0, indexed BIGINT NOT NULL DEFAULT 0,
  warnings INT NOT NULL DEFAULT 0, errors INT NOT NULL DEFAULT 0,
  PRIMARY KEY (date, sitemap)
);

CREATE TABLE IF NOT EXISTS seo_adsense (
  date DATE NOT NULL, dim TEXT NOT NULL, key TEXT NOT NULL,
  earnings NUMERIC(12,2) NOT NULL DEFAULT 0, page_views BIGINT NOT NULL DEFAULT 0,
  clicks BIGINT NOT NULL DEFAULT 0,
  PRIMARY KEY (date, dim, key)
);

CREATE TABLE IF NOT EXISTS location_hero_images (
  place_key         TEXT        PRIMARY KEY,
  provider          TEXT        NOT NULL DEFAULT '',
  provider_image_id TEXT        NOT NULL DEFAULT '',
  image_url         TEXT        NOT NULL DEFAULT '',
  photographer      TEXT        NOT NULL DEFAULT '',
  photographer_url  TEXT        NOT NULL DEFAULT '',
  provider_url      TEXT        NOT NULL DEFAULT '',
  width             INT         NOT NULL DEFAULT 0,
  height            INT         NOT NULL DEFAULT 0,
  dominant_color    TEXT        NOT NULL DEFAULT '',
  object_position   TEXT        NOT NULL DEFAULT 'center',
  query_used        TEXT        NOT NULL DEFAULT '',
  title             TEXT        NOT NULL DEFAULT '',
  quality_score     DOUBLE PRECISION NOT NULL DEFAULT 0,
  rules_version     INT         NOT NULL DEFAULT 0,
  verified          BOOLEAN     NOT NULL DEFAULT false,
  place             TEXT        NOT NULL DEFAULT '',
  last_checked_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS hero_images_misses ON location_hero_images (last_checked_at) WHERE image_url = '';

ALTER TABLE location_hero_images ADD COLUMN IF NOT EXISTS rules_version INT NOT NULL DEFAULT 0;

ALTER TABLE location_hero_images ADD COLUMN IF NOT EXISTS title TEXT NOT NULL DEFAULT '';

CREATE TABLE IF NOT EXISTS om_immutable_cache (
  source     TEXT        NOT NULL,
  query_hash TEXT        NOT NULL,
  body       TEXT        NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (source, query_hash)
);
