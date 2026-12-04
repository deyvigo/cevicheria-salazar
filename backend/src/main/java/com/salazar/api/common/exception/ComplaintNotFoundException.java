package com.salazar.api.common.exception;

public class ComplaintNotFoundException extends RuntimeException {
    public ComplaintNotFoundException() {
        super("No encontramos esta hoja de reclamación.");
    }
}
