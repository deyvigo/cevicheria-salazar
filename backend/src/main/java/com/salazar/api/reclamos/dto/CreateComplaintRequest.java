package com.salazar.api.reclamos.dto;

import com.salazar.api.auth.dto.PhoneRules;
import com.salazar.api.reclamos.ComplaintType;
import com.salazar.api.reclamos.DocumentType;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.util.UUID;

public record CreateComplaintRequest(
        @NotNull(message = "Elige si es un reclamo o una queja.") ComplaintType type,
        @NotBlank(message = "El nombre es obligatorio.") @Size(max = 80, message = "El nombre es demasiado largo.")
                String firstName,
        @NotBlank(message = "El apellido es obligatorio.") @Size(max = 80, message = "El apellido es demasiado largo.")
                String lastName,
        @NotNull(message = "Elige el tipo de documento.") DocumentType documentType,
        @NotBlank(message = "El número de documento es obligatorio.") @Size(max = 12, message = "El número de documento es demasiado largo.")
                String documentNumber,
        @NotBlank(message = "El teléfono es obligatorio.") @Pattern(regexp = PhoneRules.REGEXP, message = PhoneRules.MESSAGE)
                String phone,
        @NotBlank(message = "El correo es obligatorio.") @Email(message = "Ingresa un correo válido.")
                @Size(max = 254, message = "El correo es demasiado largo.")
                String email,
        boolean minor,
        @Size(max = 160, message = "El nombre del padre, madre o tutor es demasiado largo.") String guardianName,
        @Size(max = 12, message = "El documento del padre, madre o tutor es demasiado largo.") String guardianDocumentNumber,
        @Size(max = 30, message = "El código de pedido es demasiado largo.") String orderCode,
        @NotBlank(message = "Indica el producto o servicio.") @Size(max = 300, message = "Máximo 300 caracteres.")
                String goodDescription,
        @DecimalMin(value = "0.00", message = "El monto no puede ser negativo.")
                @DecimalMax(value = "99999999.99", message = "El monto es demasiado grande.")
                BigDecimal claimedAmount,
        @NotBlank(message = "Cuéntanos qué pasó.") @Size(max = 2000, message = "Máximo 2000 caracteres.") String detail,
        @NotBlank(message = "Indica qué pides al negocio.") @Size(max = 1000, message = "Máximo 1000 caracteres.")
                String request,
        @AssertTrue(message = "Debes declarar que la información es verdadera.") boolean declaration,
        @NotNull(message = "Falta el identificador del envío.") UUID submissionId,
        // Honeypot: real people never see this field
        String website) {
    public CreateComplaintRequest {
        firstName = trim(firstName);
        lastName = trim(lastName);
        documentNumber = trim(documentNumber);
        phone = trim(phone);
        email = email == null ? null : email.trim().toLowerCase();
        guardianName = blankToNull(guardianName);
        guardianDocumentNumber = blankToNull(guardianDocumentNumber);
        orderCode = blankToNull(orderCode);
        goodDescription = trim(goodDescription);
        detail = trim(detail);
        request = trim(request);
    }

    private static String trim(String value) {
        return value == null ? null : value.trim();
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
