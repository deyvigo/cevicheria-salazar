package com.salazar.api.common.mail;

/** The business's answer to a complaint sheet, as the consumer receives it. */
public record ComplaintResponseMail(String to, String firstName, String code, String typeLabel, String response) {}
