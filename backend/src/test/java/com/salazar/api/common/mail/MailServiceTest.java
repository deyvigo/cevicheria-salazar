package com.salazar.api.common.mail;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.salazar.api.auth.PasswordResetProperties;
import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.List;
import com.salazar.api.common.exception.MailDeliveryException;
import java.util.Properties;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.core.io.ClassPathResource;
import org.springframework.mail.MailSendException;
import org.springframework.mail.javamail.JavaMailSender;

class MailServiceTest {
    private final PasswordResetProperties properties =
            new PasswordResetProperties(Duration.ofMinutes(30), 3, Duration.ofDays(1));

    @SuppressWarnings("unchecked")
    private final ObjectProvider<JavaMailSender> provider = mock(ObjectProvider.class);

    private MailService service() {
        return new MailService(provider, properties, "no-reply@salazar.pe");
    }

    @Test
    void bodyContainsTheLinkAndEveryRule() {
        String body = service().buildPasswordResetBody("María", "http://localhost:5173/restablecer-contrasena?token=abc");

        assertThat(body)
                .contains("Hola María")
                .contains("http://localhost:5173/restablecer-contrasena?token=abc")
                .contains("30 minutos")
                .contains("Solo se puede usar una vez")
                .contains("Solo el enlace más reciente es válido")
                .contains("hasta 3 enlaces por día")
                .contains("ignora este correo");
    }

    @Test
    void bodyUsesTheBrandedLayoutWithAButtonAndNoOrderLine() {
        String body = service().buildPasswordResetBody("María", "http://x/reset?token=a&b=1");

        assertThat(body)
                .contains("Cevichería Salazar")
                .contains("Restablece tu contraseña")
                .contains("<a href=\"http://x/reset?token=a&amp;b=1\"")
                .contains("Crear una nueva contraseña")
                .doesNotContain("Pedido ");
    }

    @Test
    void bodyEscapesHtmlInTheName() {
        String body = service().buildPasswordResetBody("<script>", "http://x/?token=a");

        assertThat(body).doesNotContain("<script>").contains("&lt;script&gt;");
    }

    @Test
    void sendsTheMessageThroughTheMailSender() {
        JavaMailSender sender = mock(JavaMailSender.class);
        MimeMessage message = new MimeMessage(Session.getInstance(new Properties()));
        when(sender.createMimeMessage()).thenReturn(message);
        when(provider.getIfAvailable()).thenReturn(sender);

        service().sendPasswordResetEmail("maria@correo.com", "María", "http://x/?token=a");

        verify(sender).send(message);
    }

    @Test
    void sendFailuresAreSwallowed() {
        JavaMailSender sender = mock(JavaMailSender.class);
        when(sender.createMimeMessage()).thenReturn(new MimeMessage(Session.getInstance(new Properties())));
        org.mockito.Mockito.doThrow(new MailSendException("smtp caído")).when(sender).send(any(MimeMessage.class));
        when(provider.getIfAvailable()).thenReturn(sender);

        assertThatCode(() -> service().sendPasswordResetEmail("maria@correo.com", "María", "http://x/?token=a"))
                .doesNotThrowAnyException();
    }

    @Test
    void missingSmtpConfigurationDoesNotThrow() {
        when(provider.getIfAvailable()).thenReturn(null);

        assertThatCode(() -> service().sendPasswordResetEmail("maria@correo.com", "María", "http://x/?token=a"))
                .doesNotThrowAnyException();
    }

    private OrderConfirmationMail confirmation(String name, String reference) {
        return confirmation(name, reference, false);
    }

    private static final List<OrderStatusMail.Step> STEPS = List.of(
            new OrderStatusMail.Step("Recibido", "received"),
            new OrderStatusMail.Step("Confirmado", "confirmed"),
            new OrderStatusMail.Step("Preparando", "preparing"),
            new OrderStatusMail.Step("En camino", "delivery"),
            new OrderStatusMail.Step("Entregado", "done"));

    private static OrderDetail detail(boolean discounted) {
        return new OrderDetail(
                List.of(new OrderDetail.Line("Ceviche clásico", 2, "S/ 30.00", "S/ 60.00")),
                "S/ 60.00",
                discounted ? "Descuento (CEVICHE10)" : null,
                discounted ? "- S/ 6.00" : null,
                "S/ 8.50",
                discounted ? "S/ 62.50" : "S/ 68.50");
    }

    private OrderConfirmationMail confirmation(String name, String reference, boolean discounted) {
        return new OrderConfirmationMail(
                "maria@correo.com",
                "María",
                "SAL-001042",
                "4827",
                "Díselo al repartidor al recibir tu pedido.",
                name,
                "Pagado",
                "Entrega a domicilio - Casa: Av. Arequipa 123 (" + reference + ")",
                "Pago en línea",
                detail(discounted),
                "7 nov 2026, 14:30",
                "7 nov 2026, 14:35",
                STEPS,
                0);
    }

