package com.weathervio.api.controller;

import com.weathervio.api.dto.PushSubscriptionDto;
import com.weathervio.api.persistence.AppStateRepository;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import java.util.List;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

class AppStateControllerTest {
    private final AppStateRepository store = mock(AppStateRepository.class);
    private final AppStateController controller = new AppStateController(store);

    @Test void acceptsLegacyAndSegmentedVitalsAndDiscardsBadMeasurements() {
        controller.vitals(new AppStateController.VitalBody("lcp", "good", 1234.0, "weather", "mobile"));
        verify(store).recordVital("LCP", "good", 1234.0, "weather", "mobile");
        controller.vitals(new AppStateController.VitalBody("CLS", "good", .01, null, null));
        verify(store).recordVital("CLS", "good", .01, null, null);
        clearInvocations(store);
        controller.vitals(new AppStateController.VitalBody(null, null, null, null, null));
        controller.vitals(new AppStateController.VitalBody("CLS", "good", 11.0, null, null));
        controller.vitals(new AppStateController.VitalBody("LCP", "unknown", 123.0, null, null));
        verifyNoInteractions(store);
        when(store.vitalSummary(7)).thenReturn(List.of());
        assertThat(controller.vitalSummary(7)).isEmpty();
    }

    @Test void feedbackAndPushLifecyclePreserveTheirContract() {
        controller.recordFeedback(new AppStateController.FeedbackBody("berlin", null, "accurate"));
        verify(store).recordFeedback("berlin", "", "accurate");
        controller.recordFeedback(new AppStateController.FeedbackBody("berlin", "DE", "other"));
        verify(store).recordFeedback("berlin", "DE", "off");
        controller.recordFeedback(new AppStateController.FeedbackBody(null, null, null));
        when(store.getFeedback("berlin", "DE")).thenReturn(new long[]{3, 1});
        assertThat(controller.getFeedback("berlin", "DE").accurate()).isEqualTo(3);
        var subscription = new PushSubscriptionDto("https://push.example/test", "key", "auth", 52, 13, "de", "metric", "Berlin", "DE", null, null);
        when(store.savePush(subscription)).thenReturn(true, false);
        assertThat(controller.subscribe(subscription).getStatusCode()).isEqualTo(HttpStatus.NO_CONTENT);
        assertThat(controller.subscribe(subscription).getStatusCode()).isEqualTo(HttpStatus.CONFLICT);
        when(store.allPush()).thenReturn(List.of(subscription));
        assertThat(controller.subscriptions()).containsExactly(subscription);
        var credentials = new AppStateController.PushCredentials(subscription.endpoint(), "key", "auth");
        var location = new AppStateRepository.PushLocation(52, 13, "Berlin", "DE");
        when(store.pushLocation(subscription.endpoint(), "key", "auth")).thenReturn(location);
        assertThat(controller.pushStatus(credentials).location()).isEqualTo(location);
        assertThat(controller.pushStatus(new AppStateController.PushCredentials(subscription.endpoint(), "key", "wrong")).location()).isNull();
        controller.markSent(subscription.endpoint(), "warning-1");
        verify(store).markPushSent(subscription.endpoint(), "warning-1");
        controller.clearSent(subscription.endpoint(), "warning-1");
        verify(store).clearPushAlert(subscription.endpoint(), "warning-1");
        controller.unsubscribe(credentials);
        verify(store).deletePush(subscription.endpoint(), "key", "auth");
    }
}
