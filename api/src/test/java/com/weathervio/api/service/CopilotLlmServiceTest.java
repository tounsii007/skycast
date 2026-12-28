package com.weathervio.api.service;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;
import static org.assertj.core.api.Assertions.*;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.*;
import static org.springframework.test.web.client.response.MockRestResponseCreators.*;

class CopilotLlmServiceTest {
    private final RestClient.Builder builder = RestClient.builder();
    private final MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
    private final CopilotLlmService service = new CopilotLlmService(builder);

    private void keys(String value) {
        for (String field : new String[]{"anthropicKey", "geminiKey", "groqKey", "openrouterKey"})
            ReflectionTestUtils.setField(service, field, value);
        ReflectionTestUtils.setField(service, "openrouterReferer", "https://weathervio.com");
    }

    @Test void unconfiguredProvidersFailOverWithoutAnyNetworkCall() {
        keys("");
        assertThat(service.anthropic("{}").getStatusCode().value()).isEqualTo(503);
        assertThat(service.gemini(null, "{}").getStatusCode().value()).isEqualTo(503);
        assertThat(service.groq("{}").getStatusCode().value()).isEqualTo(503);
        assertThat(service.openrouter("{}").getStatusCode().value()).isEqualTo(503);
        server.verify();
    }

    @Test void providerAuthenticationAndErrorStatusesAreForwardedCorrectly() {
        keys("fixture-key");
        server.expect(requestTo("https://api.anthropic.com/v1/messages"))
                .andExpect(header("x-api-key", "fixture-key"))
                .andExpect(header("anthropic-version", "2023-06-01"))
                .andRespond(withStatus(HttpStatus.TOO_MANY_REQUESTS).body("{\"error\":\"limited\"}").contentType(MediaType.APPLICATION_JSON));
        assertThat(service.anthropic("{}").getStatusCode().value()).isEqualTo(429);
        server.verify(); server.reset();
        server.expect(requestTo("https://api.groq.com/openai/v1/chat/completions"))
                .andExpect(header("Authorization", "Bearer fixture-key")).andRespond(withSuccess("{}", MediaType.APPLICATION_JSON));
        assertThat(service.groq("{}").getBody()).isEqualTo("{}");
        server.verify(); server.reset();
        server.expect(requestTo("https://openrouter.ai/api/v1/chat/completions"))
                .andExpect(header("Authorization", "Bearer fixture-key"))
                .andExpect(header("HTTP-Referer", "https://weathervio.com"))
                .andRespond(withSuccess("{}", MediaType.APPLICATION_JSON));
        assertThat(service.openrouter("{}").getStatusCode().value()).isEqualTo(200);
        server.verify();
    }

    @Test void modelNamesCannotInjectAPathOrAQueryAndTransportErrorsAreSanitized() {
        keys("fixture-key");
        server.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent"))
                .andExpect(header("x-goog-api-key", "fixture-key"))
                .andRespond(withException(new java.io.IOException("private upstream body")));
        assertThatThrownBy(() -> service.gemini("../other?key=bad", "{}"))
                .isInstanceOf(com.weathervio.api.exception.UpstreamException.class)
                .hasMessage("llm proxy failed");
        server.verify();
    }
}
