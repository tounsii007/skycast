package com.weathervio.api.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

/** Null-safety contract of the Jackson readers — missing nodes must never NPE. */
class JsonUtilTest {

    private static final ObjectMapper M = new ObjectMapper();

    private static JsonNode node(String json) throws Exception {
        return M.readTree(json);
    }

    @Test
    void scalarReadersDefaultOnMissingOrNull() throws Exception {
        JsonNode n = node("{\"a\": 3.5, \"b\": 7, \"s\": \"hi\", \"nul\": null}");
        assertThat(JsonUtil.d(n, "a")).isEqualTo(3.5);
        assertThat(JsonUtil.d(n, "missing")).isZero();
        assertThat(JsonUtil.d(n, "nul")).isZero();
        assertThat(JsonUtil.i(n, "b")).isEqualTo(7);
        assertThat(JsonUtil.i(n, "missing")).isZero();
        assertThat(JsonUtil.s(n, "s")).isEqualTo("hi");
        assertThat(JsonUtil.s(n, "missing")).isNull();
    }

    @Test
    void nullParentIsSafe() {
        assertThat(JsonUtil.d(null, "x")).isZero();
        assertThat(JsonUtil.i(null, "x")).isZero();
        assertThat(JsonUtil.s(null, "x")).isNull();
        assertThat(JsonUtil.isDay(null, "is_day")).isFalse();
    }

    @Test
    void arrayReadersHandleBounds() throws Exception {
        JsonNode arr = node("[10.0, 20.0, 30.0]");
        assertThat(JsonUtil.atIndex(arr, 1)).isEqualTo(20.0);
        assertThat(JsonUtil.atIndex(arr, 9)).isZero();
        assertThat(JsonUtil.atIndex(null, 0)).isZero();
        assertThat(JsonUtil.intAt(arr, 2)).isEqualTo(30);
        assertThat(JsonUtil.strAt(arr, 0)).isEqualTo("10.0");
        assertThat(JsonUtil.strAt(arr, 9)).isNull();
    }

    @Test
    void isDayAndBoolAt() throws Exception {
        assertThat(JsonUtil.isDay(node("{\"is_day\":1}"), "is_day")).isTrue();
        assertThat(JsonUtil.isDay(node("{\"is_day\":0}"), "is_day")).isFalse();
        assertThat(JsonUtil.boolAt(node("[1,0]"), 0)).isTrue();
        assertThat(JsonUtil.boolAt(node("[1,0]"), 1)).isFalse();
    }

    @Test
    void nearestHourIndexMatchesPrefixOrFallsBackToZero() throws Exception {
        JsonNode times = node("[\"2026-06-13T09:00\",\"2026-06-13T10:00\",\"2026-06-13T11:00\"]");
        assertThat(JsonUtil.nearestHourIndex(times, "2026-06-13T10:00")).isEqualTo(1);
        assertThat(JsonUtil.nearestHourIndex(times, "2026-06-13T23:00")).isZero(); // not found
        assertThat(JsonUtil.nearestHourIndex(times, null)).isZero();
        assertThat(JsonUtil.nearestHourIndex(null, "x")).isZero();
    }
}
