package com.salazar.api.common.mail;

import com.salazar.api.auth.PasswordResetProperties;
import com.salazar.api.common.exception.MailDeliveryException;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import java.time.Duration;
import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class MailService {
    private static final String COMPLAINT_RESPONSE_DEADLINE = "15 días hábiles";
    private static final String RESET_SUBJECT = "Restablece tu contraseña - Cevichería Salazar";

    // Optional: without SMTP_HOST there is no JavaMailSender bean and the app must still boot
    private final ObjectProvider<JavaMailSender> mailSender;
    private final PasswordResetProperties resetProperties;
    private final String from;

    public MailService(
            ObjectProvider<JavaMailSender> mailSender,
            PasswordResetProperties resetProperties,
            @Value("${app.mail.from:}") String from) {
        this.mailSender = mailSender;
        this.resetProperties = resetProperties;
        this.from = from;
    }

    // Async so the response time doesn't reveal whether the account exists; failures are only logged
    @Async
    public void sendPasswordResetEmail(String to, String firstName, String link) {
        try {
            JavaMailSender sender = mailSender.getIfAvailable();
            if (sender == null) {
                throw new IllegalStateException("SMTP no configurado (SMTP_HOST vacío)");
            }
            MimeMessage message = sender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, "UTF-8");
            if (!from.isBlank()) {
                helper.setFrom(from);
            }
            helper.setTo(to);
            helper.setSubject(RESET_SUBJECT);
            helper.setText(buildPasswordResetBody(firstName, link), true);
            sender.send(message);
        } catch (Exception ex) {
            log.error("No se pudo enviar el correo de recuperación", ex);
        }
    }

    // Called from an already asynchronous listener, so it doesn't need @Async; failures are only logged
    public void sendOrderConfirmationEmail(OrderConfirmationMail mail) {
        try {
            JavaMailSender sender = mailSender.getIfAvailable();
            if (sender == null) {
                throw new IllegalStateException("SMTP no configurado (SMTP_HOST vacío)");
            }
            MimeMessage message = sender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            if (!from.isBlank()) {
                helper.setFrom(from);
            }
            helper.setTo(mail.to());
            helper.setSubject("Confirmación de tu pedido " + mail.orderCode() + " - Cevichería Salazar");
            helper.setText(buildOrderConfirmationBody(mail), true);
            attachIcons(helper, mail.steps(), mail.currentStep());
            sender.send(message);
        } catch (Exception ex) {
            log.error("No se pudo enviar el correo de confirmación del pedido {}", mail.orderCode(), ex);
        }
    }

    // Called from an already asynchronous listener, so it doesn't need @Async; failures are only logged
    public void sendOrderStatusEmail(OrderStatusMail mail) {
        try {
            JavaMailSender sender = mailSender.getIfAvailable();
            if (sender == null) {
                throw new IllegalStateException("SMTP no configurado (SMTP_HOST vacío)");
            }
            MimeMessage message = sender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            if (!from.isBlank()) {
                helper.setFrom(from);
            }
            helper.setTo(mail.to());
            helper.setSubject("Tu pedido " + mail.orderCode() + " - Cevichería Salazar");
            helper.setText(buildOrderStatusBody(mail), true);
            attachIcons(helper, mail.steps(), mail.currentStep());
            sender.send(message);
        } catch (Exception ex) {
            log.error("No se pudo enviar el aviso de estado del pedido {}", mail.orderCode(), ex);
        }
    }

    // Called from an already asynchronous listener, so it doesn't need @Async; failures are only logged
    public void sendComplaintCopyEmail(ComplaintMail mail) {
        sendHtml(mail.to(), "Tu Hoja de Reclamación " + mail.code() + " - Cevichería Salazar", buildComplaintBody(mail, false), mail.code());
    }

    public void sendComplaintNoticeEmail(String to, ComplaintMail mail) {
        sendHtml(to, newLabel(mail) + " " + mail.code() + " - Cevichería Salazar", buildComplaintBody(mail, true), mail.code());
    }

    // Unlike the other mails this one throws: the sheet is only marked as answered if the consumer got the answer
    public void sendComplaintResponseEmail(ComplaintResponseMail mail) {
        try {
            deliver(mail.to(), "Respuesta a tu " + mail.typeLabel().toLowerCase() + " " + mail.code() + " - Cevichería Salazar", buildComplaintResponseBody(mail));
        } catch (Exception ex) {
            throw new MailDeliveryException("No se pudo enviar la respuesta de la hoja " + mail.code(), ex);
        }
    }

    private void sendHtml(String to, String subject, String body, String reference) {
        try {
            deliver(to, subject, body);
        } catch (Exception ex) {
            log.error("No se pudo enviar el correo de la hoja de reclamación {}", reference, ex);
        }
    }

    private void deliver(String to, String subject, String body) throws MessagingException {
        JavaMailSender sender = mailSender.getIfAvailable();
        if (sender == null) {
            throw new IllegalStateException("SMTP no configurado (SMTP_HOST vacío)");
        }
        MimeMessage message = sender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, "UTF-8");
        if (!from.isBlank()) {
            helper.setFrom(from);
        }
        helper.setTo(to);
        helper.setSubject(subject);
        helper.setText(body, true);
        sender.send(message);
    }

    String buildComplaintResponseBody(ComplaintResponseMail mail) {
        String content = "<p style=\"margin:0;font-size:14px;line-height:20px;color:#1f2a33;\">"
                + escape(mail.response()).replace("\r\n", "\n").replace("\n", "<br>") + "</p>";
        return layout(mail.firstName(), "Recibimos tu " + mail.typeLabel().toLowerCase(), "Hoja " + mail.code(), content);
    }

    String buildComplaintBody(ComplaintMail mail, boolean forBusiness) {
        StringBuilder rows = new StringBuilder();
        rows.append(infoRow("Proveedor", escape(mail.legalName().isBlank() ? mail.businessName() : mail.legalName()), true));
        if (!mail.ruc().isBlank()) {
            rows.append(infoRow("RUC", escape(mail.ruc()), false));
        }
        if (!mail.address().isBlank()) {
            rows.append(infoRow("Dirección", escape(mail.address()), false));
        }
        rows.append(infoRow("Hoja", escape(mail.code()) + " (" + escape(mail.createdAt()) + ")", false))
                .append(infoRow("Tipo", escape(mail.typeLabel()), false))
                .append(infoRow("Consumidor", escape(mail.fullName()), false))
                .append(infoRow("Documento", escape(mail.document()), false))
                .append(infoRow("Teléfono", escape(mail.phone()), false))
                .append(infoRow("Correo", escape(mail.email()), false));
        if (mail.guardian() != null) {
            rows.append(infoRow("Padre, madre o tutor", escape(mail.guardian()), false));
        }
        if (mail.orderCode() != null) {
            rows.append(infoRow("Pedido", escape(mail.orderCode()), false));
        }
        rows.append(infoRow("Producto o servicio", escape(mail.goodDescription()), false));
        if (mail.claimedAmount() != null) {
            rows.append(infoRow("Monto reclamado", escape(mail.claimedAmount()), false));
        }
        String intro = forBusiness
                ? "Responde al consumidor al correo que indicó, dentro de " + COMPLAINT_RESPONSE_DEADLINE + "."
                : "Esta es la copia de tu Hoja de Reclamación. Te responderemos por este correo en un plazo máximo de "
                        + COMPLAINT_RESPONSE_DEADLINE + ".";
        String content = "<p style=\"margin:0 0 16px;font-size:14px;line-height:20px;color:#455662;\">" + escape(intro) + "</p>"
                + "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"background:#fbf8f3;border-radius:12px;\"><tr><td style=\"padding:12px 16px;\">"
                + "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\">" + rows + "</table></td></tr></table>"
                + complaintText("Detalle", mail.detail())
                + complaintText("Pedido del consumidor", mail.request());
        String title = forBusiness
                ? newLabel(mail) + ("Queja".equals(mail.typeLabel()) ? " recibida" : " recibido")
                : "Hemos registrado tu " + mail.typeLabel().toLowerCase();
        return layout(forBusiness ? "equipo" : mail.firstName(), title, "Hoja " + mail.code(), content);
    }

    // "reclamo" is masculine and "queja" feminine
    private static String newLabel(ComplaintMail mail) {
        return ("Queja".equals(mail.typeLabel()) ? "Nueva " : "Nuevo ") + mail.typeLabel().toLowerCase();
    }

    private static String complaintText(String heading, String text) {
        return "<p style=\"margin:20px 0 6px;font-family:Fredoka,Arial,sans-serif;font-size:16px;font-weight:600;\">" + escape(heading) + "</p>"
                + "<p style=\"margin:0;font-size:14px;line-height:20px;color:#1f2a33;\">"
                + escape(text).replace("\r\n", "\n").replace("\n", "<br>") + "</p>";
    }

    String buildOrderStatusBody(OrderStatusMail mail) {
        String content = buildProgressLine(mail.steps(), mail.currentStep())
                + (mail.detail() == null ? "" : buildDetail(mail.detail()));
        return layout(mail.firstName(), mail.message(), "Pedido " + mail.orderCode(), content);
    }

    String buildOrderConfirmationBody(OrderConfirmationMail mail) {
        String rows = infoRow("Código de entrega", escape(mail.deliveryCode()) + "<br><span style=\"font-weight:400;color:#5f707c;\">" + escape(mail.deliveryCodeHint()) + "</span>", true)
                + infoRow("Nombre", escape(mail.customerName()), false)
                + infoRow("Estado del pago", escape(mail.paymentStatus()), false)
                + infoRow("Cómo lo recibirás", escape(mail.receiving()), false)
                + infoRow("Cómo pagas", escape(mail.paymentSummary()), false)
                + infoRow("Fecha de compra", escape(mail.purchasedAt()), false)
                + infoRow("Fecha de pago", escape(mail.paidAt()), false);
        String info = "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"background:#fbf8f3;border-radius:12px;\"><tr><td style=\"padding:12px 16px;\">"
                + "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\">" + rows + "</table></td></tr></table>";
        String content = buildProgressLine(mail.steps(), mail.currentStep())
                + "<p style=\"margin:20px 0 12px;font-size:14px;color:#455662;\">Guarda este correo como constancia de tu compra.</p>"
                + info
                + buildDetail(mail.detail());
        return layout(mail.firstName(), "Hemos recibido tu pedido, esperando confirmación", "Pedido " + mail.orderCode(), content);
    }

    // Values reach this method already escaped (or built here), so it only lays them out
    private static String infoRow(String label, String valueHtml, boolean strong) {
        return "<tr><td valign=\"top\" style=\"padding:4px 12px 4px 0;font-size:13px;line-height:18px;color:#5f707c;white-space:nowrap;\">%s</td><td valign=\"top\" style=\"padding:4px 0;font-size:14px;line-height:18px;color:#1f2a33;font-weight:%s;\">%s</td></tr>"
                .formatted(label, strong ? "700" : "400", valueHtml);
    }

    private static String layout(String firstName, String title, String subtitle, String content) {
        return """
                <div style="background:#fbf8f3;padding:24px 12px;font-family:Nunito,Arial,sans-serif;color:#1f2a33;">
                <table role="presentation" align="center" width="100%%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #d8e2e8;border-radius:16px;">
                <tr><td style="background:#e6f4fa;padding:16px 24px;border-radius:16px 16px 0 0;font-family:Fredoka,Arial,sans-serif;font-size:20px;font-weight:600;color:#164f69;">Cevichería Salazar</td></tr>
                <tr><td style="padding:24px 24px 8px;">
                <p style="margin:0 0 4px;font-size:16px;color:#455662;">Hola %s,</p>
                <p style="margin:0 0 4px;font-family:Fredoka,Arial,sans-serif;font-size:22px;line-height:28px;font-weight:600;">%s</p>
                %s
                </td></tr>
                <tr><td style="padding:16px 24px 24px;">%s</td></tr>
                </table>
                </div>
                """
                .formatted(escape(firstName), escape(title), subtitle == null ? "" : "<p style=\"margin:0;font-size:14px;color:#5f707c;\">" + escape(subtitle) + "</p>", content);
    }

    private static String buildDetail(OrderDetail detail) {
        StringBuilder rows = new StringBuilder();
        for (OrderDetail.Line line : detail.items()) {
            rows.append("<tr><td style=\"padding:8px 0;border-bottom:1px solid #d8e2e8;font-size:14px;\">%s</td><td align=\"center\" style=\"padding:8px;border-bottom:1px solid #d8e2e8;font-size:14px;\">%d</td><td align=\"right\" style=\"padding:8px 0;border-bottom:1px solid #d8e2e8;font-size:14px;white-space:nowrap;\">%s</td></tr>"
                    .formatted(escape(line.name()), line.quantity(), escape(line.lineTotal())));
        }
        StringBuilder totals = new StringBuilder(totalRow("Subtotal", detail.subtotal(), false));
        if (detail.discount() != null) {
            totals.append(totalRow(detail.discountLabel(), detail.discount(), false));
        }
        totals.append(totalRow("Delivery", detail.delivery(), false)).append(totalRow("Total", detail.total(), true));
        return """
                <p style="margin:24px 0 8px;font-family:Fredoka,Arial,sans-serif;font-size:16px;font-weight:600;">Detalle del pedido</p>
                <table role="presentation" width="100%%" cellpadding="0" cellspacing="0" border="0">
                <tr><th align="left" style="padding:0 0 6px;font-size:12px;font-weight:400;color:#5f707c;">Plato</th><th style="padding:0 8px 6px;font-size:12px;font-weight:400;color:#5f707c;">Cant.</th><th align="right" style="padding:0 0 6px;font-size:12px;font-weight:400;color:#5f707c;">Importe</th></tr>
                %s</table>
                <table role="presentation" width="100%%" cellpadding="0" cellspacing="0" border="0" style="margin-top:8px;">%s</table>
                """
                .formatted(rows, totals);
    }

    private static String totalRow(String label, String value, boolean total) {
        String style = total
                ? "padding:8px 0 0;font-size:16px;font-weight:700;color:#1f2a33;"
                : "padding:3px 0;font-size:14px;color:#455662;";
        return "<tr><td style=\"%s\">%s</td><td align=\"right\" style=\"%s\">%s</td></tr>"
                .formatted(style, escape(label), style, escape(value));
    }

    // Inline (CID) images because Gmail and Outlook block remote images by default and do not render SVG
    private static void attachIcons(MimeMessageHelper helper, List<OrderStatusMail.Step> steps, int current) throws MessagingException {
        for (int i = 0; i < steps.size(); i++) {
            String cid = iconCid(steps, current, i);
            helper.addInline(cid, new ClassPathResource("mail/icons/" + cid + ".png"), "image/png");
        }
    }

    private static String iconCid(List<OrderStatusMail.Step> steps, int current, int index) {
        return steps.get(index).icon() + "-" + stepState(current, index);
    }

    private static String stepState(int current, int index) {
        return index < current ? "done" : index == current ? "current" : "pending";
    }

    // Three rows of one cell per step (icon, bar, label): tables and inline styles survive email clients that drop modern CSS
    private static String buildProgressLine(List<OrderStatusMail.Step> steps, int current) {
        StringBuilder icons = new StringBuilder();
        StringBuilder bars = new StringBuilder();
        StringBuilder labels = new StringBuilder();
        int width = 100 / steps.size();
        for (int i = 0; i < steps.size(); i++) {
            String state = stepState(current, i);
            boolean isCurrent = state.equals("current");
            boolean reached = !state.equals("pending");
            int size = isCurrent ? 48 : 36;
            icons.append("<td width=\"%d%%\" align=\"center\" valign=\"bottom\" style=\"padding:0 0 8px;\"><img src=\"cid:%s\" width=\"%d\" height=\"%d\" alt=\"\" style=\"display:block;border:0;\"></td>"
                    .formatted(width, iconCid(steps, current, i), size, size));
            String gap = i < steps.size() - 1 ? "border-right:3px solid #ffffff;" : "";
            bars.append("<td width=\"%d%%\" height=\"8\" style=\"height:8px;font-size:0;line-height:0;background:%s;%s\">&nbsp;</td>"
                    .formatted(width, reached ? "#f0883a" : "#d8e2e8", gap));
            labels.append("<td width=\"%d%%\" align=\"center\" valign=\"top\" style=\"padding:8px 2px 0;font-size:12px;line-height:16px;color:%s;font-weight:%s;\">%s</td>"
                    .formatted(width, isCurrent ? "#9c4208" : reached ? "#1f2a33" : "#5f707c", isCurrent ? "700" : "400", escape(steps.get(i).label())));
        }
        return "<table role=\"presentation\" width=\"100%%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\"><tr>%s</tr><tr>%s</tr><tr>%s</tr></table>"
                .formatted(icons, bars, labels);
    }

    String buildPasswordResetBody(String firstName, String link) {
        String safeLink = escape(link);
        String rules = Stream.of(
                        "El enlace vale " + describe(resetProperties.tokenTtl()) + " desde que se envió este correo.",
                        "Solo se puede usar una vez.",
                        "Solo el enlace más reciente es válido: si pides otro, este deja de funcionar.",
                        "Puedes pedir hasta " + resetProperties.maxRequests() + " enlaces por día; después deberás esperar a que pase ese tiempo.")
                .map(rule -> "<li style=\"margin:0 0 6px;\">" + escape(rule) + "</li>")
                .collect(Collectors.joining());
        String content = """
                <p style="margin:0 0 20px;font-size:15px;line-height:22px;color:#455662;">Recibimos una solicitud para restablecer la contraseña de tu cuenta en Cevichería Salazar.</p>
                <table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0" style="margin:0 auto 20px;"><tr><td align="center" bgcolor="#ffc89b" style="background:#ffc89b;border-radius:12px;"><a href="%s" style="display:inline-block;padding:14px 28px;font-family:Fredoka,Arial,sans-serif;font-size:16px;font-weight:600;color:#1f2a33;text-decoration:none;">Crear una nueva contraseña</a></td></tr></table>
                <p style="margin:0 0 4px;font-size:13px;line-height:18px;color:#5f707c;">Si el botón no funciona, copia y pega este enlace en tu navegador:</p>
                <p style="margin:0 0 20px;font-size:13px;line-height:18px;word-break:break-all;"><a href="%s" style="color:#1f6f93;">%s</a></p>
                <table role="presentation" width="100%%" cellpadding="0" cellspacing="0" border="0" style="background:#fbf8f3;border-radius:12px;"><tr><td style="padding:14px 16px;font-size:14px;line-height:20px;color:#1f2a33;">
                <p style="margin:0 0 8px;font-weight:700;">Antes de usarlo, ten en cuenta:</p>
                <ul style="margin:0;padding-left:20px;color:#455662;">%s</ul>
                </td></tr></table>
                <p style="margin:20px 0 0;font-size:14px;line-height:20px;color:#455662;">Si no pediste este cambio, ignora este correo: tu contraseña no cambiará.</p>
                """
                .formatted(safeLink, safeLink, safeLink, rules);
        return layout(firstName, "Restablece tu contraseña", null, content);
    }

    // Escapes only markup characters so accented names stay readable (HtmlUtils would emit &iacute;)
    private static String escape(String value) {
        return value.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;");
    }

    private static String describe(Duration duration) {
        long minutes = duration.toMinutes();
        return minutes == 1 ? "1 minuto" : minutes + " minutos";
    }
}
