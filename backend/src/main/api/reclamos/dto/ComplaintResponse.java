package com.salazar.api.reclamos.dto;

import com.salazar.api.reclamos.Complaint;
import com.salazar.api.reclamos.ComplaintType;
import java.math.BigDecimal;
import java.time.Instant;

public record ComplaintResponse(
        String code,
        Instant createdAt,
        ComplaintType type,
        String firstName,
        String lastName,
        String documentType,
        String documentNumber,
        String phone,
        String email,
        boolean minor,
        String guardianName,
        String guardianDocumentNumber,
        String orderCode,
        String goodDescription,
        BigDecimal claimedAmount,
        String detail,
        String request) {
    public static ComplaintResponse from(Complaint complaint) {
        return new ComplaintResponse(
                complaint.getCode(),
                complaint.getCreatedAt(),
                complaint.getType(),
                complaint.getFirstName(),
                complaint.getLastName(),
                complaint.getDocumentType().name(),
                complaint.getDocumentNumber(),
                complaint.getPhone(),
                complaint.getEmail(),
                complaint.isMinor(),
                complaint.getGuardianName(),
                complaint.getGuardianDocumentNumber(),
                complaint.getOrderCode(),
                complaint.getGoodDescription(),
                complaint.getClaimedAmount(),
                complaint.getDetail(),
                complaint.getRequest());
    }
}