    @Test
    void statusBodyFillsTheProgressLineUpToTheCurrentStep() {
        OrderStatusMail mail = new OrderStatusMail(
                "ana@correo.com", "Ana", "SAL-001042", "Estamos preparando tu pedido",
                STEPS,
                2,
                null);

        String body = service().buildOrderStatusBody(mail);

        assertThat(body).contains("Cevichería Salazar", "Hola Ana,", "Estamos preparando tu pedido", "SAL-001042", "Preparando");
        assertThat(body).contains("cid:received-done", "cid:confirmed-done", "cid:preparing-current", "cid:delivery-pending", "cid:done-pending");
        assertThat(body.split("background:#f0883a", -1)).hasSize(4);
        assertThat(body.split("background:#d8e2e8", -1)).hasSize(3);
        assertThat(body).doesNotContain("Detalle del pedido");
    }

    @Test
    void statusBodyListsTheDishesAndAmountsWhenTheMilestoneCarriesThem() {
        OrderStatusMail mail = new OrderStatusMail(
                "ana@correo.com", "Ana", "SAL-001042", "Pedido entregado, ¡buen provecho!", STEPS, 4, detail(true));

        String body = service().buildOrderStatusBody(mail);

        assertThat(body)
                .contains("Detalle del pedido", "Ceviche clásico", "S/ 60.00", "Descuento (CEVICHE10)", "- S/ 6.00", "Delivery", "S/ 8.50", "S/ 62.50")
                .contains("cid:done-current", "cid:delivery-done");
    }

    @Test
    void everyStatusIconHasABundledImage() {
        for (String icon : List.of("received", "confirmed", "preparing", "pickup", "delivery", "done")) {
            for (String state : List.of("done", "current", "pending")) {
                assertThat(new ClassPathResource("mail/icons/" + icon + "-" + state + ".png").exists()).as(icon + "-" + state).isTrue();
            }
        }
    }

    @Test
    void sendsTheStatusEmailWithItsIconsInline() throws Exception {
        JavaMailSender sender = mock(JavaMailSender.class);
        MimeMessage message = new MimeMessage(Session.getInstance(new Properties()));
        when(sender.createMimeMessage()).thenReturn(message);
        ObjectProvider<JavaMailSender> provider = mock(ObjectProvider.class);
        when(provider.getIfAvailable()).thenReturn(sender);
        OrderStatusMail mail = new OrderStatusMail(
                "ana@correo.com", "Ana", "SAL-001042", "Tu pedido va en camino",
                List.of(new OrderStatusMail.Step("Recibido", "received"), new OrderStatusMail.Step("En camino", "delivery")), 1, null);

        new MailService(provider, properties, "no-reply@salazar.pe").sendOrderStatusEmail(mail);

        verify(sender).send(message);
        message.saveChanges();
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        message.writeTo(out);
        assertThat(out.toString(StandardCharsets.UTF_8)).contains("Content-ID: <received-done>", "Content-ID: <delivery-current>");
    }

    private static ComplaintMail complaint(String detail, String guardian, String claimedAmount) {
        return new ComplaintMail(
                "maria@correo.com",
                "María",
                "HR-2026-000123",
                "7 nov 2026, 14:30",
                "Reclamo",
                "Cevichería Salazar",
                "Salazar SAC",
                "20123456789",
                "Av. Ejemplo 123, Lima",
                "María Quispe",
                "DNI 12345678",
                "987654321",
                "maria@correo.com",
                guardian,
                "SAL-001042",
                "Ceviche clásico",
                claimedAmount,
                detail,
                "Que me devuelvan el dinero.");
    }

    @Test
    void complaintCopyShowsTheSheetAndTheResponseDeadline() {
        String body = service().buildComplaintBody(complaint("Llegó frío.\nY tarde.", null, "S/ 32.50"), false);

        assertThat(body)
                .contains("Cevichería Salazar", "Hemos registrado tu reclamo", "Hoja HR-2026-000123")
                .contains("Salazar SAC", "20123456789", "Av. Ejemplo 123, Lima")
                .contains("María Quispe", "DNI 12345678", "987654321", "SAL-001042", "Ceviche clásico", "S/ 32.50")
                .contains("Llegó frío.<br>Y tarde.", "Que me devuelvan el dinero.")
                .contains("Te responderemos por este correo", "15 días hábiles")
                .doesNotContain("Padre, madre o tutor");
    }

