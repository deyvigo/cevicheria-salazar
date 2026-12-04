package com.salazar.api.reclamos;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.salazar.api.common.mail.ComplaintMail;
import com.salazar.api.common.mail.MailService;
import com.salazar.api.negocio.BusinessDetails;
import com.salazar.api.negocio.BusinessSettingsService;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.test.util.ReflectionTestUtils;

class ComplaintNotificationServiceTest {
    private final ComplaintRepository complaints = mock(ComplaintRepository.class);
    private final MailService mail = mock(MailService.class);
    private final BusinessSettingsService businessSettings = mock(BusinessSettingsService.class);

    private ComplaintNotificationService service(String notifyEmail) {
        when(businessSettings.current())
                .thenReturn(new BusinessDetails(
                        null, "Salazar SAC", "20123456789", "Av. Ejemplo 123", null, null, notifyEmail));
        return new ComplaintNotificationService(complaints, businessSettings, mail);
    }

    private Complaint complaint(boolean minor) {
        Complaint complaint = new Complaint(
                "HR-2026-000123",
                UUID.randomUUID(),
                null,
                ComplaintType.QUEJA,
                "María",
                "Quispe",
                DocumentType.CE,
                "001234567",
                "987654321",
                "maria@correo.com",
                minor,
                minor ? "Rosa Quispe" : null,
                minor ? "87654321" : null,
                null,
                "Atención",
                new BigDecimal("32.5"),
                "Demora",
                "Disculpas");
        ReflectionTestUtils.setField(complaint, "id", 7L);
        // 04:30 UTC is still the previous evening in Lima
        ReflectionTestUtils.setField(complaint, "createdAt", Instant.parse("2026-11-08T04:30:00Z"));
        return complaint;
    }

    @Test
    void theConsumerGetsTheCopyAndTheBusinessTheNotice() {
        when(complaints.findById(7L)).thenReturn(Optional.of(complaint(false)));

        service("negocio@cevicheria.pe").notifyRegistered(7L);

        ArgumentCaptor<ComplaintMail> copy = ArgumentCaptor.forClass(ComplaintMail.class);
        verify(mail).sendComplaintCopyEmail(copy.capture());
        ComplaintMail sent = copy.getValue();
        assertThat(sent.to()).isEqualTo("maria@correo.com");
        assertThat(sent.code()).isEqualTo("HR-2026-000123");
        assertThat(sent.typeLabel()).isEqualTo("Queja");
        assertThat(sent.legalName()).isEqualTo("Salazar SAC");
        assertThat(sent.ruc()).isEqualTo("20123456789");
        assertThat(sent.document()).isEqualTo("Carné de extranjería 001234567");
        assertThat(sent.claimedAmount()).isEqualTo("S/ 32.50");
        assertThat(sent.createdAt()).contains("7").contains("23:30");
        assertThat(sent.guardian()).isNull();
        verify(mail).sendComplaintNoticeEmail(eq("negocio@cevicheria.pe"), any(ComplaintMail.class));
    }

    @Test
    void aMinorSheetShowsTheGuardian() {
        when(complaints.findById(7L)).thenReturn(Optional.of(complaint(true)));

        service("negocio@cevicheria.pe").notifyRegistered(7L);

        ArgumentCaptor<ComplaintMail> copy = ArgumentCaptor.forClass(ComplaintMail.class);
        verify(mail).sendComplaintCopyEmail(copy.capture());
        assertThat(copy.getValue().guardian()).isEqualTo("Rosa Quispe (documento 87654321)");
    }

    @Test
    void withoutANoticeAddressOnlyTheCopyIsSent() {
        when(complaints.findById(7L)).thenReturn(Optional.of(complaint(false)));

        service(null).notifyRegistered(7L);

        verify(mail).sendComplaintCopyEmail(any());
        verify(mail, never()).sendComplaintNoticeEmail(anyString(), any());
    }

    @Test
    void aFailingCopyDoesNotStopTheNotice() {
        when(complaints.findById(7L)).thenReturn(Optional.of(complaint(false)));
        doThrow(new RuntimeException("smtp")).when(mail).sendComplaintCopyEmail(any());

        service("negocio@cevicheria.pe").notifyRegistered(7L);

        verify(mail).sendComplaintNoticeEmail(eq("negocio@cevicheria.pe"), any(ComplaintMail.class));
    }

    @Test
    void withoutLegalDataTheMailGetsEmptyFieldsInsteadOfNull() {
        when(complaints.findById(7L)).thenReturn(Optional.of(complaint(false)));
        when(businessSettings.current()).thenReturn(new BusinessDetails(null, null, null, null, null, null, null));

        new ComplaintNotificationService(complaints, businessSettings, mail).notifyRegistered(7L);

        ArgumentCaptor<ComplaintMail> copy = ArgumentCaptor.forClass(ComplaintMail.class);
        verify(mail).sendComplaintCopyEmail(copy.capture());
        assertThat(copy.getValue().legalName()).isEmpty();
        assertThat(copy.getValue().ruc()).isEmpty();
        assertThat(copy.getValue().address()).isEmpty();
    }

    @Test
    void aMissingSheetIsIgnored() {
        when(complaints.findById(7L)).thenReturn(Optional.empty());

        service("negocio@cevicheria.pe").notifyRegistered(7L);

        verify(mail, never()).sendComplaintCopyEmail(any());
    }
}
