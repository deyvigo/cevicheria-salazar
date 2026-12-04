package com.salazar.api.negocio.dto;

import com.salazar.api.negocio.BusinessDetails;

/** Public view for the store: never includes the complaints e-mail. */
public record BusinessInfoResponse(
        String about, String legalName, String ruc, String address, String phone, String hours) {
    public static BusinessInfoResponse from(BusinessDetails details) {
        return new BusinessInfoResponse(
                details.about(),
                details.legalName(),
                details.ruc(),
                details.address(),
                details.phone(),
                details.hours());
    }
}
