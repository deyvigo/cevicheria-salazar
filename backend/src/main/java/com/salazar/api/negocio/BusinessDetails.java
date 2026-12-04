package com.salazar.api.negocio;

/** The business details in effect; absent values are {@code null}. */
public record BusinessDetails(
        String about,
        String legalName,
        String ruc,
        String address,
        String phone,
        String hours,
        String complaintsEmail) {}
