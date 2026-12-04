package com.salazar.api.admin;

import com.salazar.api.admin.dto.AdminComplaintDetail;
import com.salazar.api.admin.dto.AdminComplaintRow;
import com.salazar.api.auth.User;
import com.salazar.api.auth.UserRepository;
import com.salazar.api.catalogo.dto.PageResponse;
import com.salazar.api.common.exception.ComplaintAlreadyRespondedException;
import com.salazar.api.common.exception.ComplaintNotFoundException;
import com.salazar.api.common.mail.ComplaintResponseMail;
import com.salazar.api.common.mail.MailService;
import com.salazar.api.reclamos.Complaint;
import com.salazar.api.reclamos.ComplaintDeadline;
import com.salazar.api.reclamos.ComplaintRepository;
import com.salazar.api.reclamos.ComplaintStatus;
import com.salazar.api.reclamos.ComplaintType;
import jakarta.persistence.criteria.Expression;
import jakarta.persistence.criteria.Predicate;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AdminComplaintService {
    static final int PAGE_SIZE = 15;
    private static final Sort NEWEST_FIRST = Sort.by(Sort.Order.desc("createdAt"), Sort.Order.desc("id"));

    public enum StatusFilter {
        PENDIENTE,
        RESPONDIDA,
        TODAS
    }

    private final ComplaintRepository complaintRepository;
    private final UserRepository userRepository;
    private final MailService mailService;

    @Transactional(readOnly = true)
    public PageResponse<AdminComplaintRow> list(StatusFilter status, ComplaintType type, String q, int page) {
        Specification<Complaint> spec = specification(status, type, q);
        long total = complaintRepository.count(spec);
        int totalPages = (int) Math.ceil(total / (double) PAGE_SIZE);
        // A page that no longer exists falls back to the last one, as in the other admin lists
        int current = totalPages == 0 ? 1 : Math.min(Math.max(page, 1), totalPages);
        Page<Complaint> found = complaintRepository.findAll(spec, PageRequest.of(current - 1, PAGE_SIZE, NEWEST_FIRST));
        LocalDate today = today();
        List<AdminComplaintRow> items = found.stream().map(c -> AdminComplaintRow.from(c, today)).toList();
        return new PageResponse<>(items, current, PAGE_SIZE, total, totalPages);
    }

    @Transactional(readOnly = true)
    public AdminComplaintDetail detail(Long id) {
        return toDetail(complaintRepository.findById(id).orElseThrow(ComplaintNotFoundException::new));
    }

    // The row stays locked while the mail goes out, so two administrators never both answer the same sheet
    @Transactional
    public AdminComplaintDetail respond(Long id, String response, Long adminId) {
        Complaint complaint = complaintRepository.findByIdForUpdate(id).orElseThrow(ComplaintNotFoundException::new);
        if (complaint.getStatus() == ComplaintStatus.RESPONDIDA) {
            throw new ComplaintAlreadyRespondedException();
        }
        mailService.sendComplaintResponseEmail(new ComplaintResponseMail(
                complaint.getEmail(),
                complaint.getFirstName(),
                complaint.getCode(),
                complaint.getType() == ComplaintType.RECLAMO ? "Reclamo" : "Queja",
                response));
        complaint.respond(response, adminId);
        return toDetail(complaint);
    }

    private AdminComplaintDetail toDetail(Complaint complaint) {
        String by = complaint.getRespondedBy() == null
                ? null
                : userRepository
                        .findById(complaint.getRespondedBy())
                        .map(AdminComplaintService::name)
                        .orElse(null);
        return AdminComplaintDetail.from(complaint, today(), by);
    }

    private static String name(User user) {
        return user.getFirstName() + " " + user.getLastName();
    }

    private static LocalDate today() {
        return LocalDate.now(ComplaintDeadline.LIMA);
    }

    private static Specification<Complaint> specification(StatusFilter status, ComplaintType type, String q) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (status != StatusFilter.TODAS) {
                predicates.add(cb.equal(root.get("status"), ComplaintStatus.valueOf(status.name())));
            }
            if (type != null) {
                predicates.add(cb.equal(root.get("type"), type));
            }
            if (q != null && !q.isBlank()) {
                String like = "%" + q.trim().toLowerCase(Locale.ROOT).replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + "%";
                Expression<String> fullName = cb.lower(cb.concat(cb.concat(root.get("firstName"), " "), root.get("lastName")));
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("code")), like, '\\'),
                        cb.like(fullName, like, '\\'),
                        cb.like(cb.lower(root.get("documentNumber")), like, '\\'),
                        cb.like(cb.lower(root.get("email")), like, '\\')));
            }
            return cb.and(predicates.toArray(Predicate[]::new));
        };
    }
}
