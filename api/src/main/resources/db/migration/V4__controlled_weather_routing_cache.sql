ALTER TABLE controlled_weather_cache DROP CONSTRAINT controlled_weather_cache_part_check;
ALTER TABLE controlled_weather_cache ADD CONSTRAINT controlled_weather_cache_part_check
    CHECK (part IN ('current', 'forecast', 'routing'));
