package com.skycast.api.service;

import com.fasterxml.jackson.databind.JsonNode;

/** Null-safe readers over Jackson trees — keeps the mapping services terse. */
final class JsonUtil {
    private JsonUtil() {}

    static double d(JsonNode n) {
        return n == null || n.isNull() ? 0 : n.asDouble();
    }

    static double d(JsonNode parent, String field) {
        return parent == null ? 0 : d(parent.get(field));
    }

    static int i(JsonNode parent, String field) {
        JsonNode n = parent == null ? null : parent.get(field);
        return n == null || n.isNull() ? 0 : n.asInt();
    }

    static boolean isDay(JsonNode parent, String field) {
        return i(parent, field) == 1;
    }

    static String s(JsonNode parent, String field) {
        JsonNode n = parent == null ? null : parent.get(field);
        return n == null || n.isNull() ? null : n.asText();
    }

    static double atIndex(JsonNode arr, int idx) {
        return arr != null && arr.has(idx) ? arr.get(idx).asDouble() : 0;
    }

    static int intAt(JsonNode arr, int idx) {
        return arr != null && arr.has(idx) ? arr.get(idx).asInt() : 0;
    }

    static String strAt(JsonNode arr, int idx) {
        return arr != null && arr.has(idx) ? arr.get(idx).asText() : null;
    }
}
