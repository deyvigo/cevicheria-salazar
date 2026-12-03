package com.salazar.api.reclamos;

import com.salazar.api.common.exception.FieldInvalidException;
import com.salazar.api.reclamos.dto.ComplaintResponse;
import com.salazar.api.reclamos.dto.CreateComplaintRequest;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

@Service
@RequiredArgsConstructor
public class ComplaintService {
    private static final ZoneId LIMA = ZoneId.of("America/Lima");

    private final ComplaintRepository complaintRepository;
    private final ComplaintRequestLimiter limiter;
    private final ApplicationEventPublisher events;
    private final PlatformTransactionManager transactionManager;

    // Not transactional as a whole: the sheet is stored in its own transaction so a duplicate submission can be answered after it fails
    public ComplaintResponse create(CreateComplaintRequest request, Long userId, String clientIp) {
        limiter.checkAndRecord(clientIp);
        if (request.website() != null && !request.website().isBlank()) {
            return decoy(request);
        }
        validate(request);
        return complaintRepository
                .findBySubmissionId(request.submissionId())
                .map(ComplaintResponse::from)
                .orElseGet(() -> register(request, userId));
    }

    private ComplaintResponse register(CreateComplaintRequest request, Long userId) {
        try {
            return new TransactionTemplate(transactionManager).execute(status -> {
                int year = ZonedDateTime.now(LIMA).getYear();
                String code = "HR-%d-%06d".formatted(year, complaintRepository.nextNumber(year));
                Complaint saved = complaintRepository.save(toEntity(request, userId, code));
                events.publishEvent(new ComplaintRegisteredEvent(saved.getId()));
                return ComplaintResponse.from(saved);
            });
        } catch (DataIntegrityViolationException e) {
            // A concurrent request with the same submission id won the race: answer with its sheet
            return complaintRepository
                    .findBySubmissionId(request.submissionId())
                    .map(ComplaintResponse::from)
                    .orElseThrow(() -> e);
        }
    }

    private void validate(CreateComplaintRequest request) {
        if (!request.documentType().accepts(request.documentNumber())) {
            throw new FieldInvalidException("documentNumber", request.documentType().message());
        }
        if (request.minor()) {
            if (request.guardianName() == null) {
                throw new FieldInvalidException("guardianName", "Indica el nombre de tu padre, madre o tutor.");
            }
            if (request.guardianDocumentNumber() == null) {
                throw new FieldInvalidException(
                        "guardianDocumentNumber", "Indica el documento de tu padre, madre o tutor.");
            }
        }
    }

    private Complaint toEntity(CreateComplaintRequest request, Long userId, String code) {
        boolean minor = request.minor();
        return new Complaint(
                code,
                request.submissionId(),
                userId,
                request.type(),
                request.firstName(),
                request.lastName(),
                request.documentType(),
                request.documentNumber(),
                request.phone(),
                request.email(),
                minor,
                minor ? request.guardianName() : null,
                minor ? request.guardianDocumentNumber() : null,
                request.orderCode(),
                request.goodDescription(),
                request.claimedAmount(),
                request.detail(),
                request.request());
    }

    // Looks like a success to a bot but stores nothing and sends no mail
    private ComplaintResponse decoy(CreateComplaintRequest request) {
        return new ComplaintResponse(
                "HR-%d-000000".formatted(ZonedDateTime.now(LIMA).getYear()),
                Instant.now(),
                request.type(),
                request.firstName(),
                request.lastName(),
                request.documentType().name(),
                request.documentNumber(),
                request.phone(),
                request.email(),
                request.minor(),
                null,
                null,
                request.orderCode(),
                request.goodDescription(),
                request.claimedAmount(),
                request.detail(),
                request.request());
    }
}
