CREATE TABLE controlled_weather_account (
    account text PRIMARY KEY,
    blocked_until timestamptz,
    reason text,
    failures integer NOT NULL DEFAULT 0,
    throttles integer NOT NULL DEFAULT 0,
    probe_until timestamptz,
    probe_owner uuid,
    last_attempt timestamptz,
    dispatch_until timestamptz,
    dispatch_owner uuid,
    next_dispatch timestamptz
);

CREATE TABLE controlled_weather_attempt (
    id uuid PRIMARY KEY,
    account text NOT NULL REFERENCES controlled_weather_account(account),
    attempted_at timestamptz NOT NULL,
    units integer NOT NULL CHECK (units > 0),
    live_test boolean NOT NULL DEFAULT false
);
CREATE INDEX controlled_weather_attempt_window ON controlled_weather_attempt(account, attempted_at);
CREATE INDEX controlled_weather_attempt_live_test ON controlled_weather_attempt(account) WHERE live_test;

CREATE TABLE controlled_weather_bucket (
    account text NOT NULL REFERENCES controlled_weather_account(account),
    window_name text NOT NULL,
    period_start timestamptz NOT NULL,
    units bigint NOT NULL CHECK (units >= 0),
    PRIMARY KEY (account, window_name, period_start)
);

CREATE TABLE controlled_weather_location (
    feed_key text PRIMARY KEY,
    owner uuid,
    lease_until timestamptz,
    next_fetch timestamptz,
    last_modified text
);

-- Derived data only. This cache is excluded from backup and can be rebuilt.
CREATE UNLOGGED TABLE controlled_weather_cache (
    feed_key text NOT NULL REFERENCES controlled_weather_location(feed_key) ON DELETE CASCADE,
    part text NOT NULL CHECK (part IN ('current', 'forecast')),
    payload text NOT NULL,
    fetched_at timestamptz NOT NULL,
    fresh_until timestamptz NOT NULL,
    purge_at timestamptz NOT NULL,
    PRIMARY KEY (feed_key, part),
    CHECK (fetched_at <= fresh_until AND fresh_until <= purge_at)
);
CREATE INDEX controlled_weather_cache_expiry ON controlled_weather_cache(purge_at);
