package com.salazar.api.reclamos;

import java.util.regex.Pattern;

public enum DocumentType {
    DNI("^[0-9]{8}$", "El DNI debe tener 8 dígitos."),
    CE("^[A-Za-z0-9]{9,12}$", "El carné de extranjería debe tener entre 9 y 12 caracteres, solo letras y números."),
    PASAPORTE("^[A-Za-z0-9]{6,12}$", "El pasaporte debe tener entre 6 y 12 caracteres, solo letras y números.");

    private final Pattern pattern;
    private final String message;

    DocumentType(String regexp, String message) {
        this.pattern = Pattern.compile(regexp);
        this.message = message;
    }

    public boolean accepts(String number) {
        return number != null && pattern.matcher(number).matches();
    }

    public String message() {
        return message;
    }
}
