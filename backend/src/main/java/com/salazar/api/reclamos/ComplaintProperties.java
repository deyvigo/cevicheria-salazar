package com.salazar.api.reclamos;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.complaints")
public record ComplaintProperties(String notifyEmail, int maxRequests, Duration requestWindow) {
    public ComplaintProperties {
        notifyEmail = notifyEmail == null ? "" : notifyEmail.trim();
        maxRequests = maxRequests <= 0 ? 5 : maxRequests;
        requestWindow = requestWindow == null ? Duration.ofHours(1) : requestWindow;
    }
}
