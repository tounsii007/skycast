package com.weathervio.api.service;

import com.fasterxml.jackson.databind.JsonNode;

/**
 * Null-safe readers over Jackson trees — keeps the mapping in the provider adapters and the
 * remaining JsonNode-based services terse. Public so provider adapters (which own the upstream
 * wire format) can share it; services should prefer the typed provider model.
 */
public final class JsonUtil {
    private JsonUtil() {}

    public static double d(JsonNode n) {
        return n == null || n.isNull() ? 0 : n.asDouble();
    }

    public static double d(JsonNode parent, String field) {
        return parent == null ? 0 : d(parent.get(field));
    }

    public static int i(JsonNode parent, String field) {
        JsonNode n = parent == null ? null : parent.get(field);
        return n == null || n.isNull() ? 0 : n.asInt();
    }

    public static boolean isDay(JsonNode parent, String field) {
        return i(parent, field) == 1;
    }

    public static String s(JsonNode parent, String field) {
        JsonNode n = parent == null ? null : parent.get(field);
        return n == null || n.isNull() ? null : n.asText();
    }

    public static double atIndex(JsonNode arr, int idx) {
        return arr != null && arr.has(idx) ? arr.get(idx).asDouble() : 0;
    }

    public static int intAt(JsonNode arr, int idx) {
        return arr != null && arr.has(idx) ? arr.get(idx).asInt() : 0;
    }

    /** Null-safe {@code is_day}-style flag read at an array index (1 → true). */
    public static boolean boolAt(JsonNode arr, int idx) {
        return intAt(arr, idx) == 1;
    }

    public static String strAt(JsonNode arr, int idx) {
        return arr != null && arr.has(idx) ? arr.get(idx).asText() : null;
    }

    /** Index in {@code times} whose hour-prefix matches {@code target}; 0 if not found. */
    public static int nearestHourIndex(JsonNode times, String target) {
        if (times == null || target == null) return 0;
        String t = target.length() >= 13 ? target.substring(0, 13) : target;
        for (int k = 0; k < times.size(); k++) {
            String v = times.get(k).asText();
            if (v.length() >= 13 && v.substring(0, 13).equals(t)) return k;
        }
        return 0;
    }
}
