package com.salazar.api.admin.dto;

import com.salazar.api.negocio.BusinessDetails;

public record AdminBusinessResponse(
        String about,
        String legalName,
        String ruc,
        String address,
        String phone,
        String hours,
        String complaintsEmail) {
    public static AdminBusinessResponse from(BusinessDetails details) {
        return new AdminBusinessResponse(
                details.about(),
                details.legalName(),
                details.ruc(),
                details.address(),
                details.phone(),
                details.hours(),
                details.complaintsEmail());
    }
}
