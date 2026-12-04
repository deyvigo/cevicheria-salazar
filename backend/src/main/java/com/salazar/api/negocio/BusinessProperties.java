package com.salazar.api.negocio;

import org.springframework.boot.context.properties.ConfigurationProperties;

/** Values used until an administrator saves the business settings for the first time. */
@ConfigurationProperties(prefix = "app.business")
public record BusinessProperties(String legalName, String ruc, String address, String complaintsEmail) {
    public BusinessProperties {
        legalName = blankToNull(legalName);
        ruc = blankToNull(ruc);
        address = blankToNull(address);
        complaintsEmail = blankToNull(complaintsEmail);
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.strip();
    }
}
