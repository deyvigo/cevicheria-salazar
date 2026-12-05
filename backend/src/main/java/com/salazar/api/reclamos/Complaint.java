package com.salazar.api.reclamos;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;
import com.salazar.api.common.exception.ComplaintAlreadyRespondedException;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "complaints")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Complaint {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, updatable = false, length = 20)
    private String code;

    @Column(name = "submission_id", nullable = false, updatable = false)
    private UUID submissionId;

    @Column(name = "user_id", updatable = false)
    private Long userId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, updatable = false, length = 10)
    private ComplaintType type;

    @Column(name = "first_name", nullable = false, updatable = false, length = 80)
    private String firstName;

    @Column(name = "last_name", nullable = false, updatable = false, length = 80)
    private String lastName;

    @Enumerated(EnumType.STRING)
    @Column(name = "document_type", nullable = false, updatable = false, length = 12)
    private DocumentType documentType;

    @Column(name = "document_number", nullable = false, updatable = false, length = 12)
    private String documentNumber;

    @Column(nullable = false, updatable = false, length = 20)
    private String phone;

    @Column(nullable = false, updatable = false, length = 254)
    private String email;

    @Column(name = "is_minor", nullable = false, updatable = false)
    private boolean minor;

    @Column(name = "guardian_name", updatable = false, length = 160)
    private String guardianName;

    @Column(name = "guardian_document_number", updatable = false, length = 12)
    private String guardianDocumentNumber;

    @Column(name = "order_code", updatable = false, length = 30)
    private String orderCode;

    @Column(name = "good_description", nullable = false, updatable = false, length = 300)
    private String goodDescription;

    @Column(name = "claimed_amount", updatable = false, precision = 10, scale = 2)
    private BigDecimal claimedAmount;

    @Column(nullable = false, updatable = false, length = 2000)
    private String detail;

    @Column(nullable = false, updatable = false, length = 1000)
    private String request;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private ComplaintStatus status = ComplaintStatus.PENDIENTE;

    @Column(length = 3000)
    private String response;

    @Column(name = "responded_at")
    private Instant respondedAt;

    @Column(name = "responded_by")
    private Long respondedBy;

    @SuppressWarnings("java:S107")
    public Complaint(
            String code,
            UUID submissionId,
            Long userId,
            ComplaintType type,
            String firstName,
            String lastName,
            DocumentType documentType,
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
        this.code = code;
        this.submissionId = submissionId;
        this.userId = userId;
        this.type = type;
        this.firstName = firstName;
        this.lastName = lastName;
        this.documentType = documentType;
        this.documentNumber = documentNumber;
        this.phone = phone;
        this.email = email;
        this.minor = minor;
        this.guardianName = guardianName;
        this.guardianDocumentNumber = guardianDocumentNumber;
        this.orderCode = orderCode;
        this.goodDescription = goodDescription;
        this.claimedAmount = claimedAmount;
        this.detail = detail;
        this.request = request;
    }

    public void respond(String text, Long adminId) {
        if (status == ComplaintStatus.RESPONDIDA) {
            throw new ComplaintAlreadyRespondedException();
        }
        this.response = text;
        this.respondedBy = adminId;
        this.respondedAt = Instant.now();
        this.status = ComplaintStatus.RESPONDIDA;
    }

    @PrePersist
    void onCreate() {
        createdAt = Instant.now();
    }
}