    @Test
    void complaintNoticeTellsTheBusinessToAnswerTheConsumer() {
        String body = service().buildComplaintBody(complaint("Llegó frío.", "Rosa Quispe (documento 87654321)", null), true);

        assertThat(body)
                .contains("Nuevo reclamo recibido", "Responde al consumidor", "15 días hábiles")
                .contains("Padre, madre o tutor", "Rosa Quispe (documento 87654321)")
                .doesNotContain("Monto reclamado");
    }

    @Test
    void complaintNoticeAgreesInGenderWithTheType() {
        ComplaintMail queja = new ComplaintMail(
                "a@b.c", "Ana", "HR-2026-000001", "7 nov 2026, 14:30", "Queja", "Cevichería Salazar", "", "", "", "Ana Pérez",
                "DNI 12345678", "987654321", "a@b.c", null, null, "Atención", null, "Demora", "Disculpas");

        assertThat(service().buildComplaintBody(queja, true)).contains("Nueva queja recibida");
    }

    @Test
    void complaintResponseShowsTheAnswerWithLineBreaksAndEscapesIt() {
        ComplaintResponseMail mail = new ComplaintResponseMail(
                "maria@correo.com", "María", "HR-2026-000123", "Reclamo", "Te devolvemos S/ 32.50.\nGracias <b>por avisar</b>.");

        String body = service().buildComplaintResponseBody(mail);

        assertThat(body)
                .contains("Cevichería Salazar", "Hola María", "Recibimos tu reclamo", "Hoja HR-2026-000123")
                .contains("Te devolvemos S/ 32.50.<br>Gracias &lt;b&gt;por avisar&lt;/b&gt;.")
                .doesNotContain("<b>por avisar", "Nuestra respuesta");
    }

    @Test
    void complaintResponseIsSentWithTheSheetCodeInTheSubject() throws Exception {
        JavaMailSender sender = mock(JavaMailSender.class);
        MimeMessage message = new MimeMessage(Session.getInstance(new Properties()));
        when(sender.createMimeMessage()).thenReturn(message);
        when(provider.getIfAvailable()).thenReturn(sender);

        service().sendComplaintResponseEmail(new ComplaintResponseMail("maria@correo.com", "María", "HR-2026-000123", "Queja", "Listo"));

        assertThat(message.getSubject()).isEqualTo("Respuesta a tu queja HR-2026-000123 - Cevichería Salazar");
        assertThat(message.getAllRecipients()[0].toString()).isEqualTo("maria@correo.com");
    }

    @Test
    void complaintResponseFailsLoudlyWhenTheMailCannotBeSent() {
        ComplaintResponseMail mail = new ComplaintResponseMail("maria@correo.com", "María", "HR-2026-000123", "Reclamo", "Listo");

        when(provider.getIfAvailable()).thenReturn(null);
        assertThatThrownBy(() -> service().sendComplaintResponseEmail(mail)).isInstanceOf(MailDeliveryException.class);

        JavaMailSender sender = mock(JavaMailSender.class);
        when(sender.createMimeMessage()).thenReturn(new MimeMessage(Session.getInstance(new Properties())));
        org.mockito.Mockito.doThrow(new MailSendException("smtp caído")).when(sender).send(any(MimeMessage.class));
        when(provider.getIfAvailable()).thenReturn(sender);
        assertThatThrownBy(() -> service().sendComplaintResponseEmail(mail)).isInstanceOf(MailDeliveryException.class);
    }

    @Test
    void complaintBodyEscapesEverythingTheConsumerWrote() {
        String body = service().buildComplaintBody(complaint("<script>alert(1)</script>", null, null), false);

        assertThat(body).doesNotContain("<script>").contains("&lt;script&gt;");
    }

    @Test
    void complaintBodySkipsTheProviderDataThatIsNotConfigured() {
        ComplaintMail mail = new ComplaintMail(
                "a@b.c", "Ana", "HR-2026-000001", "7 nov 2026, 14:30", "Queja", "Cevichería Salazar", "", "", "", "Ana Pérez",
                "DNI 12345678", "987654321", "a@b.c", null, null, "Atención", null, "Demora", "Disculpas");

        String body = service().buildComplaintBody(mail, false);

        assertThat(body).contains("Proveedor", "Cevichería Salazar").doesNotContain("RUC").doesNotContain("Dirección");
    }

