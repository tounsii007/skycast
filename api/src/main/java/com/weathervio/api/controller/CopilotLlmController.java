package com.weathervio.api.controller;

import com.weathervio.api.ApiPaths;
import com.weathervio.api.config.StandardErrorResponses;
import com.weathervio.api.service.CopilotLlmService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Copilot LLM passthrough endpoints — one per chat provider. The client POSTs a
 * provider-shaped chat request; the backend forwards it with the provider's API key
 * injected (the key never leaves the backend). Mirrors the weather passthrough: the
 * web copilot adapters + the mobile copilot point their endpoints here when
 * SKYCAST_BACKEND_ORIGIN / SKYCAST_API is set.
 */
@RestController
@RequestMapping(ApiPaths.API_V1 + "/llm")
@RequiredArgsConstructor
@StandardErrorResponses
@Tag(name = "Copilot LLM proxy", description = "Keyed chat-provider passthrough; the copilot's LLM data path")
public class CopilotLlmController {

    private final CopilotLlmService llm;

    @PostMapping("/anthropic")
    @Operation(summary = "Anthropic Messages passthrough (key injected server-side)")
    public ResponseEntity<String> anthropic(@RequestBody String body) {
        return json(llm.anthropic(body));
    }

    @PostMapping("/gemini")
    @Operation(summary = "Google Gemini generateContent passthrough")
    public ResponseEntity<String> gemini(@RequestParam(required = false) String model, @RequestBody String body) {
        return json(llm.gemini(model, body));
    }

    @PostMapping("/groq")
    @Operation(summary = "Groq OpenAI-compatible chat passthrough")
    public ResponseEntity<String> groq(@RequestBody String body) {
        return json(llm.groq(body));
    }

    @PostMapping("/openrouter")
    @Operation(summary = "OpenRouter OpenAI-compatible chat passthrough")
    public ResponseEntity<String> openrouter(@RequestBody String body) {
        return json(llm.openrouter(body));
    }

    private static ResponseEntity<String> json(ResponseEntity<String> upstream) {
        return ResponseEntity.status(upstream.getStatusCode())
                .contentType(MediaType.APPLICATION_JSON)
                .body(upstream.getBody());
    }
}
