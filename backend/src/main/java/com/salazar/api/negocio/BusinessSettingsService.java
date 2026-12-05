package com.salazar.api.negocio;

import java.time.Instant;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@EnableConfigurationProperties(BusinessProperties.class)
public class BusinessSettingsService {
    private final BusinessSettingsRepository repository;
    private final BusinessProperties defaults;

    @Transactional(readOnly = true)
    public BusinessDetails current() {
        BusinessSettings settings = load();
        if (settings.neverSaved()) {
            // Deployments configured these through environment variables before the panel could edit them
            return new BusinessDetails(
                    settings.getAbout(),
                    defaults.legalName(),
                    defaults.ruc(),
                    defaults.address(),
                    settings.getPhone(),
                    settings.getHours(),
                    defaults.complaintsEmail());
        }
        return new BusinessDetails(
                settings.getAbout(),
                settings.getLegalName(),
                settings.getRuc(),
                settings.getAddress(),
                settings.getPhone(),
                settings.getHours(),
                settings.getComplaintsEmail());
    }

    @Transactional
    public BusinessDetails update(BusinessDetails details, Long adminId) {
        BusinessSettings settings = load();
        settings.update(details, adminId, Instant.now());
        return current();
    }

    private BusinessSettings load() {
        return repository
                .findById(BusinessSettings.ID)
                .orElseThrow(() -> new IllegalStateException("The business_settings row is missing"));
    }
}
