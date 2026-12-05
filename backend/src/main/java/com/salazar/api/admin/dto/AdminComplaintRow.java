package com.salazar.api.admin.dto;

import com.salazar.api.reclamos.Complaint;
import com.salazar.api.reclamos.ComplaintDeadline;
import com.salazar.api.reclamos.ComplaintStatus;
import com.salazar.api.reclamos.ComplaintType;
import java.time.Instant;
import java.time.LocalDate;

public record AdminComplaintRow(
        Long id,
        String code,
        Instant createdAt,
        ComplaintType type,
        String consumerName,
        String goodDescription,
        ComplaintStatus status,
        LocalDate dueDate,
        Integer businessDaysLeft,
        Instant respondedAt) {

    public static AdminComplaintRow from(Complaint complaint, LocalDate today) {
        LocalDate due = ComplaintDeadline.dueDate(complaint.getCreatedAt());
        boolean pending = complaint.getStatus() == ComplaintStatus.PENDIENTE;
        return new AdminComplaintRow(
                complaint.getId(),
                complaint.getCode(),
                complaint.getCreatedAt(),
                complaint.getType(),
                complaint.getFirstName() + " " + complaint.getLastName(),
                complaint.getGoodDescription(),
                complaint.getStatus(),
                due,
                pending ? ComplaintDeadline.businessDaysLeft(due, today) : null,
                complaint.getRespondedAt());
    }
}
