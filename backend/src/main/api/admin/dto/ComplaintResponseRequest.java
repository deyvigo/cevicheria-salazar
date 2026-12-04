package com.salazar.api.admin.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ComplaintResponseRequest(
        @NotBlank(message = "Escribe la respuesta.") @Size(max = 3000, message = "Máximo 3000 caracteres.") String response) {
    public ComplaintResponseRequest {
        response = response == null ? null : response.trim();
    }
}
