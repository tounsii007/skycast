package com.weathervio.api.observability;

import jakarta.servlet.ReadListener;
import jakarta.servlet.ServletInputStream;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletRequestWrapper;

import java.io.BufferedReader;
import java.io.ByteArrayInputStream;
import java.io.InputStreamReader;
import java.nio.charset.Charset;
import java.nio.charset.StandardCharsets;

/**
 * Wraps a request around an already-read, in-memory copy of its body so a downstream
 * consumer (the {@code @RequestBody} binding in the LLM controller) can read it again.
 *
 * <p>Used by {@link LlmRelayAuthFilter}: the filter reads the body once — <em>capped</em> —
 * to enforce a hard size limit that {@code Content-Length} alone cannot (a {@code
 * Transfer-Encoding: chunked} request omits {@code Content-Length}, so a header-only check
 * is trivially bypassed). Because the body is at most the cap (64&nbsp;KB), buffering it is
 * bounded and cheap for the small provider-shaped chat payloads this relay carries.
 */
final class CachedBodyHttpServletRequest extends HttpServletRequestWrapper {

    private final byte[] body;

    CachedBodyHttpServletRequest(HttpServletRequest request, byte[] body) {
        super(request);
        this.body = body;
    }

    /** Report the real (post-read) length so the controller/message-converter see the true size. */
    @Override
    public int getContentLength() {
        return body.length;
    }

    @Override
    public long getContentLengthLong() {
        return body.length;
    }

    @Override
    public ServletInputStream getInputStream() {
        ByteArrayInputStream buffer = new ByteArrayInputStream(body);
        return new ServletInputStream() {
            @Override public boolean isFinished() { return buffer.available() == 0; }
            @Override public boolean isReady() { return true; }
            @Override public void setReadListener(ReadListener listener) { /* blocking read only */ }
            @Override public int read() { return buffer.read(); }
        };
    }

    @Override
    public BufferedReader getReader() {
        String enc = getCharacterEncoding();
        Charset cs = enc != null ? Charset.forName(enc) : StandardCharsets.UTF_8;
        return new BufferedReader(new InputStreamReader(new ByteArrayInputStream(body), cs));
    }
}
