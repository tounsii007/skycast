package com.weathervio.api.observability;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.FilterChain;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import java.nio.charset.StandardCharsets;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;

/**
 * Coverage of the keyed-LLM-relay auth gate: fail-closed when unconfigured, constant-time token
 * check, the size cap (including the {@code Transfer-Encoding: chunked} bypass it must now block),
 * and the hard per-token daily budget. Invoked directly with Spring's servlet mocks — no container.
 */
class LlmRelayAuthFilterTest {

    private static final ObjectMapper MAPPER = new ObjectMapper();
    private static final String LLM = "/api/v1/llm/anthropic";
    private static final String TOKEN = "s3cret-relay-token";

    /** A request that carries a body but reports NO Content-Length — i.e. chunked transfer encoding. */
    private static final class ChunkedRequest extends MockHttpServletRequest {
        ChunkedRequest(String method, String uri) { super(method, uri); }
        @Override public int getContentLength() { return -1; }
        @Override public long getContentLengthLong() { return -1; }
    }

    private static MockHttpServletRequest req(byte[] body, String token) {
        MockHttpServletRequest r = new MockHttpServletRequest("POST", LLM);
        r.setContent(body);
        if (token != null) r.addHeader("X-Copilot-Token", token);
        return r;
    }

    @Test
    void failsClosedWhenTokenUnset() throws Exception {
        var filter = new LlmRelayAuthFilter(MAPPER, "", 65536, 0);
        FilterChain chain = mock(FilterChain.class);
        MockHttpServletResponse res = new MockHttpServletResponse();

        filter.doFilter(req("{}".getBytes(StandardCharsets.UTF_8), TOKEN), res, chain);

        assertThat(res.getStatus()).isEqualTo(HttpStatus.SERVICE_UNAVAILABLE.value());
        verify(chain, never()).doFilter(any(), any());
    }

    @Test
    void rejectsMissingOrWrongToken() throws Exception {
        var filter = new LlmRelayAuthFilter(MAPPER, TOKEN, 65536, 0);
        FilterChain chain = mock(FilterChain.class);
        MockHttpServletResponse res = new MockHttpServletResponse();

        filter.doFilter(req("{}".getBytes(StandardCharsets.UTF_8), "wrong"), res, chain);

        assertThat(res.getStatus()).isEqualTo(HttpStatus.UNAUTHORIZED.value());
        verify(chain, never()).doFilter(any(), any());
    }

    @Test
    void passesValidRequestAndReplaysBody() throws Exception {
        var filter = new LlmRelayAuthFilter(MAPPER, TOKEN, 65536, 0);
        FilterChain chain = mock(FilterChain.class);
        MockHttpServletResponse res = new MockHttpServletResponse();
        byte[] body = "{\"model\":\"x\"}".getBytes(StandardCharsets.UTF_8);

        filter.doFilter(req(body, TOKEN), res, chain);

        var captor = org.mockito.ArgumentCaptor.forClass(jakarta.servlet.ServletRequest.class);
        verify(chain, times(1)).doFilter(captor.capture(), any());
        // The downstream controller must be able to read the ORIGINAL body from the wrapper.
        byte[] replayed = captor.getValue().getInputStream().readAllBytes();
        assertThat(replayed).isEqualTo(body);
    }

    @Test
    void rejectsOversizedBodyByContentLength() throws Exception {
        var filter = new LlmRelayAuthFilter(MAPPER, TOKEN, 8, 0); // 8-byte cap
        FilterChain chain = mock(FilterChain.class);
        MockHttpServletResponse res = new MockHttpServletResponse();

        filter.doFilter(req("0123456789ABCDEF".getBytes(StandardCharsets.UTF_8), TOKEN), res, chain);

        assertThat(res.getStatus()).isEqualTo(HttpStatus.PAYLOAD_TOO_LARGE.value());
        verify(chain, never()).doFilter(any(), any());
    }

    @Test
    void rejectsOversizedChunkedBodyWithoutContentLength() throws Exception {
        // The H1 regression: a chunked request omits Content-Length (reports -1), so the old
        // header-only check waved it through. The capped read must still reject it.
        var filter = new LlmRelayAuthFilter(MAPPER, TOKEN, 8, 0);
        FilterChain chain = mock(FilterChain.class);
        MockHttpServletResponse res = new MockHttpServletResponse();

        ChunkedRequest r = new ChunkedRequest("POST", LLM);
        r.setContent("0123456789ABCDEF".getBytes(StandardCharsets.UTF_8));
        r.addHeader("X-Copilot-Token", TOKEN);

        filter.doFilter(r, res, chain);

        assertThat(res.getStatus()).isEqualTo(HttpStatus.PAYLOAD_TOO_LARGE.value());
        verify(chain, never()).doFilter(any(), any());
    }

    @Test
    void enforcesDailyBudget() throws Exception {
        var filter = new LlmRelayAuthFilter(MAPPER, TOKEN, 65536, 1); // budget = 1/day
        FilterChain chain = mock(FilterChain.class);

        // 1st authorized request is within budget.
        MockHttpServletResponse ok = new MockHttpServletResponse();
        filter.doFilter(req("{}".getBytes(StandardCharsets.UTF_8), TOKEN), ok, chain);
        assertThat(ok.getStatus()).isEqualTo(HttpStatus.OK.value());

        // 2nd exhausts it → 429 + Retry-After, chain NOT advanced again.
        MockHttpServletResponse over = new MockHttpServletResponse();
        filter.doFilter(req("{}".getBytes(StandardCharsets.UTF_8), TOKEN), over, chain);
        assertThat(over.getStatus()).isEqualTo(HttpStatus.TOO_MANY_REQUESTS.value());
        assertThat(over.getHeader(HttpHeaders.RETRY_AFTER)).isNotNull();
        verify(chain, times(1)).doFilter(any(), any());
    }

    @Test
    void clampsNonPositiveBudgetToSafeDefaultInsteadOfDisablingTheLimit() throws Exception {
        // SECURITY: zero/negative configuration used to make the relay unlimited.
        // The first 200 requests now consume the conservative built-in allowance.
        var filter = new LlmRelayAuthFilter(MAPPER, TOKEN, 65536, 0);
        FilterChain chain = mock(FilterChain.class);
        byte[] body = "{}".getBytes(StandardCharsets.UTF_8);

        for (int i = 0; i < 200; i++) {
            MockHttpServletResponse withinBudget = new MockHttpServletResponse();
            filter.doFilter(req(body, TOKEN), withinBudget, chain);
            assertThat(withinBudget.getStatus()).isEqualTo(HttpStatus.OK.value());
        }

        MockHttpServletResponse over = new MockHttpServletResponse();
        filter.doFilter(req(body, TOKEN), over, chain);

        assertThat(over.getStatus()).isEqualTo(HttpStatus.TOO_MANY_REQUESTS.value());
        verify(chain, times(200)).doFilter(any(), any());
    }
}
