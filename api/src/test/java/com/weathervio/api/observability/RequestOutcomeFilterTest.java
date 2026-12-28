package com.weathervio.api.observability;

import ch.qos.logback.classic.Logger;
import ch.qos.logback.classic.spi.ILoggingEvent;
import ch.qos.logback.core.read.ListAppender;
import org.junit.jupiter.api.Test;
import org.slf4j.LoggerFactory;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.http.HttpStatus;
import jakarta.servlet.ServletException;
import static org.assertj.core.api.Assertions.*;

class RequestOutcomeFilterTest {
    @Test void successfulRequestsAreQuietAndClientErrorsRemainTraceable() throws Exception {
        Logger logger = (Logger) LoggerFactory.getLogger("http.errors");
        var captured = new ListAppender<ILoggingEvent>(); captured.start(); logger.addAppender(captured);
        try {
            var filter = new RequestOutcomeFilter();
            var request = new MockHttpServletRequest("GET", "/api/v1/forecast");
            var response = new MockHttpServletResponse();
            filter.doFilter(request, response, (_, _) -> {});
            assertThat(captured.list).isEmpty();
            request.setQueryString("lat=52&lon=13");
            request.addHeader("X-Forwarded-For", "192.0.2.1, 10.0.0.2");
            filter.doFilter(request, response, (_, _) -> response.setStatus(400));
            assertThat(captured.list.getFirst().getFormattedMessage()).contains("/api/v1/forecast?lat=52&lon=13", "400", "192.0.2.1");
        } finally { logger.detachAppender(captured); captured.stop(); }
    }

    @Test void upstreamRefusalsHaveOneLineAndUnexpectedExceptionsKeepTheirStack() throws Exception {
        Logger logger = (Logger) LoggerFactory.getLogger("http.errors");
        var captured = new ListAppender<ILoggingEvent>(); captured.start(); logger.addAppender(captured);
        try {
            var filter = new RequestOutcomeFilter();
            var request = new MockHttpServletRequest("GET", "/api/v1/forecast");
            var response = new MockHttpServletResponse();
            request.setAttribute("org.springframework.web.servlet.DispatcherServlet.EXCEPTION",
                    new RuntimeException("provider\n" + "x".repeat(500), new HttpClientErrorException(HttpStatus.TOO_MANY_REQUESTS)));
            filter.doFilter(request, response, (_, _) -> response.setStatus(503));
            assertThat(captured.list.getFirst().getFormattedMessage()).doesNotContain("\n");
            assertThat(captured.list.getFirst().getThrowableProxy()).isNull();
            request.removeAttribute("org.springframework.web.servlet.DispatcherServlet.EXCEPTION");
            assertThatThrownBy(() -> filter.doFilter(request, response, (_, _) -> { throw new ServletException("defect"); }))
                    .isInstanceOf(ServletException.class);
            assertThat(captured.list.getLast().getThrowableProxy()).isNotNull();
        } finally { logger.detachAppender(captured); captured.stop(); }
    }
}
