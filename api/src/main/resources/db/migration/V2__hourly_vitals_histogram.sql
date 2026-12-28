-- Bounded histogram cells, no visitor identifiers, URLs, IPs or per-event records.
CREATE TABLE web_vitals_hourly (
  hour TIMESTAMPTZ NOT NULL,
  metric TEXT NOT NULL,
  rating TEXT NOT NULL,
  route_family TEXT NOT NULL,
  device_class TEXT NOT NULL,
  bucket DOUBLE PRECISION NOT NULL,
  sample_count BIGINT NOT NULL DEFAULT 0,
  value_sum DOUBLE PRECISION NOT NULL DEFAULT 0,
  PRIMARY KEY (hour, metric, rating, route_family, device_class, bucket)
);
