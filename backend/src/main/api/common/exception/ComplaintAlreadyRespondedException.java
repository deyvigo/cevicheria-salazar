package com.salazar.api.common.exception;

public class ComplaintAlreadyRespondedException extends RuntimeException {
    public ComplaintAlreadyRespondedException() {
        super("Esta hoja ya fue respondida.");
    }
}
