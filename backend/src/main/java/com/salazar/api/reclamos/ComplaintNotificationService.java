package com.salazar.api.reclamos;

import com.salazar.api.common.mail.ComplaintMail;
import com.salazar.api.common.mail.MailService;
import com.salazar.api.negocio.BusinessDetails;
import com.salazar.api.negocio.BusinessSettingsService;
import java.math.RoundingMode;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/** Sends the consumer's copy of a complaint sheet and the notice to the business; a failure of one never blocks the other. */
@Slf4j
@Service
@RequiredArgsConstructor
public class ComplaintNotificationService {
    private static final DateTimeFormatter DATE_TIME = DateTimeFormatter.ofPattern("d MMM yyyy, HH:mm", Locale.forLanguageTag("es-PE"))
            .withZone(ZoneId.of("America/Lima"));
    private static final String BUSINESS_NAME = "Cevichería Salazar";

    private final ComplaintRepository complaintRepository;
    private final BusinessSettingsService businessSettings;
    private final MailService mailService;

    public void notifyRegistered(Long complaintId) {
        Complaint complaint = complaintRepository.findById(complaintId).orElse(null);
        if (complaint == null) {
            return;
        }
        BusinessDetails business = businessSettings.current();
        ComplaintMail mail = toMail(complaint, business);
        try {
            mailService.sendComplaintCopyEmail(mail);
        } catch (RuntimeException e) {
            log.error("No se pudo enviar la copia de la hoja de reclamación {}", complaint.getCode(), e);
        }
        if (business.complaintsEmail() == null) {
            log.warn("No hay correo para el Libro de Reclamaciones: la hoja {} solo quedó guardada", complaint.getCode());
            return;
        }
        try {
            mailService.sendComplaintNoticeEmail(business.complaintsEmail(), mail);
        } catch (RuntimeException e) {
            log.error("No se pudo avisar al negocio de la hoja de reclamación {}", complaint.getCode(), e);
        }
    }

    ComplaintMail toMail(Complaint complaint, BusinessDetails business) {
        return new ComplaintMail(
                complaint.getEmail(),
                complaint.getFirstName(),
                complaint.getCode(),
                DATE_TIME.format(complaint.getCreatedAt()),
                complaint.getType() == ComplaintType.RECLAMO ? "Reclamo" : "Queja",
                BUSINESS_NAME,
                nullToEmpty(business.legalName()),
                nullToEmpty(business.ruc()),
                nullToEmpty(business.address()),
                complaint.getFirstName() + " " + complaint.getLastName(),
                documentLabel(complaint.getDocumentType()) + " " + complaint.getDocumentNumber(),
                complaint.getPhone(),
                complaint.getEmail(),
                complaint.isMinor()
                        ? complaint.getGuardianName() + " (documento " + complaint.getGuardianDocumentNumber() + ")"
                        : null,
                complaint.getOrderCode(),
                complaint.getGoodDescription(),
                complaint.getClaimedAmount() == null
                        ? null
                        : "S/ " + complaint.getClaimedAmount().setScale(2, RoundingMode.HALF_UP).toPlainString(),
                complaint.getDetail(),
                complaint.getRequest());
    }

    // The mail templates skip empty fields, as they did with the former environment variables
    private static String nullToEmpty(String value) {
        return value == null ? "" : value;
    }

    private static String documentLabel(DocumentType type) {
        return switch (type) {
            case DNI -> "DNI";
            case CE -> "Carné de extranjería";
            case PASAPORTE -> "Pasaporte";
        };
    }
}