    @Test
    void sendsTheComplaintCopyAndNoticeWithTheSheetCodeInTheSubject() throws Exception {
        JavaMailSender sender = mock(JavaMailSender.class);
        MimeMessage copy = new MimeMessage(Session.getInstance(new Properties()));
        MimeMessage notice = new MimeMessage(Session.getInstance(new Properties()));
        when(sender.createMimeMessage()).thenReturn(copy, notice);
        when(provider.getIfAvailable()).thenReturn(sender);

        service().sendComplaintCopyEmail(complaint("Llegó frío.", null, null));
        service().sendComplaintNoticeEmail("negocio@cevicheria.pe", complaint("Llegó frío.", null, null));

        assertThat(copy.getSubject()).isEqualTo("Tu Hoja de Reclamación HR-2026-000123 - Cevichería Salazar");
        assertThat(copy.getAllRecipients()[0].toString()).isEqualTo("maria@correo.com");
        assertThat(notice.getSubject()).isEqualTo("Nuevo reclamo HR-2026-000123 - Cevichería Salazar");
        assertThat(notice.getAllRecipients()[0].toString()).isEqualTo("negocio@cevicheria.pe");
    }

    @Test
    void complaintMailFailuresAndMissingSmtpDoNotThrow() {
        when(provider.getIfAvailable()).thenReturn(null);
        assertThatCode(() -> service().sendComplaintCopyEmail(complaint("x", null, null))).doesNotThrowAnyException();

        JavaMailSender sender = mock(JavaMailSender.class);
        when(sender.createMimeMessage()).thenReturn(new MimeMessage(Session.getInstance(new Properties())));
        org.mockito.Mockito.doThrow(new MailSendException("smtp caído")).when(sender).send(any(MimeMessage.class));
        when(provider.getIfAvailable()).thenReturn(sender);
        assertThatCode(() -> service().sendComplaintNoticeEmail("negocio@cevicheria.pe", complaint("x", null, null)))
                .doesNotThrowAnyException();
    }

    @Test
    void confirmationBodyShowsEveryDetailOfTheOrder() {
        String body = service().buildOrderConfirmationBody(confirmation("María Quispe", "Puerta verde"));

        assertThat(body)
                .contains("Hola María")
                .contains("SAL-001042")
                .contains("4827")
                .contains("Díselo al repartidor al recibir tu pedido.")
                .contains("María Quispe")
                .contains("Pagado")
                .contains("Av. Arequipa 123")
                .contains("Pago en línea")
                .contains("Hemos recibido tu pedido, esperando confirmación")
                .contains("cid:received-current", "cid:confirmed-pending")
                .contains("Detalle del pedido")
                .contains("Ceviche clásico")
                .contains("S/ 60.00")
                .contains("S/ 8.50")
                .contains("S/ 68.50")
                .contains("7 nov 2026, 14:30")
                .contains("7 nov 2026, 14:35");
    }

    @Test
    void confirmationBodyShowsTheDiscountOnlyWhenThereIsOne() {
        String without = service().buildOrderConfirmationBody(confirmation("María Quispe", "Puerta verde"));
        String with = service().buildOrderConfirmationBody(confirmation("María Quispe", "Puerta verde", true));

        assertThat(without).doesNotContain("Descuento");
        assertThat(with).contains("Descuento (CEVICHE10)", "- S/ 6.00");
    }

    @Test
    void confirmationBodyEscapesCustomerText() {
        String body = service().buildOrderConfirmationBody(confirmation("<b>Ana</b>", "<script>alert(1)</script>"));

        assertThat(body).doesNotContain("<script>").doesNotContain("<b>Ana").contains("&lt;script&gt;");
    }

    @Test
    void sendsTheConfirmationWithTheOrderCodeInTheSubject() throws Exception {
        JavaMailSender sender = mock(JavaMailSender.class);
        MimeMessage message = new MimeMessage(Session.getInstance(new Properties()));
        when(sender.createMimeMessage()).thenReturn(message);
        when(provider.getIfAvailable()).thenReturn(sender);

        service().sendOrderConfirmationEmail(confirmation("María Quispe", "Puerta verde"));

        verify(sender).send(message);
        assertThat(message.getSubject()).isEqualTo("Confirmación de tu pedido SAL-001042 - Cevichería Salazar");
        assertThat(message.getAllRecipients()[0].toString()).isEqualTo("maria@correo.com");
    }

    @Test
    void confirmationFailuresAndMissingSmtpDoNotThrow() {
        when(provider.getIfAvailable()).thenReturn(null);
        assertThatCode(() -> service().sendOrderConfirmationEmail(confirmation("María Quispe", "x")))
                .doesNotThrowAnyException();

        JavaMailSender sender = mock(JavaMailSender.class);
        when(sender.createMimeMessage()).thenReturn(new MimeMessage(Session.getInstance(new Properties())));
        org.mockito.Mockito.doThrow(new MailSendException("smtp caído")).when(sender).send(any(MimeMessage.class));
        when(provider.getIfAvailable()).thenReturn(sender);
        assertThatCode(() -> service().sendOrderConfirmationEmail(confirmation("María Quispe", "x")))
                .doesNotThrowAnyException();
    }
}
