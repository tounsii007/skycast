package com.weathervio.api.service;

import com.weathervio.api.exception.UpstreamException;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.function.Consumer;

/**
 * Copilot LLM passthrough — the SAME logic as the keyless weather passthrough, but for
 * the (keyed) chat providers. The clients (web copilot adapters + the mobile copilot)
 * POST a provider-shaped request body here; this service forwards it to the real provider
 * and INJECTS that provider's API key + auth, so the key lives ONLY in the backend — never
 * in the web env, the browser or the mobile bundle. The body + status are forwarded
 * verbatim (LLM calls are non-streaming), so the clients' per-provider adapters are
 * unchanged. Multi-provider failover/cooldown orchestration stays client-side.
 *
 * Keys are read from the SAME env var names the web app used, so they move over unchanged:
 * ANTHROPIC_API_KEY, GEMINI_API_KEY, GROQ_API_KEY, OPENROUTER_API_KEY.
 */
@Slf4j
@Service
public class CopilotLlmService {

    private final RestClient http;

    @Value("${ANTHROPIC_API_KEY:}")
    private String anthropicKey;
    @Value("${GEMINI_API_KEY:}")
    private String geminiKey;
    @Value("${GROQ_API_KEY:}")
    private String groqKey;
    @Value("${OPENROUTER_API_KEY:}")
    private String openrouterKey;
    @Value("${COPILOT_OPENROUTER_REFERER:https://weathervio.com}")
    private String openrouterReferer;

    public CopilotLlmService(RestClient.Builder builder) {
        this.http = builder.build();
    }

    @CircuitBreaker(name = "open-meteo")
    public ResponseEntity<String> anthropic(String body) {
        if (anthropicKey.isBlank()) return notConfigured("anthropic");
        return post("https://api.anthropic.com/v1/messages", body, h -> {
            h.set("x-api-key", anthropicKey);
            h.set("anthropic-version", "2023-06-01");
        });
    }

    // Gemini model ids are alphanumerics + '.', '_', '-' only (e.g. "gemini-2.5-flash").
    // Reject anything else so a caller-supplied "model" cannot inject '/', ':', '?', '..'
    // into the upstream path/query (path-injection on the Google host with our key).
    private static final java.util.regex.Pattern GEMINI_MODEL = java.util.regex.Pattern.compile("^[a-zA-Z0-9._-]{1,64}$");

    @CircuitBreaker(name = "open-meteo")
    public ResponseEntity<String> gemini(String model, String body) {
        if (geminiKey.isBlank()) return notConfigured("gemini");
        String m = (model != null && GEMINI_MODEL.matcher(model).matches()) ? model : "gemini-2.5-flash";
        String url = "https://generativelanguage.googleapis.com/v1beta/models/" + m + ":generateContent";
        return post(url, body, h -> h.set("x-goog-api-key", geminiKey));
    }

    @CircuitBreaker(name = "open-meteo")
    public ResponseEntity<String> groq(String body) {
        if (groqKey.isBlank()) return notConfigured("groq");
        return post("https://api.groq.com/openai/v1/chat/completions", body, h -> h.setBearerAuth(groqKey));
    }

    @CircuitBreaker(name = "open-meteo")
    public ResponseEntity<String> openrouter(String body) {
        if (openrouterKey.isBlank()) return notConfigured("openrouter");
        return post("https://openrouter.ai/api/v1/chat/completions", body, h -> {
            h.setBearerAuth(openrouterKey);
            h.set("HTTP-Referer", openrouterReferer);
            h.set("X-Title", "Weathervio");
        });
    }

    private static ResponseEntity<String> notConfigured(String name) {
        // 503 so the client's failover skips this provider and tries the next.
        return ResponseEntity.status(503).contentType(MediaType.APPLICATION_JSON)
                .body("{\"error\":\"provider_not_configured\",\"provider\":\"" + name + "\"}");
    }

    /** POST the (already provider-shaped) body, injecting auth; forward status + body verbatim. */
    private ResponseEntity<String> post(String url, String body, Consumer<HttpHeaders> auth) {
        try {
            return http.post()
                    .uri(url)
                    .contentType(MediaType.APPLICATION_JSON)
                    .headers(auth)
                    .body(body)
                    .retrieve()
                    .onStatus(status -> true, (req, res) -> { /* forward all statuses; do not throw */ })
                    .toEntity(String.class);
        } catch (RestClientException e) {
            throw new UpstreamException("llm proxy failed");
        }
    }
}
