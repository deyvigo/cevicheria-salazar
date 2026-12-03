package com.salazar.api.common.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/** Identity of the business as it must appear in documents such as the complaint sheet; empty values are skipped. */
@ConfigurationProperties(prefix = "app.business")
public record BusinessProperties(String legalName, String ruc, String address) {
    public BusinessProperties {
        legalName = legalName == null ? "" : legalName.trim();
        ruc = ruc == null ? "" : ruc.trim();
        address = address == null ? "" : address.trim();
    }
}
