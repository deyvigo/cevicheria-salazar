package com.salazar.api.admin.dto;

import com.salazar.api.reclamos.Complaint;
import com.salazar.api.reclamos.ComplaintDeadline;
import com.salazar.api.reclamos.ComplaintStatus;
import com.salazar.api.reclamos.ComplaintType;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public record AdminComplaintDetail(
        Long id,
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
        String request,
        ComplaintStatus status,
        LocalDate dueDate,
        Integer businessDaysLeft,
        String response,
        Instant respondedAt,
        String respondedBy) {

    public static AdminComplaintDetail from(Complaint complaint, LocalDate today, String respondedBy) {
        LocalDate due = ComplaintDeadline.dueDate(complaint.getCreatedAt());
        boolean pending = complaint.getStatus() == ComplaintStatus.PENDIENTE;
        return new AdminComplaintDetail(
                complaint.getId(),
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
                complaint.getRequest(),
                complaint.getStatus(),
                due,
                pending ? ComplaintDeadline.businessDaysLeft(due, today) : null,
                complaint.getResponse(),
                complaint.getRespondedAt(),
                respondedBy);
    }
}
