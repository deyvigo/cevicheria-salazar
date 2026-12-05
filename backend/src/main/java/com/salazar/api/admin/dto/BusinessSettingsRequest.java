package com.salazar.api.admin.dto;

import com.salazar.api.negocio.BusinessDetails;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record BusinessSettingsRequest(
        @Size(max = 500, message = "El texto es demasiado largo.") String about,
        @NotBlank(message = "La razón social es obligatoria.")
                @Size(max = 150, message = "La razón social es demasiado larga.")
                String legalName,
        @NotBlank(message = "El RUC es obligatorio.") @Pattern(regexp = "\\d{11}", message = "El RUC debe tener 11 dígitos.")
                String ruc,
        @NotBlank(message = "La dirección es obligatoria.")
                @Size(max = 200, message = "La dirección es demasiado larga.")
                String address,
        @Size(max = 30, message = "El teléfono es demasiado largo.") String phone,
        @Size(max = 200, message = "El horario es demasiado largo.") String hours,
        @Email(message = "Ingresa un correo válido.") @Size(max = 254, message = "El correo es demasiado largo.")
                String complaintsEmail) {
    public BusinessSettingsRequest {
        about = blankToNull(about);
        legalName = blankToNull(legalName);
        ruc = blankToNull(ruc);
        address = blankToNull(address);
        phone = blankToNull(phone);
        hours = blankToNull(hours);
        complaintsEmail = blankToNull(complaintsEmail);
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.strip();
    }

    public BusinessDetails toDetails() {
        return new BusinessDetails(about, legalName, ruc, address, phone, hours, complaintsEmail);
    }
}
