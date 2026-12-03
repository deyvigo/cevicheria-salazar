package com.salazar.api.common.mail;

/**
 * Everything the complaint sheet email shows, already formatted, so this package knows nothing about complaints.
 * Optional values are null when the consumer left them blank.
 */
public record ComplaintMail(
        String to,
        String firstName,
        String code,
        String createdAt,
        String typeLabel,
        String businessName,
        String legalName,
        String ruc,
        String address,
        String fullName,
        String document,
        String phone,
        String email,
        String guardian,
        String orderCode,
        String goodDescription,
        String claimedAmount,
        String detail,
        String request) {}
